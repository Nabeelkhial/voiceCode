"use client";

import { useEffect, useRef } from "react";

interface TerminalOutputProps {
  logs: string[];
}

export function TerminalOutput({ logs }: TerminalOutputProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [logs]);

  return (
    <div className="border-t border-border bg-bg-primary">
      <div className="px-3 py-1 border-b border-border text-xs text-gray-500 font-mono">
        TERMINAL
      </div>
      <div
        ref={scrollRef}
        className="h-32 overflow-y-auto p-2 font-mono text-xs"
      >
        {logs.length === 0 ? (
          <p className="text-gray-600">Waiting for voice input...</p>
        ) : (
          logs.map((log, i) => (
            <div
              key={i}
              className={`py-0.5 ${
                log.includes("Error")
                  ? "text-accent-red"
                  : log.includes("Creating") || log.includes("Created")
                    ? "text-accent-green"
                    : log.includes("Done")
                      ? "text-accent-blue"
                      : "text-gray-400"
              }`}
            >
              {log}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
