package com.railwayprep.app;

import android.Manifest;
import android.app.DownloadManager;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.pm.PackageManager;
import android.database.Cursor;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.provider.Settings;
import android.view.HapticFeedbackConstants;
import android.view.View;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import android.widget.Toast;

import androidx.activity.OnBackPressedCallback;
import androidx.core.app.ActivityCompat;
import androidx.core.content.ContextCompat;
import androidx.core.content.FileProvider;

import com.getcapacitor.BridgeActivity;

import java.io.File;

/**
 * RailwayPrep shell activity.
 *
 * Adds the native pieces a plain WebView lacks:
 *  - a download listener, so APK (and any file) downloads actually work
 *    inside the app instead of silently doing nothing;
 *  - a small JS bridge (window.RailwayPrepNative) the website update
 *    banner uses to download the new APK in-app with progress and then
 *    open the Android install screen, and the login page uses for Google
 *    sign-in: openExternalUrl() opens the OAuth page in the system
 *    browser and the auth deep link is handed back to the page through
 *    window.__rpAuthCallback / consumeAuthCallbackUrl(). The Capacitor
 *    Browser/App plugins cannot be used for this: the app loads the live
 *    website (a remote page), where Capacitor injects the plugin proxies
 *    without the bridge function behind them, so plugin calls failed with
 *    "w.Capacitor.nativePromise is not a function";
 *  - a back-button handler: history back when possible, otherwise the
 *    app minimises instead of trapping the student;
 *  - status bar colour matching the site theme.
 */
public class MainActivity extends BridgeActivity {

    private long updateDownloadId = -1;
    private BroadcastReceiver downloadReceiver;
    // A downloaded update waiting for the install permission, and
    // whether the current download finished, so returning from the
    // permission Settings screen (or tapping Update again) installs
    // the file already on the phone instead of downloading it again.
    private boolean pendingInstall = false;
    private boolean downloadComplete = false;
    private long installHandledForId = -1;
    // Google sign-in deep link waiting for the web page to collect it.
    private String pendingAuthCallbackUrl = "";

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        captureAuthCallback(getIntent());

        // Status bar & navigation bar matching Flagship Slate-Charcoal (#181B22).
        applySystemBarColors(false);

        WebView webView = getBridge().getWebView();

        // Any download started in the WebView (e.g. the APK button on
        // /app) goes through Android DownloadManager.
        webView.setDownloadListener((url, userAgent, contentDisposition, mimeType, contentLength) ->
            startApkDownload(url));

        // Bridge used by the in-app update banner.
        webView.addJavascriptInterface(new NativeBridge(), "RailwayPrepNative");

        // BridgeActivity.onCreate() has already started loading the live
        // website by the time we get here, and Android only exposes a
        // JavaScript interface to pages loaded after it is registered.
        // The site is a single-page app, so without this reload the first
        // (and usually only) document never sees window.RailwayPrepNative:
        // the update banner then fell back to opening the APK download in
        // the phone browser, and the installed version could not be read.
        // Reloading the same start URL once, under the splash screen,
        // guarantees the bridge is present from the first page.
        String serverUrl = getBridge().getServerUrl();
        if (serverUrl != null && !serverUrl.isEmpty()) {
            webView.loadUrl(serverUrl);
        }

