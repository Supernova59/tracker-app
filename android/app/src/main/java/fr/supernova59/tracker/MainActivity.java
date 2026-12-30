package fr.supernova59.tracker;

import android.os.Bundle;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebView;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.WebViewListener;

public class MainActivity extends BridgeActivity {

    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(NightModePlugin.class);
        registerPlugin(SpeechPlugin.class);
        registerPlugin(HomePlugin.class);
        super.onCreate(savedInstanceState);

        // Android peut tuer l'affichage (mémoire, pilote graphique). Par défaut l'app se fermerait :
        // on le relance, tout est déjà enregistré, même la séance en cours.
        getBridge()
            .addWebViewListener(
                new WebViewListener() {
                    @Override
                    public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
                        runOnUiThread(MainActivity.this::recreate);
                        return true;
                    }
                }
            );
    }
}
