"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { VoiceSearchController, VoiceSearchHint } from "./voiceSearchTypes";

function getSpeechRecognitionConstructor(): SpeechRecognitionConstructor | null {
  if (typeof window === "undefined") {
    return null;
  }
  return window.SpeechRecognition ?? window.webkitSpeechRecognition ?? null;
}

function hintForSpeechError(error: string): VoiceSearchHint {
  switch (error) {
    case "not-allowed":
    case "service-not-allowed":
      return {
        severity: "warning",
        message:
          "Microphone access is blocked. Allow the mic in your browser site settings, then try again.",
      };
    case "audio-capture":
      return {
        severity: "error",
        message:
          "No microphone found. Connect a microphone and try voice search again.",
      };
    case "network":
      return {
        severity: "warning",
        message:
          "Voice search needs a network connection. Check your connection and try again.",
      };
    default:
      return {
        severity: "error",
        message: "Voice search failed. Please try again.",
      };
  }
}

const UNSUPPORTED_HINT: VoiceSearchHint = {
  severity: "info",
  message:
    "Voice search isn’t supported in this browser. Try Chrome or Edge on desktop.",
};

type UseDesktopVoiceSearchOptions = {
  onTranscript: (text: string) => void;
  enabled?: boolean;
};

export function useDesktopVoiceSearch({
  onTranscript,
  enabled = true,
}: UseDesktopVoiceSearchOptions): VoiceSearchController {
  const [listening, setListening] = useState(false);
  const [supported, setSupported] = useState(false);
  const [hint, setHint] = useState<VoiceSearchHint | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const wantListeningRef = useRef(false);
  const finalTranscriptRef = useRef("");
  const onTranscriptRef = useRef(onTranscript);

  useEffect(() => {
    onTranscriptRef.current = onTranscript;
  }, [onTranscript]);

  useEffect(() => {
    if (!enabled) {
      setSupported(false);
      recognitionRef.current = null;
      return;
    }

    const SpeechRecognitionCtor = getSpeechRecognitionConstructor();
    if (!SpeechRecognitionCtor) {
      setSupported(false);
      return;
    }

    const recognition = new SpeechRecognitionCtor();
    recognition.continuous = true;
    recognition.interimResults = true;
    // Browser STT language model. Common options:
    // - "en-IN" English (India)
    // - "en-US" English (US)
    // - "hi-IN" Hindi (usually Devanagari)
    // - "ur-PK" Urdu (usually Urdu script)
    recognition.lang = "en-IN";

    recognition.onresult = (event) => {
      let interim = "";
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const result = event.results[i];
        const piece = result[0]?.transcript ?? "";
        if (result.isFinal) {
          finalTranscriptRef.current =
            `${finalTranscriptRef.current}${piece}`.trim();
        } else {
          interim += piece;
        }
      }

      const next = `${finalTranscriptRef.current} ${interim}`.trim();
      if (next) {
        onTranscriptRef.current(next);
      }
    };

    recognition.onerror = (event) => {
      if (event.error === "aborted" || event.error === "no-speech") {
        return;
      }
      wantListeningRef.current = false;
      setListening(false);
      setHint(hintForSpeechError(event.error));
    };

    recognition.onend = () => {
      if (wantListeningRef.current) {
        try {
          recognition.start();
          return;
        } catch {
          wantListeningRef.current = false;
        }
      }
      setListening(false);
    };

    recognitionRef.current = recognition;
    setSupported(true);

    return () => {
      wantListeningRef.current = false;
      recognition.onresult = null;
      recognition.onerror = null;
      recognition.onend = null;
      try {
        recognition.abort();
      } catch {
        // already stopped
      }
      recognitionRef.current = null;
    };
  }, [enabled]);

  const clearHint = useCallback(() => {
    setHint(null);
  }, []);

  const stopListening = useCallback(() => {
    wantListeningRef.current = false;
    setListening(false);
    try {
      recognitionRef.current?.stop();
    } catch {
      // already stopped
    }
  }, []);

  const toggleListening = useCallback(() => {
    if (!enabled) {
      return;
    }

    const recognition = recognitionRef.current;
    if (!recognition) {
      setHint(UNSUPPORTED_HINT);
      return;
    }

    if (wantListeningRef.current) {
      stopListening();
      return;
    }

    finalTranscriptRef.current = "";
    wantListeningRef.current = true;
    setListening(true);
    setHint(null);
    try {
      recognition.start();
    } catch {
      wantListeningRef.current = false;
      setListening(false);
      setHint({
        severity: "error",
        message: "Couldn’t start the microphone. Please try again.",
      });
    }
  }, [enabled, stopListening]);

  return {
    listening,
    supported,
    hint,
    clearHint,
    toggleListening,
    stopListening,
  };
}
