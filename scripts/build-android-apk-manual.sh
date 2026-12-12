#!/bin/bash
# Manual APK build (no Gradle): used because the Gradle daemon cannot run
# in the maintainer environment. Dependencies are pre-downloaded AAR/JAR
# files under ~/workspace/tools/apk-deps (see manifest.txt there for the
# exact artifact list; re-resolve from Google Maven/Maven Central if the
# Capacitor/AndroidX versions change).
# IMPORTANT: androidx KMP artifacts (collection, annotation) must use
# their -jvm variants, and every AAR's libs/*.jar must be included,
# otherwise classes are missing at runtime and the app crashes on launch.
set -eo pipefail
export JAVA_HOME=$HOME/workspace/tools/jdk-21.0.13.1+2
export PATH=$JAVA_HOME/bin:$PATH
BT=$HOME/workspace/tools/android-sdk/build-tools/35.0.0
AJAR=$HOME/workspace/tools/android-sdk/platforms/android-35/android.jar
REPO="$(cd "$(dirname "$0")/.." && pwd)"
DEPS=$HOME/workspace/tools/apk-deps
W=/tmp/apkbuild/work
VERSION_CODE=$(grep -oE 'versionCode [0-9]+' "$REPO/android/app/build.gradle" | grep -oE '[0-9]+')
VERSION_NAME=$(grep -oE 'versionName "[^"]+"' "$REPO/android/app/build.gradle" | cut -d'"' -f2)
echo "Building RailwayPrep $VERSION_NAME ($VERSION_CODE) from $REPO"
rm -rf $W; mkdir -p $W/compiled $W/gen $W/classes $W/assets $W/aar
# extract AARs
for a in $DEPS/*.aar; do
  d=$W/aar/$(basename "$a" .aar); mkdir -p "$d"; unzip -qo "$a" -d "$d"
done
# assets (capacitor.config.json + capacitor.plugins.json + public/)
cp -r $REPO/android/app/src/main/assets/* $W/assets/
cp $REPO/capacitor.config.json $W/assets/capacitor.config.json
# compile resources: app + capacitor core + plugins + library AARs
mkdir -p $W/cap-res && cp -r $REPO/node_modules/@capacitor/android/capacitor/src/main/res/* $W/cap-res/ && rm -f $W/cap-res/values/styles.xml
RES_DIRS="$REPO/android/app/src/main/res $W/cap-res"
for plugin in splash-screen browser app; do
  [ -d $REPO/node_modules/@capacitor/$plugin/android/src/main/res ] && \
    RES_DIRS="$RES_DIRS $REPO/node_modules/@capacitor/$plugin/android/src/main/res"
done
for d in $W/aar/*/res; do [ -d "$d" ] && RES_DIRS="$RES_DIRS $d"; done
for d in $RES_DIRS; do
  name=$(echo $d | md5sum | cut -c1-8)
  $BT/aapt2 compile --dir $d -o $W/compiled/$name.zip
