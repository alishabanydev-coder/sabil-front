"use client";

import { Capacitor } from "@capacitor/core";
import { useDesktopVoiceSearch } from "./useDesktopVoiceSearch";
import { useNativeVoiceSearch } from "./useNativeVoiceSearch";
import type { VoiceSearchController } from "./voiceSearchTypes";

type UseVoiceSearchOptions = {
  onTranscript: (text: string) => void;
};

export function useVoiceSearch({
  onTranscript,
}: UseVoiceSearchOptions): VoiceSearchController {
  const isNative = Capacitor.isNativePlatform();
  const desktop = useDesktopVoiceSearch({
    onTranscript,
    enabled: !isNative,
  });
  const native = useNativeVoiceSearch({
    onTranscript,
    enabled: isNative,
  });

  return isNative ? native : desktop;
}
