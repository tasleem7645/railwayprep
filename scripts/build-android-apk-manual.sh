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
DEPS_FCM=$HOME/workspace/tools/apk-deps-fcm
# Curated Firebase Cloud Messaging runtime deps (firebase-messaging 24.1.0
# transitive closure, minus test/desktop junk and older AndroidX duplicates
# already covered by newer artifacts in $DEPS). Re-resolve from Google
# Maven if the push plugin / firebase-messaging version changes.
FCM_AARS="firebase-common-21.0.0 firebase-common-ktx-21.0.0 firebase-components-18.0.0 firebase-datatransport-18.2.0 firebase-encoders-json-18.0.0 firebase-iid-interop-17.1.0 firebase-installations-17.2.0 firebase-installations-interop-17.1.0 firebase-measurement-connector-19.0.0 firebase-messaging-24.1.0 play-services-base-18.0.1 play-services-basement-18.1.0 play-services-cloud-messaging-17.2.0 play-services-stats-17.0.2 play-services-tasks-18.0.1 transport-api-3.1.0 transport-backend-cct-3.1.8 transport-runtime-3.1.8"
FCM_JARS="firebase-encoders-proto-16.0.0.jar firebase-encoders-17.0.0.jar firebase-annotations-16.2.0.jar javax.inject-1.jar"
W=/tmp/apkbuild/work
VERSION_CODE=$(grep -oE 'versionCode [0-9]+' "$REPO/android/app/build.gradle" | grep -oE '[0-9]+')
VERSION_NAME=$(grep -oE 'versionName "[^"]+"' "$REPO/android/app/build.gradle" | cut -d'"' -f2)
echo "Building RailwayPrep $VERSION_NAME ($VERSION_CODE) from $REPO"
rm -rf $W; mkdir -p $W/compiled $W/gen $W/classes $W/assets $W/aar
# extract AARs
for a in $DEPS/*.aar; do
  d=$W/aar/$(basename "$a" .aar); mkdir -p "$d"; unzip -qo "$a" -d "$d"
done
for n in $FCM_AARS; do
  d=$W/aar/$n; mkdir -p "$d"; unzip -qo "$DEPS_FCM/$n.aar" -d "$d"
done
# google-services resource values (what the google-services Gradle plugin
# would generate from android/app/google-services.json; FirebaseInitProvider
# reads these by name at startup)
mkdir -p $W/gs-res/values
REPO=$REPO W=$W python3 - <<'GSEOF'
import json, os, pathlib
repo = pathlib.Path(os.environ['REPO']); w = pathlib.Path(os.environ['W'])
gs = json.loads((repo / 'android/app/google-services.json').read_text())
proj = gs['project_info']
client = next(c for c in gs['client']
              if c['client_info']['android_client_info']['package_name'] == 'com.railwayprep.app')
api_key = client['api_key'][0]['current_key']
web_client = ''
for oc in client.get('oauth_client', []):
    if oc.get('client_type') == 3:
        web_client = oc['client_id']
for svc in client.get('services', {}).values():
    for oc in svc.get('other_platform_oauth_client', []):
        if oc.get('client_type') == 3:
            web_client = oc['client_id']
vals = {
    'gcm_defaultSenderId': proj['project_number'],
    'google_api_key': api_key,
    'google_app_id': client['client_info']['mobilesdk_app_id'],
    'google_crash_reporting_api_key': api_key,
    'google_storage_bucket': proj.get('storage_bucket', ''),
    'project_id': proj['project_id'],
    'default_web_client_id': web_client,
}
xml = ['<?xml version="1.0" encoding="utf-8"?>', '<resources>']
for k, v in vals.items():
    xml.append(f'    <string name="{k}" translatable="false">{v}</string>')
xml.append('</resources>')
(w / 'gs-res/values/google_services.xml').write_text('\n'.join(xml) + '\n')
print('google-services values generated')
GSEOF
# assets (capacitor.config.json + capacitor.plugins.json + public/)
cp -r $REPO/android/app/src/main/assets/* $W/assets/
cp $REPO/capacitor.config.json $W/assets/capacitor.config.json
# compile resources: app + capacitor core + plugins + library AARs
mkdir -p $W/cap-res && cp -r $REPO/node_modules/@capacitor/android/capacitor/src/main/res/* $W/cap-res/ && rm -f $W/cap-res/values/styles.xml $W/cap-res/values/colors.xml
RES_DIRS="$REPO/android/app/src/main/res $W/cap-res $W/gs-res"
for plugin in splash-screen browser app push-notifications; do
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

        <service
            android:name="com.capacitorjs.plugins.pushnotifications.MessagingService"
            android:exported="false">
            <intent-filter>
                <action android:name="com.google.firebase.MESSAGING_EVENT" />
            </intent-filter>
        </service>
        <service
            android:name="com.google.firebase.messaging.FirebaseMessagingService"
            android:directBootAware="true"
            android:exported="false">
            <intent-filter android:priority="-500">
                <action android:name="com.google.firebase.MESSAGING_EVENT" />
            </intent-filter>
        </service>
        <receiver
            android:name="com.google.firebase.iid.FirebaseInstanceIdReceiver"
            android:exported="true"
            android:permission="com.google.android.c2dm.permission.SEND">
            <intent-filter>
                <action android:name="com.google.android.c2dm.intent.RECEIVE" />
            </intent-filter>
            <meta-data
                android:name="com.google.android.gms.cloudmessaging.FINISHED_AFTER_HANDLED"
                android:value="true" />
        </receiver>
        <provider
            android:name="com.google.firebase.provider.FirebaseInitProvider"
            android:authorities="com.railwayprep.app.firebaseinitprovider"
            android:directBootAware="true"
            android:exported="false"
            android:initOrder="100" />
        <service
            android:name="com.google.firebase.components.ComponentDiscoveryService"
            android:directBootAware="true"
            android:exported="false">
            <meta-data android:name="com.google.firebase.components:com.google.firebase.FirebaseCommonKtxRegistrar" android:value="com.google.firebase.components.ComponentRegistrar" />
            <meta-data android:name="com.google.firebase.components:com.google.firebase.ktx.FirebaseCommonLegacyRegistrar" android:value="com.google.firebase.components.ComponentRegistrar" />
            <meta-data android:name="com.google.firebase.components:com.google.firebase.datatransport.TransportRegistrar" android:value="com.google.firebase.components.ComponentRegistrar" />
            <meta-data android:name="com.google.firebase.components:com.google.firebase.installations.FirebaseInstallationsKtxRegistrar" android:value="com.google.firebase.components.ComponentRegistrar" />
            <meta-data android:name="com.google.firebase.components:com.google.firebase.installations.FirebaseInstallationsRegistrar" android:value="com.google.firebase.components.ComponentRegistrar" />
            <meta-data android:name="com.google.firebase.components:com.google.firebase.messaging.FirebaseMessagingKtxRegistrar" android:value="com.google.firebase.components.ComponentRegistrar" />
            <meta-data android:name="com.google.firebase.components:com.google.firebase.messaging.FirebaseMessagingRegistrar" android:value="com.google.firebase.components.ComponentRegistrar" />
        </service>
        <service
            android:name="com.google.android.datatransport.runtime.backends.TransportBackendDiscovery"
            android:exported="false">
            <meta-data android:name="backend:com.google.android.datatransport.cct.CctBackendFactory" android:value="cct" />
        </service>
        <service
            android:name="com.google.android.datatransport.runtime.scheduling.jobscheduling.JobInfoSchedulerService"
            android:exported="false"
            android:permission="android.permission.BIND_JOB_SERVICE" />
        <receiver
            android:name="com.google.android.datatransport.runtime.scheduling.jobscheduling.AlarmManagerSchedulerBroadcastReceiver"
            android:exported="false" />
        <activity
            android:name="com.google.android.gms.common.api.GoogleApiActivity"
            android:theme="@android:style/Theme.Translucent.NoTitleBar"
            android:exported="false" />
        <meta-data
            android:name="com.google.android.gms.version"
            android:value="@integer/google_play_services_version" />
        <meta-data
            android:name="com.google.firebase.messaging.default_notification_icon"
            android:resource="@mipmap/ic_launcher" />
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
s = s.replace('</manifest>', '''    <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
    <uses-permission android:name="android.permission.WAKE_LOCK" />
    <uses-permission android:name="com.google.android.c2dm.permission.RECEIVE" />
</manifest>''')
pathlib.Path(os.environ['W'], 'AndroidManifest.xml').write_text(s)
PYEOF
EXTRA=$(grep -rh 'package="' $W/aar/*/AndroidManifest.xml | sed -E 's/.*package="([^"]+)".*/\1/' | sort -u | grep -v anchor | paste -sd: -)
echo "extra packages: $EXTRA"
$BT/aapt2 link -o $W/app-unsigned.apk -I $AJAR \
  --manifest $W/AndroidManifest.xml \
  -A $W/assets \
  --java $W/gen \
  --extra-packages "$EXTRA:com.getcapacitor:com.getcapacitor.android:com.capacitorjs.plugins.splashscreen:com.capacitorjs.plugins.browser:com.capacitorjs.plugins.app:com.capacitorjs.plugins.pushnotifications" \
  --min-sdk-version 23 --target-sdk-version 35 \
  --version-code $VERSION_CODE --version-name $VERSION_NAME \
  $W/compiled/*.zip
echo "resources linked"
# classpath: dependency jars + every AAR's classes.jar and libs/*.jar
JARS=""
for j in $DEPS/*.jar $W/aar/*/classes.jar $W/aar/*/libs/*.jar; do
  [ -f "$j" ] && JARS="$JARS $j"
done
for j in $FCM_JARS; do
  [ -f "$DEPS_FCM/$j" ] && JARS="$JARS $DEPS_FCM/$j"
done
for j in /dev/null; do
  [ -f "$j" ] && JARS="$JARS $j"
done
CP=$AJAR
for j in $JARS; do CP="$CP:$j"; done
find $REPO/node_modules/@capacitor/android/capacitor/src/main/java \
     $REPO/node_modules/@capacitor/splash-screen/android/src/main/java \
     $REPO/node_modules/@capacitor/browser/android/src/main/java \
     $REPO/node_modules/@capacitor/app/android/src/main/java \
     $REPO/node_modules/@capacitor/push-notifications/android/src/main/java \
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
