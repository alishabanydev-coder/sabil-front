package com.sabeelkids.app;

import android.Manifest;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import androidx.activity.result.ActivityResult;
import androidx.annotation.Nullable;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import java.util.ArrayList;
import java.util.Locale;

@CapacitorPlugin(
    name = "AppSpeechRecognition",
    permissions = {
        @Permission(
            alias = AppSpeechRecognitionPlugin.SPEECH_PERMISSION,
            strings = { Manifest.permission.RECORD_AUDIO }
        )
    }
)
public class AppSpeechRecognitionPlugin extends Plugin {
    public static final String SPEECH_PERMISSION = "speechRecognition";
    private static final String LISTENING_EVENT = "listeningState";
    private static final String PARTIAL_EVENT = "partialResults";

    private final Handler mainHandler = new Handler(Looper.getMainLooper());
    private SpeechRecognizer speechRecognizer;
    private PluginCall activeCall;
    private boolean wantPartialResults = true;
    private boolean isListening = false;
    private String lastPartial = "";

    @PluginMethod
    public void available(PluginCall call) {
        JSObject result = new JSObject();
        result.put("available", isSpeechAvailable());
        call.resolve(result);
    }

    @PluginMethod
    public void checkPermissions(PluginCall call) {
        call.resolve(permissionStatus());
    }

    @PluginMethod
    public void requestPermissions(PluginCall call) {
        if (getPermissionState(SPEECH_PERMISSION) == PermissionState.GRANTED) {
            call.resolve(permissionStatus());
            return;
        }
        requestPermissionForAlias(SPEECH_PERMISSION, call, "speechPermissionCallback");
    }

    @PermissionCallback
    private void speechPermissionCallback(PluginCall call) {
        call.resolve(permissionStatus());
    }

    @PluginMethod
    public void start(PluginCall call) {
        if (!isSpeechAvailable()) {
            call.reject(
                "Speech recognition is not available. Install/update Google app / speech services."
            );
            return;
        }

        if (getPermissionState(SPEECH_PERMISSION) != PermissionState.GRANTED) {
            call.reject("Missing microphone permission");
            return;
        }

        final String language = call.getString("language", "en-IN");
        // Prefer system sheet: more reliable than in-process SpeechRecognizer in WebView apps.
        final boolean usePopup = Boolean.TRUE.equals(call.getBoolean("popup", true));
        wantPartialResults =
            !usePopup && Boolean.TRUE.equals(call.getBoolean("partialResults", true));

        mainHandler.post(() -> {
            try {
                if (usePopup) {
                    beginPopupListening(call, language);
                } else {
                    beginInAppListening(call, language);
                }
            } catch (Exception error) {
                isListening = false;
                activeCall = null;
                String message = error.getMessage();
                call.reject(
                    message != null ? message : "Could not start speech recognition"
                );
            }
        });
    }

    @PluginMethod
    public void stop(PluginCall call) {
        mainHandler.post(() -> {
            stopListeningInternal(true, null);
            call.resolve();
        });
    }

    @PluginMethod
    public void isListening(PluginCall call) {
        JSObject result = new JSObject();
        result.put("listening", isListening);
        call.resolve(result);
    }

    @ActivityCallback
    private void speechPopupResult(PluginCall call, ActivityResult result) {
        isListening = false;
        notifyListening("stopped");
        activeCall = null;

        if (call == null) {
            return;
        }

        if (result.getResultCode() != Activity.RESULT_OK || result.getData() == null) {
            JSObject payload = new JSObject();
            payload.put("matches", new JSArray());
            call.resolve(payload);
            return;
        }

        ArrayList<String> matches =
            result.getData().getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS);
        if (matches == null) {
            matches = new ArrayList<>();
        }

