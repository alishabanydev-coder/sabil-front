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
import java.io.IOException;
import java.util.ArrayList;
import java.util.Locale;
import org.json.JSONObject;
import java.io.BufferedReader;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.Executors;
import org.vosk.Model;
import org.vosk.Recognizer;
import org.vosk.android.SpeechService;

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
    private static final String ASSET_MODEL = "model-en-in";
    private static final String MODEL_DIR_NAME = "vosk-model-en-in";
    private static final String MODEL_ZIP_URL =
        "https://alphacephei.com/vosk/models/vosk-model-small-en-in-0.4.zip";
    private static final String MODEL_ZIP_ROOT = "vosk-model-small-en-in-0.4";
    private static final float SAMPLE_RATE = 16000.0f;

    private final Handler mainHandler = new Handler(Looper.getMainLooper());
    private SpeechRecognizer speechRecognizer;
    private PluginCall activeCall;
    private boolean wantPartialResults = true;
    private boolean isListening = false;
    private String lastPartial = "";
    private boolean usingOnDevice = false;

    private Model voskModel;
    private SpeechService voskSpeechService;
    private String lastFinalText = "";
    private boolean modelLoading = false;
    private final ArrayList<Runnable> modelReadyQueue = new ArrayList<>();
    private final ArrayList<FailCallback> modelFailQueue = new ArrayList<>();

    private interface FailCallback {
        void onFail(String message);
    }

    @PluginMethod
    public void available(PluginCall call) {
        JSObject result = new JSObject();
        boolean onDevice = hasOnDeviceModel();
        boolean system = isSpeechAvailable();
        result.put("available", onDevice || system);
        result.put("onDevice", onDevice);
        call.resolve(result);
    }

    @PluginMethod
    public void prepare(PluginCall call) {
        ensureVoskModel(
            () -> {
                JSObject result = new JSObject();
                result.put("ready", voskModel != null);
                call.resolve(result);
            },
            call::reject
        );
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
        if (getPermissionState(SPEECH_PERMISSION) != PermissionState.GRANTED) {
            call.reject("Missing microphone permission");
            return;
        }

        final String language = call.getString("language", "en-IN");
        final String engine = call.getString("engine", "ondevice");
        final boolean preferOnDevice =
            !"system".equalsIgnoreCase(engine) && hasOnDeviceModel();
        final boolean usePopup =
            !preferOnDevice && Boolean.TRUE.equals(call.getBoolean("popup", true));
        wantPartialResults =
            preferOnDevice ||
            (!usePopup && Boolean.TRUE.equals(call.getBoolean("partialResults", true)));

        mainHandler.post(() -> {
            try {
                if (preferOnDevice) {
                    beginOnDeviceListening(call);
                } else if (!isSpeechAvailable()) {
                    call.reject(
                        "Speech recognition is not available. Install/update Google app / speech services."
                    );
                } else if (usePopup) {
                    beginPopupListening(call, language);
                } else {
                    beginInAppListening(call, language);
                }
            } catch (Exception error) {
                isListening = false;
                activeCall = null;
                usingOnDevice = false;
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
            if (usingOnDevice && voskSpeechService != null) {
                try {
                    voskSpeechService.stop();
                } catch (Exception ignored) {}
                call.resolve();
                return;
            }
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
        mainHandler.post(() -> {
            destroyVoskService();
            destroyRecognizer();
            if (voskModel != null) {
                voskModel.close();
                voskModel = null;
            }
        });
        super.handleOnDestroy();
    }

    private boolean hasOnDeviceModel() {
        // On-device engine is always available: cached files, optional assets, or first-run download.
        return true;
    }

    private boolean hasBundledAssetModel() {
        try {
            String[] root = getContext().getAssets().list(ASSET_MODEL);
            return root != null && root.length > 0;
        } catch (IOException error) {
            return false;
        }
    }

    private void ensureVoskModel(Runnable ready, FailCallback fail) {
        if (voskModel != null) {
            ready.run();
            return;
        }

        modelReadyQueue.add(ready);
        modelFailQueue.add(fail);
        if (modelLoading) {
            return;
        }

        modelLoading = true;
        Executors.newSingleThreadExecutor().execute(() -> {
            try {
                File modelDir = ensureModelOnDisk();
                Model model = new Model(modelDir.getAbsolutePath());
                mainHandler.post(() -> {
                    voskModel = model;
                    modelLoading = false;
                    ArrayList<Runnable> readyCopy = new ArrayList<>(modelReadyQueue);
                    modelReadyQueue.clear();
                    modelFailQueue.clear();
                    for (Runnable cb : readyCopy) {
                        cb.run();
                    }
                });
            } catch (Exception exception) {
                mainHandler.post(() -> {
                    modelLoading = false;
                    String message =
                        exception.getMessage() != null
                            ? exception.getMessage()
                            : "Failed to load on-device voice model";
                    ArrayList<FailCallback> failCopy = new ArrayList<>(modelFailQueue);
                    modelReadyQueue.clear();
                    modelFailQueue.clear();
                    for (FailCallback cb : failCopy) {
                        cb.onFail(message);
                    }
                });
            }
        });
    }

    /**
     * Prefer already-unpacked files. Optionally copy from APK assets (dev builds).
     * Otherwise download once (~40–55MB) so the install APK stays small.
     */
    private File ensureModelOnDisk() throws IOException {
        File targetDir = new File(getContext().getFilesDir(), MODEL_DIR_NAME);
        File marker = new File(targetDir, "am/final.mdl");
        if (marker.exists()) {
            return targetDir;
        }

        if (hasBundledAssetModel()) {
            deleteRecursive(targetDir);
            if (!targetDir.mkdirs() && !targetDir.isDirectory()) {
                throw new IOException("Could not create model directory");
            }
            copyAssetTree(ASSET_MODEL, targetDir);
            if (marker.exists()) {
                return targetDir;
            }
        }

        downloadAndExtractModel(targetDir);
        if (!marker.exists()) {
            throw new IOException(
                "Voice model download failed. Check internet, then try again."
            );
        }
        return targetDir;
    }

    private void downloadAndExtractModel(File targetDir) throws IOException {
        File zipFile = new File(getContext().getCacheDir(), "vosk-model-en-in.zip");
        deleteRecursive(targetDir);
        if (zipFile.exists() && !zipFile.delete()) {
            throw new IOException("Could not clear old model download");
        }

        java.net.HttpURLConnection connection = null;
        try {
            java.net.URL url = new java.net.URL(MODEL_ZIP_URL);
            connection = (java.net.HttpURLConnection) url.openConnection();
            connection.setConnectTimeout(30000);
            connection.setReadTimeout(120000);
            connection.connect();
            int code = connection.getResponseCode();
            if (code != 200) {
                throw new IOException("Voice model download HTTP " + code);
            }
            try (
                InputStream in = connection.getInputStream();
                OutputStream out = new FileOutputStream(zipFile)
            ) {
                byte[] buffer = new byte[8192];
                int read;
                while ((read = in.read(buffer)) != -1) {
                    out.write(buffer, 0, read);
                }
            }
        } finally {
            if (connection != null) {
                connection.disconnect();
            }
        }

        File extractRoot = new File(getContext().getCacheDir(), "vosk-extract");
        deleteRecursive(extractRoot);
        if (!extractRoot.mkdirs() && !extractRoot.isDirectory()) {
            throw new IOException("Could not create extract directory");
        }

        unzip(zipFile, extractRoot);
        //noinspection ResultOfMethodCallIgnored
        zipFile.delete();

        File inner = new File(extractRoot, MODEL_ZIP_ROOT);
        File source = inner.exists() ? inner : extractRoot;
        if (!targetDir.mkdirs() && !targetDir.isDirectory()) {
            throw new IOException("Could not create model directory");
        }
        copyDirectory(source, targetDir);
        deleteRecursive(extractRoot);

        File uuidFile = new File(targetDir, "uuid");
        if (!uuidFile.exists()) {
            try (FileOutputStream out = new FileOutputStream(uuidFile)) {
                out.write("download-1".getBytes(StandardCharsets.UTF_8));
            }
        }
    }

    private void unzip(File zipFile, File targetDir) throws IOException {
        try (
            java.util.zip.ZipInputStream zis = new java.util.zip.ZipInputStream(
                new FileInputStream(zipFile)
            )
        ) {
            java.util.zip.ZipEntry entry;
            byte[] buffer = new byte[8192];
            while ((entry = zis.getNextEntry()) != null) {
                File outFile = new File(targetDir, entry.getName());
                String targetPath = targetDir.getCanonicalPath();
                String outPath = outFile.getCanonicalPath();
                if (!outPath.startsWith(targetPath + File.separator) && !outPath.equals(targetPath)) {
                    throw new IOException("Unsafe zip entry: " + entry.getName());
                }
                if (entry.isDirectory()) {
                    if (!outFile.exists() && !outFile.mkdirs()) {
                        throw new IOException("Could not create " + outFile.getAbsolutePath());
                    }
                } else {
                    File parent = outFile.getParentFile();
                    if (parent != null && !parent.exists() && !parent.mkdirs()) {
                        throw new IOException("Could not create " + parent.getAbsolutePath());
                    }
                    try (OutputStream out = new FileOutputStream(outFile)) {
                        int read;
                        while ((read = zis.read(buffer)) != -1) {
                            out.write(buffer, 0, read);
                        }
                    }
                }
                zis.closeEntry();
            }
        }
    }

    private void copyDirectory(File source, File target) throws IOException {
        if (source.isDirectory()) {
            if (!target.exists() && !target.mkdirs()) {
                throw new IOException("Could not create " + target.getAbsolutePath());
            }
            String[] children = source.list();
            if (children == null) {
                return;
            }
            for (String child : children) {
                copyDirectory(new File(source, child), new File(target, child));
            }
            return;
        }
        File parent = target.getParentFile();
        if (parent != null && !parent.exists() && !parent.mkdirs()) {
            throw new IOException("Could not create " + parent.getAbsolutePath());
        }
        try (
            InputStream in = new FileInputStream(source);
            OutputStream out = new FileOutputStream(target)
        ) {
            byte[] buffer = new byte[8192];
            int read;
            while ((read = in.read(buffer)) != -1) {
                out.write(buffer, 0, read);
            }
        }
    }

    private void copyAssetTree(String assetPath, File outDir) throws IOException {
        String[] children = getContext().getAssets().list(assetPath);
        if (children == null) {
            return;
        }
        if (children.length == 0) {
            // Leaf file.
            String name = assetPath.substring(assetPath.lastIndexOf('/') + 1);
            if ("uuid".equals(name)) {
                return;
            }
            File outFile = new File(outDir, name);
            File parent = outFile.getParentFile();
            if (parent != null && !parent.exists() && !parent.mkdirs()) {
                throw new IOException("Could not create " + parent.getAbsolutePath());
            }
            try (
                InputStream in = getContext().getAssets().open(assetPath);
                OutputStream out = new FileOutputStream(outFile)
            ) {
                byte[] buffer = new byte[8192];
                int read;
                while ((read = in.read(buffer)) != -1) {
                    out.write(buffer, 0, read);
                }
            }
            return;
        }

        for (String child : children) {
            String childAsset = assetPath + "/" + child;
            String[] nested = getContext().getAssets().list(childAsset);
            if (nested != null && nested.length > 0) {
                File nestedDir = new File(outDir, child);
                if (!nestedDir.exists() && !nestedDir.mkdirs()) {
                    throw new IOException("Could not create " + nestedDir.getAbsolutePath());
                }
                copyAssetTree(childAsset, nestedDir);
            } else {
                copyAssetTree(childAsset, outDir);
            }
        }
    }

    private String readAssetLine(String assetPath) {
        try (
            InputStream in = getContext().getAssets().open(assetPath);
            BufferedReader reader = new BufferedReader(
                new InputStreamReader(in, StandardCharsets.UTF_8)
            )
        ) {
            String line = reader.readLine();
            return line != null ? line.trim() : null;
        } catch (IOException ignored) {
            return null;
        }
    }

    private String readFileLine(File file) {
        try (
            BufferedReader reader = new BufferedReader(
                new InputStreamReader(new FileInputStream(file), StandardCharsets.UTF_8)
            )
        ) {
            String line = reader.readLine();
            return line != null ? line.trim() : null;
        } catch (IOException ignored) {
            return null;
        }
    }

    private void deleteRecursive(File file) {
        if (file == null || !file.exists()) {
            return;
        }
        File[] children = file.listFiles();
        if (children != null) {
            for (File child : children) {
                deleteRecursive(child);
            }
        }
        //noinspection ResultOfMethodCallIgnored
        file.delete();
    }

    private void beginOnDeviceListening(PluginCall call) {
        ensureVoskModel(
            () -> {
                try {
                    stopListeningInternal(true, null);
                    destroyVoskService();

                    Recognizer recognizer = new Recognizer(voskModel, SAMPLE_RATE);
                    voskSpeechService = new SpeechService(recognizer, SAMPLE_RATE);
                    activeCall = call;
                    lastPartial = "";
                    lastFinalText = "";
                    usingOnDevice = true;
                    isListening = true;
                    notifyListening("started");
                    voskSpeechService.startListening(createVoskListener());
                } catch (IOException error) {
                    usingOnDevice = false;
                    isListening = false;
                    activeCall = null;
                    String message = error.getMessage();
                    call.reject(
                        message != null
                            ? message
                            : "Could not start on-device speech recognition"
                    );
                } catch (Exception error) {
                    usingOnDevice = false;
                    isListening = false;
                    activeCall = null;
                    String message = error.getMessage();
                    call.reject(
                        message != null
                            ? message
                            : "Could not start on-device speech recognition"
                    );
                }
            },
            call::reject
        );
    }

    private org.vosk.android.RecognitionListener createVoskListener() {
        return new org.vosk.android.RecognitionListener() {
            @Override
            public void onPartialResult(String hypothesis) {
                String text = extractText(hypothesis, "partial");
                if (text.isEmpty() || text.equals(lastPartial)) {
                    return;
                }
                lastPartial = text;
                JSObject payload = new JSObject();
                JSArray matches = new JSArray();
                matches.put(text);
                payload.put("matches", matches);
                notifyListeners(PARTIAL_EVENT, payload);
            }

            @Override
            public void onResult(String hypothesis) {
                String text = extractText(hypothesis, "text");
                if (!text.isEmpty()) {
                    lastFinalText = text;
                    lastPartial = text;
                    JSObject payload = new JSObject();
                    JSArray matches = new JSArray();
                    matches.put(text);
                    payload.put("matches", matches);
                    notifyListeners(PARTIAL_EVENT, payload);
                }
            }

            @Override
            public void onFinalResult(String hypothesis) {
                String text = extractText(hypothesis, "text");
                if (text.isEmpty()) {
                    text = lastFinalText;
                }
                if (text.isEmpty()) {
                    text = lastPartial;
                }

                JSObject payload = new JSObject();
                JSArray matches = new JSArray();
                if (!text.isEmpty()) {
                    matches.put(text);
                }
                payload.put("matches", matches);

                PluginCall pending = activeCall;
                activeCall = null;
                isListening = false;
                usingOnDevice = false;
                notifyListening("stopped");
                destroyVoskService();

                if (pending != null) {
                    pending.resolve(payload);
                }
            }

            @Override
            public void onError(Exception exception) {
                String message =
                    exception != null && exception.getMessage() != null
                        ? exception.getMessage()
                        : "On-device speech recognition failed";
                stopListeningInternal(false, message);
            }

            @Override
            public void onTimeout() {
                if (voskSpeechService != null) {
                    try {
                        voskSpeechService.stop();
                    } catch (Exception ignored) {}
                }
            }
        };
    }

    private String extractText(String hypothesis, String key) {
        if (hypothesis == null || hypothesis.isEmpty()) {
            return "";
        }
        try {
            JSONObject json = new JSONObject(hypothesis);
            String value = json.optString(key, "");
            return value != null ? value.trim() : "";
        } catch (Exception ignored) {
            return hypothesis.trim();
        }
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
        usingOnDevice = false;
        activeCall = call;
        lastPartial = "";
        isListening = true;
        notifyListening("started");
        startActivityForResult(call, buildSpeechIntent(language), "speechPopupResult");
    }

    private void beginInAppListening(PluginCall call, String language) {
        stopListeningInternal(true, null);
        usingOnDevice = false;
        activeCall = call;
        lastPartial = "";

        speechRecognizer = SpeechRecognizer.createSpeechRecognizer(getContext());
        speechRecognizer.setRecognitionListener(createSystemListener());

        isListening = true;
        notifyListening("started");
        speechRecognizer.startListening(buildSpeechIntent(language));
    }

    private RecognitionListener createSystemListener() {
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

        if (usingOnDevice) {
            destroyVoskService();
            usingOnDevice = false;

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
                JSArray matches = new JSArray();
                String text = !lastFinalText.isEmpty() ? lastFinalText : lastPartial;
                if (!text.isEmpty()) {
                    matches.put(text);
                }
                payload.put("matches", matches);
                call.resolve(payload);
            }
            return;
        }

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

    private void destroyVoskService() {
        try {
            if (voskSpeechService != null) {
                voskSpeechService.stop();
                voskSpeechService.shutdown();
            }
        } catch (Exception ignored) {
        } finally {
            voskSpeechService = null;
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
