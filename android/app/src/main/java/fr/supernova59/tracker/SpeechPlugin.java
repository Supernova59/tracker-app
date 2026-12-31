package fr.supernova59.tracker;

import android.app.Activity;
import android.content.Intent;
import android.speech.RecognizerIntent;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.util.ArrayList;

/** Dictée : passe par la fenêtre vocale du téléphone, qui gère elle-même le micro. */
@CapacitorPlugin(name = "Speech")
public class SpeechPlugin extends Plugin {

    private static Intent request() {
        return new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH)
            .putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
            .putExtra(RecognizerIntent.EXTRA_LANGUAGE, "fr-FR")
            .putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 1);
    }

    @PluginMethod
    public void available(PluginCall call) {
        boolean found = request().resolveActivity(getContext().getPackageManager()) != null;
        call.resolve(new JSObject().put("available", found));
    }

    @PluginMethod
    public void listen(PluginCall call) {
        startActivityForResult(call, request(), "heard");
    }

    @ActivityCallback
    private void heard(PluginCall call, ActivityResult result) {
        if (call == null) return;
        ArrayList<String> texts = result.getResultCode() == Activity.RESULT_OK && result.getData() != null
            ? result.getData().getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS)
            : null;
        call.resolve(new JSObject().put("text", texts == null || texts.isEmpty() ? "" : texts.get(0)));
    }
}
