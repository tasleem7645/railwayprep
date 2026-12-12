#!/bin/bash
# Manual APK build (no Gradle): used because Gradle cannot reach Maven from
# the maintainer environment. Dependencies are pre-downloaded under
# /tmp/apkbuild (lib/, aar/, extra/, extra-aar/, extra-jars/).
# IMPORTANT: androidx KMP artifacts (collection, lifecycle-common, annotation)
# must use their -jvm variants, and every AAR's libs/*.jar must be included,
# otherwise classes are missing at runtime and the app crashes on launch.
set -eo pipefail
export JAVA_HOME=$HOME/workspace/tools/jdk-21.0.13.1+2
export PATH=$JAVA_HOME/bin:$PATH
BT=$HOME/workspace/tools/android-sdk/build-tools/35.0.0
AJAR=$HOME/workspace/tools/android-sdk/platforms/android-35/android.jar
REPO=$HOME/workspace/railwayprep-app
W=/tmp/apkbuild/work
rm -rf $W; mkdir -p $W/compiled $W/gen $W/classes $W/assets/public
# assets
cp -r $REPO/android/app/src/main/assets/* $W/assets/
cp $REPO/capacitor.config.json $W/assets/capacitor.config.json
# compile resources: app + capacitor + splash + libs
mkdir -p $W/cap-res && cp -r $REPO/node_modules/@capacitor/android/capacitor/src/main/res/* $W/cap-res/ && rm -f $W/cap-res/values/styles.xml
RES_DIRS="$REPO/android/app/src/main/res $W/cap-res"
[ -d $REPO/node_modules/@capacitor/splash-screen/android/src/main/res ] && RES_DIRS="$RES_DIRS $REPO/node_modules/@capacitor/splash-screen/android/src/main/res"
for d in /tmp/apkbuild/aar/*/res /tmp/apkbuild/extra-aar/*/res; do [ -d "$d" ] && RES_DIRS="$RES_DIRS $d"; done
for d in $RES_DIRS; do
  name=$(echo $d | md5sum | cut -c1-8)
  $BT/aapt2 compile --dir $d -o $W/compiled/$name.zip
done
# manifest with startup provider
python3 - <<'PYEOF'
import pathlib
p=pathlib.Path.home()/'workspace/railwayprep-app/android/app/src/main/AndroidManifest.xml'
s=p.read_text().replace('<manifest xmlns:android=','<manifest package="com.railwayprep.app" xmlns:android=')
provider='''
        <provider
            android:name="androidx.startup.InitializationProvider"
            android:authorities="com.railwayprep.app.androidx-startup"
            android:exported="false">
            <meta-data android:name="androidx.emoji2.text.EmojiCompatInitializer" android:value="androidx.startup" />
            <meta-data android:name="androidx.lifecycle.ProcessLifecycleInitializer" android:value="androidx.startup" />
            <meta-data android:name="androidx.profileinstaller.ProfileInstallerInitializer" android:value="androidx.startup" />
        </provider>
    </application>'''
s=s.replace('    </application>',provider)
pathlib.Path('/tmp/apkbuild/work/AndroidManifest.xml').write_text(s)
PYEOF
EXTRA=$(grep -rh 'package="' /tmp/apkbuild/aar/*/AndroidManifest.xml | sed -E 's/.*package="([^"]+)".*/\1/' | sort -u | grep -v anchor | paste -sd: -)
echo "extra packages: $EXTRA"
$BT/aapt2 link -o $W/app-unsigned.apk -I $AJAR \
  --manifest $W/AndroidManifest.xml \
  -A $W/assets \
  --java $W/gen \
  --extra-packages "$EXTRA:com.getcapacitor:com.getcapacitor.android:com.capacitorjs.plugins.splashscreen" \
  --min-sdk-version 23 --target-sdk-version 35 \
  --version-code 2 --version-name 1.0.1 \
  $W/compiled/*.zip
echo "resources linked"
# classpath
CP=$AJAR
for j in /tmp/apkbuild/lib/*.jar /tmp/apkbuild/aar/*/classes.jar /tmp/apkbuild/extra/*.jar /tmp/apkbuild/extra-aar/*/classes.jar /tmp/apkbuild/extra-jars/*.jar; do CP="$CP:$j"; done
find $REPO/node_modules/@capacitor/android/capacitor/src/main/java \
     $REPO/node_modules/@capacitor/splash-screen/android/src/main/java \
     $REPO/android/app/src/main/java $W/gen -name "*.java" > $W/sources.txt
wc -l $W/sources.txt
$JAVA_HOME/bin/javac -source 17 -target 17 -cp "$CP" -d $W/classes @$W/sources.txt
echo "javac done"
# dex
mkdir -p $W/dex
$BT/d8 --release --min-api 23 --lib $AJAR --output $W/dex \
  $(find $W/classes -name "*.class") \
  /tmp/apkbuild/lib/*.jar /tmp/apkbuild/aar/*/classes.jar /tmp/apkbuild/extra/*.jar /tmp/apkbuild/extra-aar/*/classes.jar /tmp/apkbuild/extra-jars/*.jar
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
