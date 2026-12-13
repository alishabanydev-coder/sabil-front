"use client";

import { Capacitor } from "@capacitor/core";
import { useCallback, useEffect, useRef, useState } from "react";
import { AppSpeechRecognition } from "@/lib/cap/appSpeechRecognition";
import type { VoiceSearchController, VoiceSearchHint } from "./voiceSearchTypes";

const VOICE_LANG = "en-IN";

const UNSUPPORTED_HINT: VoiceSearchHint = {
  severity: "info",
  message:
    "Voice search isn’t available. Install/update Google app, or rebuild the Android app so the speech plugin is included.",
};

const PLUGIN_MISSING_HINT: VoiceSearchHint = {
  severity: "warning",
  message:
    "Speech plugin missing in this install. Rebuild/reinstall the app with: npm run cap:run:phone",
};

const PERMISSION_HINT: VoiceSearchHint = {
  severity: "warning",
  message:
    "Microphone access is blocked. Allow the mic in App permissions, then try again.",
};

const SOFT_ERROR_PATTERNS = [
  "no match",
  "no speech",
  "speech timeout",
  "client side error",
  "didn't understand",
];

type UseNativeVoiceSearchOptions = {
  onTranscript: (text: string) => void;
  enabled?: boolean;
};

function firstMatch(matches: unknown): string {
  if (!Array.isArray(matches) || matches.length === 0) {
    return "";
  }
  const value = matches[0];
  return typeof value === "string" ? value.trim() : "";
}

function errorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  if (typeof error === "string") {
    return error;
  }
  if (
    typeof error === "object" &&
    error &&
    "message" in error &&
    typeof (error as { message: unknown }).message === "string"
  ) {
    return (error as { message: string }).message;
  }
  return "";
}

function isSoftSpeechError(error: unknown): boolean {
  const lower = errorMessage(error).toLowerCase();
  return SOFT_ERROR_PATTERNS.some((pattern) => lower.includes(pattern));
}

function hintFromNativeError(error: unknown): VoiceSearchHint {
  const message = errorMessage(error);
  const lower = message.toLowerCase();

  if (
    lower.includes("unimplemented") ||
    lower.includes("not implemented") ||
    lower.includes("plugin is not implemented") ||
    lower.includes("appspeechrecognition")
  ) {
    return PLUGIN_MISSING_HINT;
  }
  if (lower.includes("permission") || lower.includes("denied")) {
    return PERMISSION_HINT;
  }
  if (lower.includes("not available") || lower.includes("unavailable")) {
    return UNSUPPORTED_HINT;
  }
  if (lower.includes("network")) {
    return {
      severity: "warning",
      message:
        "Voice search needs a network connection. Check your connection and try again.",
    };
  }
  if (lower.includes("busy")) {
    return {
      severity: "warning",
      message: "Voice search is busy. Wait a second and try again.",
    };
  }

  return {
    severity: "error",
    message: message.trim() || "Couldn’t start voice search. Please try again.",
  };
}

export function useNativeVoiceSearch({
  onTranscript,
  enabled = true,
}: UseNativeVoiceSearchOptions): VoiceSearchController {
  const [listening, setListening] = useState(false);
  const [supported, setSupported] = useState(false);
  const [hint, setHint] = useState<VoiceSearchHint | null>(null);
  const wantListeningRef = useRef(false);
  const startingRef = useRef(false);
  const onTranscriptRef = useRef(onTranscript);

  useEffect(() => {
    onTranscriptRef.current = onTranscript;
  }, [onTranscript]);

  useEffect(() => {
    if (!enabled || !Capacitor.isNativePlatform()) {
      setSupported(false);
      return;
    }

    const cap = Capacitor as unknown as { isLoggingEnabled?: boolean };
    if (cap.isLoggingEnabled) {
      cap.isLoggingEnabled = false;
    }

    let cancelled = false;

    const setup = async () => {
      try {
        const status = await AppSpeechRecognition.available();
        if (!cancelled) {
          setSupported(Boolean(status?.available));
        }
      } catch {
        if (!cancelled) {
          setSupported(false);
        }
      }
    };

    void setup();

    const partialHandlePromise = AppSpeechRecognition.addListener(
      "partialResults",
      (data) => {
        const text = firstMatch(data?.matches);
        if (text) {
          onTranscriptRef.current(text);
        }
      }
    );

    const stateHandlePromise = AppSpeechRecognition.addListener(
      "listeningState",
      (data) => {
        if (data?.status === "started") {
          setListening(true);
          return;
        }
        wantListeningRef.current = false;
        setListening(false);
      }
    );

    return () => {
      cancelled = true;
      wantListeningRef.current = false;
      void partialHandlePromise.then((handle) => handle?.remove?.());
      void stateHandlePromise.then((handle) => handle?.remove?.());
      void AppSpeechRecognition.stop().catch(() => undefined);
    };
  }, [enabled]);

  const clearHint = useCallback(() => {
    setHint(null);
  }, []);

  const stopListening = useCallback(() => {
    wantListeningRef.current = false;
    setListening(false);
    void AppSpeechRecognition.stop().catch(() => undefined);
  }, []);

  const toggleListening = useCallback(async () => {
    if (!enabled) {
      return;
    }

    if (!supported) {
      setHint(UNSUPPORTED_HINT);
      return;
    }

    if (wantListeningRef.current || listening) {
      stopListening();
      return;
    }

    if (startingRef.current) {
      return;
    }

    startingRef.current = true;
    setHint(null);

    try {
      const permission = await AppSpeechRecognition.requestPermissions();
      if (permission?.speechRecognition !== "granted") {
        setHint(PERMISSION_HINT);
        return;
      }

      wantListeningRef.current = true;
      setListening(true);

      const result = await AppSpeechRecognition.start({
        language: VOICE_LANG,
        popup: true,
        partialResults: false,
      });

      const finalText = firstMatch(result?.matches);
      if (finalText) {
        onTranscriptRef.current(finalText);
      }
    } catch (error) {
      if (!isSoftSpeechError(error)) {
        setHint(hintFromNativeError(error));
      }
    } finally {
      wantListeningRef.current = false;
      setListening(false);
      startingRef.current = false;
    }
  }, [enabled, listening, stopListening, supported]);

  return {
    listening,
    supported,
    hint,
    clearHint,
    toggleListening: () => {
      void toggleListening();
    },
    stopListening,
  };
}
