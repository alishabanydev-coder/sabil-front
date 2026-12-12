export type VoiceSearchHint = {
  severity: "info" | "warning" | "error";
  message: string;
};

export type VoiceSearchController = {
  listening: boolean;
  supported: boolean;
  hint: VoiceSearchHint | null;
  clearHint: () => void;
  toggleListening: () => void;
  stopListening: () => void;
};
