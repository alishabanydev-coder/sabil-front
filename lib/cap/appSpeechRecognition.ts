import { registerPlugin, type PluginListenerHandle } from "@capacitor/core";

export type AppSpeechPermissionState =
  | "prompt"
  | "prompt-with-rationale"
  | "granted"
  | "denied";

export type AppSpeechPermissionStatus = {
  speechRecognition: AppSpeechPermissionState;
};

export type AppSpeechStartOptions = {
  language?: string;
  partialResults?: boolean;
  /** Android system voice sheet (only used when engine is "system"). */
  popup?: boolean;
  /**
   * "ondevice" = bundled Vosk model (default when available).
   * "system" = Google / platform speech.
   */
  engine?: "ondevice" | "system";
};

export type AppSpeechMatches = {
  matches?: string[];
};

export type AppSpeechAvailable = {
  available: boolean;
  onDevice?: boolean;
};

export type AppSpeechPrepareResult = {
  ready: boolean;
};

export interface AppSpeechRecognitionPlugin {
  /** onDevice is true when the Vosk engine can run (may still need a one-time model download). */
  available(): Promise<AppSpeechAvailable>;
  /** Loads/caches the on-device model (downloads once if not installed). */
  prepare(): Promise<AppSpeechPrepareResult>;
  checkPermissions(): Promise<AppSpeechPermissionStatus>;
  requestPermissions(): Promise<AppSpeechPermissionStatus>;
  start(options?: AppSpeechStartOptions): Promise<AppSpeechMatches>;
  stop(): Promise<void>;
  isListening(): Promise<{ listening: boolean }>;
  addListener(
    eventName: "partialResults",
    listenerFunc: (data: AppSpeechMatches) => void
  ): Promise<PluginListenerHandle>;
  addListener(
    eventName: "listeningState",
    listenerFunc: (data: { status: "started" | "stopped" }) => void
  ): Promise<PluginListenerHandle>;
  removeAllListeners(): Promise<void>;
}

export const AppSpeechRecognition =
  registerPlugin<AppSpeechRecognitionPlugin>("AppSpeechRecognition", {
    web: () =>
      import("./appSpeechRecognition.web").then(
        (m) => new m.AppSpeechRecognitionWeb()
      ),
  });