done
# manifest: app manifest + entries the library/plugin manifests would
# normally merge in (androidx.startup provider, profile installer
# receiver, Capacitor Browser controller activity + Custom Tabs query)
REPO=$REPO W=$W python3 - <<'PYEOF'
import os, pathlib
repo = pathlib.Path(os.environ['REPO'])
s = (repo / 'android/app/src/main/AndroidManifest.xml').read_text()
s = s.replace('<manifest xmlns:android=', '<manifest package="com.railwayprep.app" xmlns:android=')
extra = '''
        <provider
            android:name="androidx.startup.InitializationProvider"
            android:authorities="com.railwayprep.app.androidx-startup"
            android:exported="false">
            <meta-data android:name="androidx.emoji2.text.EmojiCompatInitializer" android:value="androidx.startup" />
            <meta-data android:name="androidx.lifecycle.ProcessLifecycleInitializer" android:value="androidx.startup" />
            <meta-data android:name="androidx.profileinstaller.ProfileInstallerInitializer" android:value="androidx.startup" />
        </provider>
        <receiver
            android:name="androidx.profileinstaller.ProfileInstallReceiver"
            android:directBootAware="false"
            android:enabled="true"
            android:exported="true"
            android:permission="android.permission.DUMP">
            <intent-filter>
                <action android:name="androidx.profileinstaller.action.INSTALL_PROFILE" />
            </intent-filter>
            <intent-filter>
                <action android:name="androidx.profileinstaller.action.SKIP_FILE" />
            </intent-filter>
            <intent-filter>
                <action android:name="androidx.profileinstaller.action.SAVE_PROFILE" />
            </intent-filter>
            <intent-filter>
                <action android:name="androidx.profileinstaller.action.BENCHMARK_OPERATION" />
            </intent-filter>
        </receiver>
        <activity
            android:name="com.capacitorjs.plugins.browser.BrowserControllerActivity"
            android:exported="false"
            android:theme="@android:style/Theme.Translucent.NoTitleBar"
            android:launchMode="singleTask" />
    </application>
    <queries>
        <intent>
            <action android:name="android.support.customtabs.action.CustomTabsService" />
        </intent>
    </queries>'''
s = s.replace('    </application>', extra)
pathlib.Path(os.environ['W'], 'AndroidManifest.xml').write_text(s)
PYEOF
EXTRA=$(grep -rh 'package="' $W/aar/*/AndroidManifest.xml | sed -E 's/.*package="([^"]+)".*/\1/' | sort -u | grep -v anchor | paste -sd: -)
echo "extra packages: $EXTRA"
$BT/aapt2 link -o $W/app-unsigned.apk -I $AJAR \
  --manifest $W/AndroidManifest.xml \
  -A $W/assets \
  --java $W/gen \
  --extra-packages "$EXTRA:com.getcapacitor:com.getcapacitor.android:com.capacitorjs.plugins.splashscreen:com.capacitorjs.plugins.browser:com.capacitorjs.plugins.app" \
  --min-sdk-version 23 --target-sdk-version 35 \
  --version-code $VERSION_CODE --version-name $VERSION_NAME \
  $W/compiled/*.zip
echo "resources linked"
# classpath: dependency jars + every AAR's classes.jar and libs/*.jar
JARS=""
for j in $DEPS/*.jar $W/aar/*/classes.jar $W/aar/*/libs/*.jar; do
  [ -f "$j" ] && JARS="$JARS $j"
done
CP=$AJAR
for j in $JARS; do CP="$CP:$j"; done
find $REPO/node_modules/@capacitor/android/capacitor/src/main/java \
     $REPO/node_modules/@capacitor/splash-screen/android/src/main/java \
     $REPO/node_modules/@capacitor/browser/android/src/main/java \
     $REPO/node_modules/@capacitor/app/android/src/main/java \
     $REPO/android/app/src/main/java $W/gen -name "*.java" > $W/sources.txt
wc -l $W/sources.txt
$JAVA_HOME/bin/javac -source 17 -target 17 -cp "$CP" -d $W/classes @$W/sources.txt
echo "javac done"
# dex
mkdir -p $W/dex
$BT/d8 --release --min-api 23 --lib $AJAR --output $W/dex \
  $(find $W/classes -name "*.class") $JARS
ls -lh $W/dex
cd $W/dex && zip -q $W/app-unsigned.apk classes*.dex
$BT/zipalign -f 4 $W/app-unsigned.apk $W/app-aligned.apk
PASS=$(cat $HOME/workspace/railwayprep-signing/keystore-password.txt)
$BT/apksigner sign --ks $HOME/workspace/railwayprep-signing/railwayprep-release.keystore \
  --ks-pass pass:$PASS --key-pass pass:$PASS --ks-key-alias railwayprep \
  --out $W/railwayprep.apk $W/app-aligned.apk
$BT/apksigner verify --verbose $W/railwayprep.apk | head -5
$BT/aapt2 dump badging $W/railwayprep.apk | head -8
ls -lh $W/railwayprep.apk
