package fr.supernova59.tracker;

import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.content.Intent;
import android.os.Build;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Lien avec l'écran d'accueil : widget du jour et raccourcis de l'icône. */
@CapacitorPlugin(name = "Home")
public class HomePlugin extends Plugin {

    static final String TELL = "fr.supernova59.tracker.TELL";
    static final String TRAIN = "fr.supernova59.tracker.TRAIN";

    private String waiting;

    private static String targetOf(Intent intent) {
        String action = intent == null ? null : intent.getAction();
        return TELL.equals(action) ? "tell" : TRAIN.equals(action) ? "train" : null;
    }

    @Override
    public void load() {
        waiting = targetOf(getActivity().getIntent());
    }

    @Override
    protected void handleOnNewIntent(Intent intent) {
        super.handleOnNewIntent(intent);
        String target = targetOf(intent);
        if (target != null) notifyListeners("open", new JSObject().put("target", target));
    }

    /** Écran demandé au lancement, donné une seule fois. */
    @PluginMethod
    public void takeTarget(PluginCall call) {
        JSObject result = new JSObject();
        if (waiting != null) result.put("target", waiting);
        waiting = null;
        call.resolve(result);
    }

    @PluginMethod
    public void update(PluginCall call) {
        TodayWidget.save(getContext(), call.getData());
        call.resolve();
    }

    /** Propose de poser le widget, sans avoir à le chercher dans la liste du téléphone. */
    @PluginMethod
    public void pin(PluginCall call) {
        boolean asked = false;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            AppWidgetManager manager = AppWidgetManager.getInstance(getContext());
            asked =
                manager.isRequestPinAppWidgetSupported() &&
                manager.requestPinAppWidget(new ComponentName(getContext(), TodayWidget.class), null, null);
        }
        call.resolve(new JSObject().put("asked", asked));
    }
}
