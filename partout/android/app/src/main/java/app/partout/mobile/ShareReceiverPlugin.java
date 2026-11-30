package app.partout.mobile;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Exposes videos shared to PARTOUT from other apps (Gallery → Share → PARTOUT). */
@CapacitorPlugin(name = "ShareReceiver")
public class ShareReceiverPlugin extends Plugin {

    private static ShareReceiverPlugin instance;
    private static JSObject pending;

    @Override
    public void load() {
        instance = this;
    }

    static void deliver(JSObject file) {
        pending = file;
        if (instance != null) instance.notifyListeners("videoShared", file);
    }

    /** Returns (and clears) a video shared before the web app was ready. */
    @PluginMethod
    public void takePending(PluginCall call) {
        JSObject result = new JSObject();
        if (pending != null) result.put("file", pending);
        pending = null;
        call.resolve(result);
    }
}
