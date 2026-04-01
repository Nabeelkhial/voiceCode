"use client";

import { useState, useCallback, useEffect } from "react";
import { v4 as uuid } from "uuid";

export function useSession() {
  const [sessionId, setSessionId] = useState<string>("");
  const [history, setHistory] = useState<
    Array<{ text: string; timestamp: number }>
  >([]);

  useEffect(() => {
    // Generate session ID on mount
    setSessionId(uuid());
  }, []);

  const addToHistory = useCallback((text: string) => {
    setHistory((prev) => [...prev, { text, timestamp: Date.now() }]);
  }, []);

  const resetSession = useCallback(() => {
    setSessionId(uuid());
    setHistory([]);
  }, []);

  return {
    sessionId,
    history,
    addToHistory,
    resetSession,
  };
}
