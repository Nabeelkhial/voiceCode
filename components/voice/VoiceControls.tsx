"use client";

import type { VoiceState } from "@/types/voice";

interface VoiceControlsProps {
  voiceState: VoiceState;
  isConnected: boolean;
  isGenerating: boolean;
  onStart: () => void;
  onStop: () => void;
  onDownload: () => void;
  hasFiles: boolean;
}

export function VoiceControls({
  voiceState,
  isConnected,
  isGenerating,
  onStart,
  onStop,
  onDownload,
  hasFiles,
}: VoiceControlsProps) {
  const isListening = voiceState === "listening";

  return (
    <div className="flex items-center gap-3 p-3 border-t border-border">
      {isListening ? (
        <button
          onClick={onStop}
          className="flex-1 py-2.5 px-4 rounded-lg bg-accent-red text-white font-medium hover:bg-red-600 transition-colors flex items-center justify-center gap-2"
        >
          <span className="w-2.5 h-2.5 bg-white rounded-sm" />
          Stop
        </button>
      ) : (
        <button
          onClick={onStart}
          disabled={isGenerating}
          className="flex-1 py-2.5 px-4 rounded-lg bg-accent-green text-black font-medium hover:bg-green-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          <MicIcon />
          {isGenerating ? "Generating..." : "Start"}
        </button>
      )}

      {hasFiles && (
        <button
          onClick={onDownload}
          className="py-2.5 px-4 rounded-lg bg-bg-tertiary text-gray-300 hover:bg-gray-700 transition-colors border border-border"
          title="Download project as ZIP"
        >
          <DownloadIcon />
        </button>
      )}

      <div className="flex items-center gap-1.5 text-xs text-gray-500">
        <span
          className={`w-2 h-2 rounded-full ${
            isConnected
              ? "bg-accent-green"
              : isListening
                ? "bg-accent-yellow animate-pulse"
                : "bg-gray-600"
          }`}
        />
        {isConnected
          ? "Connected"
          : isListening
            ? "Connecting..."
            : "Ready"}
      </div>
    </div>
  );
}

function MicIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
      <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
      <line x1="12" x2="12" y1="19" y2="22" />
    </svg>
  );
}

function DownloadIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" x2="12" y1="15" y2="3" />
    </svg>
  );
}