        // Back: go back in history if we can; on the home screen,
        // minimise the app instead of doing nothing.
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                WebView wv = getBridge().getWebView();
                if (wv != null && wv.canGoBack()) {
                    wv.goBack();
                } else {
                    moveTaskToBack(true);
                }
            }
        });

        downloadReceiver = new BroadcastReceiver() {
            @Override
            public void onReceive(Context context, Intent intent) {
                long id = intent.getLongExtra(DownloadManager.EXTRA_DOWNLOAD_ID, -1);
                if (id != -1 && id == updateDownloadId) {
                    onUpdateDownloaded();
                }
            }
        };
        IntentFilter filter = new IntentFilter(DownloadManager.ACTION_DOWNLOAD_COMPLETE);
        if (Build.VERSION.SDK_INT >= 33) {
            registerReceiver(downloadReceiver, filter, Context.RECEIVER_EXPORTED);
        } else {
            registerReceiver(downloadReceiver, filter);
        }
    }

    @Override
    public void onResume() {
        super.onResume();
        // Back from the "install unknown apps" Settings screen: if the
        // student allowed installs, open the install screen now with
        // the file that is already downloaded.
        if (pendingInstall && (Build.VERSION.SDK_INT < 26
                || getPackageManager().canRequestPackageInstalls())) {
            pendingInstall = false;
            onUpdateDownloaded();
        }
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        captureAuthCallback(intent);
        deliverAuthCallback();
    }

    /** Remember a Google sign-in deep link (com.railwayprep.app://auth-callback?...). */
    private void captureAuthCallback(Intent intent) {
        try {
            Uri data = intent != null ? intent.getData() : null;
            if (data != null
                && "com.railwayprep.app".equals(data.getScheme())
                && "auth-callback".equals(data.getHost())) {
                pendingAuthCallbackUrl = data.toString();
            }
        } catch (Exception ignored) {}
    }

    /** Push a pending auth deep link into the page, if it is listening. */
    private void deliverAuthCallback() {
        if (pendingAuthCallbackUrl == null || pendingAuthCallbackUrl.isEmpty()) return;
        final String url = pendingAuthCallbackUrl;
        runOnUiThread(() -> {
            WebView wv = getBridge().getWebView();
            if (wv != null) {
                // Clear the pending URL only once the page confirms it
                // received it; otherwise consumeAuthCallbackUrl() on the
                // next focus/startup still delivers it exactly once.
                String js = "(function(){if(window.__rpAuthCallback){"
                    + "window.__rpAuthCallback(" + org.json.JSONObject.quote(url)
                    + ");return 'ok';}return '';})()";
                wv.evaluateJavascript(js, value -> {
                    if (value != null && value.contains("ok")) {
                        pendingAuthCallbackUrl = "";
                    }
                });
            }
        });
    }

    @Override
    public void onDestroy() {
        if (downloadReceiver != null) {
            try { unregisterReceiver(downloadReceiver); } catch (Exception ignored) {}
        }
        super.onDestroy();
    }

    public class NativeBridge {
        /** Called by the website update banner (app v1.0.3+). */
        @JavascriptInterface
        public void downloadUpdate(String url) {
            runOnUiThread(() -> startApkDownload(url));
        }

        /**
         * Open a URL in the system browser (Google sign-in, app v1.0.4+).
         * Google blocks OAuth inside WebViews, so the login page sends
         * the student to the browser and the deep link brings them back.
         */
        @JavascriptInterface
        public void openExternalUrl(String url) {
            runOnUiThread(() -> {
                try {
                    Intent intent = new Intent(Intent.ACTION_VIEW, Uri.parse(url));
                    intent.addCategory(Intent.CATEGORY_BROWSABLE);
                    startActivity(intent);
                } catch (Exception e) {
                    Toast.makeText(MainActivity.this,
                        "Could not open the browser. Please log in with your email and password.",
                        Toast.LENGTH_LONG).show();
                }
            });
        }

        /** Hand the pending Google sign-in deep link to the page, once. */
        @JavascriptInterface
        public String consumeAuthCallbackUrl() {
            String url = pendingAuthCallbackUrl;
            pendingAuthCallbackUrl = "";
            return url != null ? url : "";
        }

        @JavascriptInterface
        public String appVersion() {
            try {
                return getPackageManager().getPackageInfo(getPackageName(), 0).versionName;
            } catch (Exception e) {
                return "";
            }
        }

        /** Sync status bar & navigation bar with site Light/Dark toggle. */
        @JavascriptInterface
        public void setTheme(boolean isDark) {
            runOnUiThread(() -> applySystemBarColors(isDark));
        }

        /** Keep screen awake during live 60-90 min CBT exams. */
        @JavascriptInterface
        public void setKeepScreenOn(boolean keepOn) {
            runOnUiThread(() -> {
                if (keepOn) {
                    getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                } else {
                    getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                }
            });
        }

        /** Subtle tactile feedback without dangerous permissions. */
        @JavascriptInterface
        public void haptic(String style) {
            runOnUiThread(() -> {
                WebView wv = getBridge() != null ? getBridge().getWebView() : null;
                if (wv == null) return;
                int flag = "submit".equals(style) && Build.VERSION.SDK_INT >= 30
                    ? HapticFeedbackConstants.CONFIRM
                    : HapticFeedbackConstants.KEYBOARD_TAP;
                wv.performHapticFeedback(flag);
            });
        }

        /** Open native Android share chooser for Score Cards, Quizzes & /app link. */
        @JavascriptInterface
        public void shareText(String title, String text, String url) {
            runOnUiThread(() -> {
                try {
                    StringBuilder payload = new StringBuilder();
                    if (text != null && !text.isEmpty()) payload.append(text);
                    if (url != null && !url.isEmpty() && (text == null || !text.contains(url))) {
                        if (payload.length() > 0) payload.append("\n");
                        payload.append(url);
                    }
                    Intent send = new Intent(Intent.ACTION_SEND);
                    send.setType("text/plain");
                    if (title != null && !title.isEmpty()) send.putExtra(Intent.EXTRA_SUBJECT, title);
                    send.putExtra(Intent.EXTRA_TEXT, payload.toString());
                    startActivity(Intent.createChooser(send, title != null && !title.isEmpty() ? title : "Share RailwayPrep"));
                } catch (Exception ignored) {}
            });
        }
    }

    private void applySystemBarColors(boolean isDark) {
        int bg = Color.parseColor(isDark ? "#0B0E14" : "#181B22");
        getWindow().setStatusBarColor(bg);
        if (Build.VERSION.SDK_INT >= 21) {
            getWindow().setNavigationBarColor(bg);
        }
        getWindow().getDecorView().setSystemUiVisibility(0);
    }

    private void startApkDownload(String url) {
        // Update already downloaded (e.g. the student just allowed the
        // install permission): install it instead of downloading again.
        File existingDir = getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS);
        File existing = existingDir == null ? null
            : new File(existingDir, "railwayprep-update.apk");
        if (downloadComplete && existing != null && existing.exists()
                && existing.length() > 0) {
            installHandledForId = -1;
            onUpdateDownloaded();
            return;
        }
        try {
            if (Build.VERSION.SDK_INT >= 33 &&
                ContextCompat.checkSelfPermission(this, Manifest.permission.POST_NOTIFICATIONS)
                    != PackageManager.PERMISSION_GRANTED) {
                ActivityCompat.requestPermissions(
                    this, new String[]{Manifest.permission.POST_NOTIFICATIONS}, 7001);
            }
            // Remove any previous copy so DownloadManager does not rename.
            File dir = getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS);
            if (dir != null) {
                File old = new File(dir, "railwayprep-update.apk");
                if (old.exists()) old.delete();
            }
            DownloadManager.Request request = new DownloadManager.Request(Uri.parse(url));
            request.setTitle("RailwayPrep update");
            request.setDescription("Downloading the latest RailwayPrep app");
            request.setMimeType("application/vnd.android.package-archive");
            request.setNotificationVisibility(
                DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED);
            request.setDestinationInExternalFilesDir(
                this, Environment.DIRECTORY_DOWNLOADS, "railwayprep-update.apk");
            DownloadManager dm = (DownloadManager) getSystemService(Context.DOWNLOAD_SERVICE);
            downloadComplete = false;
            installHandledForId = -1;
            updateDownloadId = dm.enqueue(request);
            Toast.makeText(this, "Downloading update…", Toast.LENGTH_SHORT).show();
            reportProgress(dm);
        } catch (Exception e) {
            // Fallback: hand the link to the external browser.
            try {
                startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url)));
            } catch (Exception ignored) {}
        }
    }

    /** Poll DownloadManager and push progress into the web page. */
    private void reportProgress(DownloadManager dm) {
        new Thread(() -> {
            boolean done = false;
            while (!done) {
                try {
                    Thread.sleep(400);
                    Cursor c = dm.query(new DownloadManager.Query()
                        .setFilterById(updateDownloadId));
                    if (c != null && c.moveToFirst()) {
                        int status = c.getInt(c.getColumnIndexOrThrow(
                            DownloadManager.COLUMN_STATUS));
                        long soFar = c.getLong(c.getColumnIndexOrThrow(
                            DownloadManager.COLUMN_BYTES_DOWNLOADED_SO_FAR));
                        long total = c.getLong(c.getColumnIndexOrThrow(
                            DownloadManager.COLUMN_TOTAL_SIZE_BYTES));
                        int pct = total > 0 ? (int) (soFar * 100 / total) : -1;
                        if (status == DownloadManager.STATUS_SUCCESSFUL) pct = 100;
                        if (status == DownloadManager.STATUS_FAILED) pct = -2;
                        final int p = pct;
                        runOnUiThread(() -> {
                            WebView wv = getBridge().getWebView();
                            if (wv != null) {
                                wv.evaluateJavascript(
                                    "window.__rpUpdateProgress && window.__rpUpdateProgress(" + p + ")",
                                    null);
                            }
                        });
                        done = status == DownloadManager.STATUS_SUCCESSFUL
                            || status == DownloadManager.STATUS_FAILED;
                        if (status == DownloadManager.STATUS_SUCCESSFUL) {
                            // Do not rely only on the completion
                            // broadcast, which can be missed: trigger
                            // the install from here too (de-duplicated
                            // in onUpdateDownloaded).
                            downloadComplete = true;
                            runOnUiThread(this::onUpdateDownloaded);
                        } else if (status == DownloadManager.STATUS_FAILED) {
                            runOnUiThread(() -> signalUpdateState("failed"));
                        }
                    } else {
                        done = true;
                        runOnUiThread(() -> signalUpdateState("failed"));
                    }
                    if (c != null) c.close();
                } catch (Exception e) {
                    done = true;
                }
            }
        }).start();
    }

    /** Tell the web page where the update flow stands, so the banner
     *  never hangs on "Opening install…" with no way forward. */
    private void signalUpdateState(String state) {
        runOnUiThread(() -> {
            WebView wv = getBridge().getWebView();
            if (wv != null) {
                wv.evaluateJavascript(
                    "window.__rpUpdateState && window.__rpUpdateState('"
                        + state + "')", null);
            }
        });
    }

    private void onUpdateDownloaded() {
        // Broadcast + progress thread can both land here for one
        // download; handle each download only once. A fresh tap on
        // Update Again resets installHandledForId before calling.
        if (updateDownloadId != -1 && installHandledForId == updateDownloadId) return;
        installHandledForId = updateDownloadId;

        File dir = getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS);
        File apk = dir == null ? null : new File(dir, "railwayprep-update.apk");
        if (apk == null || !apk.exists() || apk.length() == 0) {
            downloadComplete = false;
            signalUpdateState("failed");
            return;
        }
        downloadComplete = true;

        if (Build.VERSION.SDK_INT >= 26 && !getPackageManager().canRequestPackageInstalls()) {
            // First in-app install: Android needs the student to allow
            // installs from RailwayPrep. Explain, open that exact
            // Settings screen, and resume the install on return
            // (onResume) without downloading again. The page is told
            // too, so the banner shows the same guidance.
            pendingInstall = true;
            signalUpdateState("permission");
            Toast.makeText(this,
                "Allow installs from RailwayPrep, then come back to finish updating.",
                Toast.LENGTH_LONG).show();
            try {
                startActivity(new Intent(
                    Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                    Uri.parse("package:" + getPackageName())));
            } catch (Exception e) {
                signalUpdateState("failed");
            }
            return;
        }
        try {
            Uri uri = FileProvider.getUriForFile(
                this, "com.railwayprep.app.fileprovider", apk);
            Intent install = new Intent(Intent.ACTION_VIEW);
            install.setDataAndType(uri, "application/vnd.android.package-archive");
            install.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION
                | Intent.FLAG_ACTIVITY_NEW_TASK);
            signalUpdateState("installing");
            startActivity(install);
        } catch (Exception e) {
            signalUpdateState("failed");
        }
    }
}
