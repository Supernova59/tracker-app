package fr.supernova59.tracker;

import android.app.UiModeManager;
import android.content.Context;
import android.content.res.Configuration;
import android.os.Build;
import android.view.Window;
import androidx.appcompat.app.AppCompatDelegate;
import androidx.core.content.ContextCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Accorde Android au thème choisi dans l'app (barres système, écran de démarrage)
 * et prévient l'app quand le téléphone change de thème.
 */
@CapacitorPlugin(name = "NightMode")
public class NightModePlugin extends Plugin {

    private String theme = "auto";
    private boolean systemDark;

    @Override
    public void load() {
        systemDark = isNight(getActivity().getResources().getConfiguration());
    }

    /** theme : « auto », « light » ou « dark ». Répond si le téléphone est en sombre. */
    @PluginMethod
    public void set(PluginCall call) {
        getBridge()
            .executeOnMainThread(() -> {
                theme = call.getString("theme", "auto");
                tellAndroid();
                paint();
                call.resolve(new JSObject().put("dark", systemDark));
            });
    }

    @Override
    protected void handleOnConfigurationChanged(Configuration config) {
        super.handleOnConfigurationChanged(config);
        systemDark = isNight(config);
        notifyListeners("change", new JSObject().put("dark", systemDark));
        // Après Capacitor, qui remet ses propres couleurs au même moment.
        getActivity().getWindow().getDecorView().post(this::paint);
    }

    private void tellAndroid() {
        boolean dark = "dark".equals(theme);
        boolean light = "light".equals(theme);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            // Retenu par Android d'un lancement à l'autre.
            int mode = dark ? UiModeManager.MODE_NIGHT_YES : light ? UiModeManager.MODE_NIGHT_NO : UiModeManager.MODE_NIGHT_AUTO;
            ((UiModeManager) getContext().getSystemService(Context.UI_MODE_SERVICE)).setApplicationNightMode(mode);
        } else {
            AppCompatDelegate.setDefaultNightMode(
                dark
                    ? AppCompatDelegate.MODE_NIGHT_YES
                    : light ? AppCompatDelegate.MODE_NIGHT_NO : AppCompatDelegate.MODE_NIGHT_FOLLOW_SYSTEM
            );
        }
    }

    /** Fond derrière les barres système, et icônes lisibles dessus. */
    private void paint() {
        boolean dark = "dark".equals(theme) || ("auto".equals(theme) && systemDark);
        Configuration config = new Configuration(getContext().getResources().getConfiguration());
        config.uiMode =
            (config.uiMode & ~Configuration.UI_MODE_NIGHT_MASK) |
            (dark ? Configuration.UI_MODE_NIGHT_YES : Configuration.UI_MODE_NIGHT_NO);
        Window window = getActivity().getWindow();
        window.getDecorView().setBackgroundColor(ContextCompat.getColor(getContext().createConfigurationContext(config), R.color.window));
        WindowInsetsControllerCompat bars = WindowCompat.getInsetsController(window, window.getDecorView());
        bars.setAppearanceLightStatusBars(!dark);
        bars.setAppearanceLightNavigationBars(!dark);
    }

    private static boolean isNight(Configuration config) {
        return (config.uiMode & Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES;
    }
}
