package fr.supernova59.tracker;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(NightModePlugin.class);
        registerPlugin(SpeechPlugin.class);
        registerPlugin(HomePlugin.class);
        super.onCreate(savedInstanceState);
    }
}
