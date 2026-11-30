package app.partout.mobile;

import android.content.Intent;
import android.database.Cursor;
import android.net.Uri;
import android.os.Bundle;
import android.provider.OpenableColumns;
import androidx.core.content.IntentCompat;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.JSObject;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;

public class MainActivity extends BridgeActivity {

    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(ShareReceiverPlugin.class);
        super.onCreate(savedInstanceState);
        handleShare(getIntent());
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        handleShare(intent);
    }

    /** Copies a shared video into the app cache with a streaming copy (low memory) and hands it to the web app. */
    private void handleShare(Intent intent) {
        if (intent == null || !Intent.ACTION_SEND.equals(intent.getAction())) return;
        String type = intent.getType();
        if (type == null || !type.startsWith("video/")) return;
        Uri uri = IntentCompat.getParcelableExtra(intent, Intent.EXTRA_STREAM, Uri.class);
        if (uri == null) return;
        intent.setAction(Intent.ACTION_MAIN); // do not handle the same share twice (e.g. on rotation)

        new Thread(() -> {
            try {
                String name = displayName(uri);
                File dir = new File(getCacheDir(), "incoming");
                if (dir.exists()) {
                    File[] old = dir.listFiles();
                    if (old != null) for (File f : old) f.delete();
                } else {
                    dir.mkdirs();
                }
                File out = new File(dir, name.replaceAll("[^\\w.-]", "_"));
                try (InputStream in = getContentResolver().openInputStream(uri); OutputStream os = new FileOutputStream(out)) {
                    if (in == null) return;
                    byte[] buf = new byte[256 * 1024];
                    int n;
                    while ((n = in.read(buf)) > 0) os.write(buf, 0, n);
                }
                JSObject data = new JSObject();
                data.put("path", out.getAbsolutePath());
                data.put("name", name);
                data.put("mimeType", type);
                data.put("size", out.length());
                runOnUiThread(() -> ShareReceiverPlugin.deliver(data));
            } catch (Exception ignored) {
                // The web app simply does not receive a video; the user can still pick it manually.
            }
        }).start();
    }

    private String displayName(Uri uri) {
        try (Cursor c = getContentResolver().query(uri, new String[] { OpenableColumns.DISPLAY_NAME }, null, null, null)) {
            if (c != null && c.moveToFirst()) {
                String n = c.getString(0);
                if (n != null && !n.isEmpty()) return n;
            }
        } catch (Exception ignored) {}
        return "video-" + System.currentTimeMillis() + ".mp4";
    }
}
