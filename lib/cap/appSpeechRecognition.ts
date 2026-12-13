import { registerPlugin, type PluginListenerHandle } from "@capacitor/core";

export type AppSpeechPermissionState = "prompt" | "prompt-with-rationale" | "granted" | "denied";

export type AppSpeechPermissionStatus = {
  speechRecognition: AppSpeechPermissionState;
};

export type AppSpeechStartOptions = {
  language?: string;
  partialResults?: boolean;
  /** Android system voice sheet. More reliable than in-WebView recognizer. */
  popup?: boolean;
};

export type AppSpeechMatches = {
  matches?: string[];
};

export interface AppSpeechRecognitionPlugin {
  available(): Promise<{ available: boolean }>;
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
    web: () => import("./appSpeechRecognition.web").then((m) => new m.AppSpeechRecognitionWeb()),
  });