        JSObject payload = new JSObject();
        payload.put("matches", new JSArray(matches));
        if (!matches.isEmpty()) {
            notifyListeners(PARTIAL_EVENT, payload);
        }
        call.resolve(payload);
    }

    @Override
    protected void handleOnDestroy() {
        mainHandler.post(this::destroyRecognizer);
        super.handleOnDestroy();
    }

    private boolean isSpeechAvailable() {
        if (SpeechRecognizer.isRecognitionAvailable(getContext())) {
            return true;
        }
        Intent intent = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
        return getContext()
            .getPackageManager()
            .resolveActivity(intent, PackageManager.MATCH_DEFAULT_ONLY) !=
        null;
    }

    private JSObject permissionStatus() {
        JSObject status = new JSObject();
        status.put(
            SPEECH_PERMISSION,
            getPermissionState(SPEECH_PERMISSION).toString().toLowerCase(Locale.US)
        );
        return status;
    }

    private Intent buildSpeechIntent(String language) {
        Intent intent = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
        intent.putExtra(
            RecognizerIntent.EXTRA_LANGUAGE_MODEL,
            RecognizerIntent.LANGUAGE_MODEL_FREE_FORM
        );
        intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE, language);
        intent.putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, wantPartialResults);
        intent.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 5);
        intent.putExtra(RecognizerIntent.EXTRA_PROMPT, "Search by voice");
        intent.putExtra(RecognizerIntent.EXTRA_CALLING_PACKAGE, getContext().getPackageName());
        return intent;
    }

    private void beginPopupListening(PluginCall call, String language) {
        stopListeningInternal(true, null);
        activeCall = call;
        lastPartial = "";
        isListening = true;
        notifyListening("started");
        startActivityForResult(call, buildSpeechIntent(language), "speechPopupResult");
    }

    private void beginInAppListening(PluginCall call, String language) {
        stopListeningInternal(true, null);

        activeCall = call;
        lastPartial = "";

        speechRecognizer = SpeechRecognizer.createSpeechRecognizer(getContext());
        speechRecognizer.setRecognitionListener(createListener());

        isListening = true;
        notifyListening("started");
        speechRecognizer.startListening(buildSpeechIntent(language));
    }

    private RecognitionListener createListener() {
        return new RecognitionListener() {
            @Override
            public void onReadyForSpeech(Bundle params) {}

            @Override
            public void onBeginningOfSpeech() {}

            @Override
            public void onRmsChanged(float rmsdB) {}

            @Override
            public void onBufferReceived(byte[] buffer) {}

            @Override
            public void onPartialResults(Bundle partialResults) {
                if (!wantPartialResults || partialResults == null) {
                    return;
                }
                ArrayList<String> matches =
                    partialResults.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
                if (matches == null || matches.isEmpty()) {
                    return;
                }
                String text = matches.get(0) != null ? matches.get(0).trim() : "";
                if (text.isEmpty() || text.equals(lastPartial)) {
                    return;
                }
                lastPartial = text;
                JSObject payload = new JSObject();
                payload.put("matches", new JSArray(matches));
                notifyListeners(PARTIAL_EVENT, payload);
            }

            @Override
            public void onEvent(int eventType, Bundle params) {}

            @Override
            public void onEndOfSpeech() {}

            @Override
            public void onError(int error) {
                String message = errorMessage(error);
                boolean soft =
                    error == SpeechRecognizer.ERROR_NO_MATCH ||
                    error == SpeechRecognizer.ERROR_SPEECH_TIMEOUT ||
                    error == SpeechRecognizer.ERROR_CLIENT;

                if (soft) {
                    stopListeningInternal(true, null);
                } else {
                    stopListeningInternal(false, message);
                }
            }

            @Override
            public void onResults(Bundle results) {
                ArrayList<String> matches = results != null
                    ? results.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)
                    : new ArrayList<>();
                if (matches == null) {
                    matches = new ArrayList<>();
                }

                JSObject payload = new JSObject();
                payload.put("matches", new JSArray(matches));

                if (wantPartialResults && !matches.isEmpty()) {
                    notifyListeners(PARTIAL_EVENT, payload);
                }

                PluginCall call = activeCall;
                activeCall = null;
                isListening = false;
                notifyListening("stopped");
                destroyRecognizer();
                if (call != null) {
                    call.resolve(payload);
                }
            }
        };
    }

    private void stopListeningInternal(boolean resolveCall, @Nullable String rejectedMessage) {
        PluginCall call = activeCall;
        activeCall = null;

        try {
            if (speechRecognizer != null) {
                speechRecognizer.stopListening();
            }
        } catch (Exception ignored) {}

        destroyRecognizer();

        if (isListening) {
            isListening = false;
            notifyListening("stopped");
        }

        if (call == null) {
            return;
        }

        if (rejectedMessage != null) {
            call.reject(rejectedMessage);
            return;
        }

        if (resolveCall) {
            JSObject payload = new JSObject();
            payload.put("matches", new JSArray());
            call.resolve(payload);
        }
    }

    private void destroyRecognizer() {
        try {
            if (speechRecognizer != null) {
                speechRecognizer.cancel();
                speechRecognizer.destroy();
            }
        } catch (Exception ignored) {
        } finally {
            speechRecognizer = null;
        }
    }

    private void notifyListening(String status) {
        JSObject payload = new JSObject();
        payload.put("status", status);
        notifyListeners(LISTENING_EVENT, payload);
    }

    private String errorMessage(int error) {
        switch (error) {
            case SpeechRecognizer.ERROR_AUDIO:
                return "Audio recording error";
            case SpeechRecognizer.ERROR_CLIENT:
                return "Client side error";
            case SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS:
                return "Missing microphone permission";
            case SpeechRecognizer.ERROR_NETWORK:
                return "Network error";
            case SpeechRecognizer.ERROR_NETWORK_TIMEOUT:
                return "Network timeout";
            case SpeechRecognizer.ERROR_NO_MATCH:
                return "No match";
            case SpeechRecognizer.ERROR_RECOGNIZER_BUSY:
                return "Speech recognition is busy";
            case SpeechRecognizer.ERROR_SERVER:
                return "Speech server error";
            case SpeechRecognizer.ERROR_SPEECH_TIMEOUT:
                return "No speech input";
            default:
                return "Speech recognition failed";
        }
    }
}
