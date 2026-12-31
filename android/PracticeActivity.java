package local.puppetpractice.android;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.res.AssetManager;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.Collections;

/** Displays the shared web build from APK assets at a local HTTPS origin. */
public final class PracticeActivity extends Activity {
    private static final String HOST = "appassets.androidplatform.net";
    private static final String HOME = "https://" + HOST + "/index.html";
    private static final int BACKGROUND = Color.rgb(16, 17, 22);
    private WebView page;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().setStatusBarColor(BACKGROUND);
        getWindow().setNavigationBarColor(BACKGROUND);
        page = new WebView(this);
        page.setBackgroundColor(BACKGROUND);
        WebSettings settings = page.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        page.setWebViewClient(new LocalPages());
        setContentView(page);
        page.loadUrl(HOME);
    }

    private static boolean isLocal(Uri uri) {
        return "https".equals(uri.getScheme()) && HOST.equals(uri.getHost()) && uri.getPort() == -1;
    }

    private final class LocalPages extends WebViewClient {
        @Override
        public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
            Uri uri = request.getUrl();
            if (!isLocal(uri)) return missing();
            String path = uri.getPath();
            if (path == null) return missing();
            String mimeType;
            switch (path) {
                case "/":
                    path = "/index.html";
                    // The root and index both serve the web entry point.
                case "/index.html":
                    mimeType = "text/html";
                    break;
                case "/manifest.webmanifest":
                    mimeType = "application/manifest+json";
                    break;
                case "/icon-192.png":
                case "/icon-512.png":
                    mimeType = "image/png";
                    break;
                default:
                    return missing();
            }
            try {
                return new WebResourceResponse(mimeType, mimeType.equals("image/png") ? null : "UTF-8",
                        getAssets().open("web" + path, AssetManager.ACCESS_STREAMING));
            } catch (IOException missingAsset) {
                return missing();
            }
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
            Uri uri = request.getUrl();
            if (isLocal(uri)) return false;
            if (request.isForMainFrame() && request.hasGesture() && "https".equals(uri.getScheme())) {
                try {
                    startActivity(new Intent(Intent.ACTION_VIEW, uri));
                } catch (ActivityNotFoundException noBrowser) {
                    Toast.makeText(PracticeActivity.this, "未找到可打开链接的浏览器", Toast.LENGTH_SHORT).show();
                }
            }
            return true;
        }
    }

    private static WebResourceResponse missing() {
        byte[] message = "Not found".getBytes(StandardCharsets.UTF_8);
        return new WebResourceResponse("text/plain", "UTF-8", 404, "Not found",
                Collections.emptyMap(), new ByteArrayInputStream(message));
    }

    @Override
    protected void onDestroy() {
        if (page != null) {
            setContentView(new android.view.View(this));
            page.destroy();
            page = null;
        }
        super.onDestroy();
    }
}
