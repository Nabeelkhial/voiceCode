"use client";

import { useEffect, useRef } from "react";

interface TranscriptViewProps {
  transcript: string;
  interimTranscript: string;
  history: Array<{ text: string; timestamp: number }>;
}

export function TranscriptView({
  transcript,
  interimTranscript,
  history,
}: TranscriptViewProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [transcript, interimTranscript, history]);

  return (
    <div
      ref={scrollRef}
      className="flex-1 overflow-y-auto p-3 space-y-2 text-sm font-mono"
    >
      {history.map((entry, i) => (
        <div key={i} className="text-gray-400">
          <span className="text-gray-600 text-xs">
            {new Date(entry.timestamp).toLocaleTimeString()}
          </span>
          <p className="mt-0.5">{entry.text}</p>
        </div>
      ))}

      {transcript && (
        <div className="text-gray-200">
          <p>{transcript}</p>
        </div>
      )}

      {interimTranscript && (
        <div className="text-gray-500 italic">
          <p>{interimTranscript}</p>
        </div>
      )}

      {!transcript && !interimTranscript && history.length === 0 && (
        <div className="text-gray-600 text-center mt-8">
          <p>Click Start and speak to begin coding...</p>
          <p className="mt-2 text-xs">
            Try: &quot;Build a REST API with Express&quot;
          </p>
        </div>
      )}
    </div>
  );
}
