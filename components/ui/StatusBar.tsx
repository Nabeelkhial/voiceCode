"use client";

interface StatusBarProps {
  sessionId: string;
  isListening: boolean;
  isConnected: boolean;
  isGenerating: boolean;
  fileCount: number;
  onReset: () => void;
}

export function StatusBar({
  sessionId,
  isListening,
  isConnected,
  isGenerating,
  fileCount,
  onReset,
}: StatusBarProps) {
  return (
    <div className="flex items-center justify-between px-3 py-1 bg-bg-secondary border-t border-border text-xs text-gray-500 font-mono flex-shrink-0">
      <div className="flex items-center gap-4">
        <span className="flex items-center gap-1.5">
          <span
            className={`w-2 h-2 rounded-full ${
              isGenerating
                ? "bg-accent-yellow animate-pulse"
                : isListening
                  ? "bg-accent-green animate-pulse"
                  : "bg-gray-600"
            }`}
          />
          {isGenerating
            ? "Generating code..."
            : isListening
              ? "Listening..."
              : "Ready"}
        </span>

        {isConnected && (
          <span className="text-accent-green">Deepgram connected</span>
        )}

        {fileCount > 0 && (
          <span>
            {fileCount} file{fileCount !== 1 ? "s" : ""}
          </span>
        )}
      </div>

      <div className="flex items-center gap-3">
        <span className="text-gray-600">
          Session: {sessionId.slice(0, 8)}
        </span>
        <button
          onClick={onReset}
          className="text-gray-500 hover:text-gray-300 transition-colors"
          title="Reset session"
        >
          Reset
        </button>
      </div>
    </div>
  );
}
