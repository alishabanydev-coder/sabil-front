import type {
  AppSpeechMatches,
  AppSpeechPermissionStatus,
  AppSpeechRecognitionPlugin,
  AppSpeechStartOptions,
} from "./appSpeechRecognition";

export class AppSpeechRecognitionWeb implements AppSpeechRecognitionPlugin {
  async available(): Promise<{ available: boolean }> {
    return { available: false };
  }

  async checkPermissions(): Promise<AppSpeechPermissionStatus> {
    return { speechRecognition: "denied" };
  }

  async requestPermissions(): Promise<AppSpeechPermissionStatus> {
    return { speechRecognition: "denied" };
  }

  async start(_options?: AppSpeechStartOptions): Promise<AppSpeechMatches> {
    throw new Error("AppSpeechRecognition is only available on native Android");
  }

  async stop(): Promise<void> {
    return;
  }

  async isListening(): Promise<{ listening: boolean }> {
    return { listening: false };
  }

  async addListener(
    _eventName: "partialResults" | "listeningState",
    _listenerFunc: (data: never) => void
  ): Promise<{ remove: () => Promise<void> }> {
    return {
      remove: async () => undefined,
    };
  }

  async removeAllListeners(): Promise<void> {
    return;
  }
}
