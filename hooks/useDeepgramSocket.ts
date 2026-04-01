"use client";

import { useState, useRef, useCallback } from "react";

interface UseDeepgramSocketReturn {
  connect: () => Promise<void>;
  disconnect: () => void;
  sendAudio: (chunk: ArrayBuffer) => void;
  transcript: string;
  interimTranscript: string;
  isConnected: boolean;
  resetTranscript: () => void;
}

export function useDeepgramSocket(
  onFinalTranscript?: (text: string) => void,
): UseDeepgramSocketReturn {
  const [transcript, setTranscript] = useState("");
  const [interimTranscript, setInterimTranscript] = useState("");
  const [isConnected, setIsConnected] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);
  const accumulatedRef = useRef("");

  const connect = useCallback(async () => {
    // Get temporary Deepgram key from our server
    const res = await fetch("/api/voice/token");
    if (!res.ok) throw new Error("Failed to get voice token");
    const { key } = await res.json();

    const params = new URLSearchParams({
      model: "nova-2",
      encoding: "linear16",
      sample_rate: "16000",
      channels: "1",
      punctuate: "true",
      interim_results: "true",
      endpointing: "300",
      vad_events: "true",
    });

    const ws = new WebSocket(
      `wss://api.deepgram.com/v1/listen?${params.toString()}`,
      ["token", key],
    );

    ws.onopen = () => {
      setIsConnected(true);
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === "Results" && data.channel) {
          const alt = data.channel.alternatives?.[0];
          if (!alt?.transcript) return;

          const text = alt.transcript;

          if (data.is_final) {
            accumulatedRef.current += (accumulatedRef.current ? " " : "") + text;
            setTranscript(accumulatedRef.current);
            setInterimTranscript("");

            // Notify parent of final transcript
            if (data.speech_final && onFinalTranscript) {
              onFinalTranscript(accumulatedRef.current);
            }
          } else {
            setInterimTranscript(text);
          }
        }
      } catch {
        // Ignore malformed messages
      }
    };

    ws.onerror = () => {
      setIsConnected(false);
    };

    ws.onclose = () => {
      setIsConnected(false);
    };

    wsRef.current = ws;
  }, [onFinalTranscript]);

  const disconnect = useCallback(() => {
    if (wsRef.current) {
      // Send close stream message
      if (wsRef.current.readyState === WebSocket.OPEN) {
        wsRef.current.send(JSON.stringify({ type: "CloseStream" }));
      }
      wsRef.current.close();
      wsRef.current = null;
    }
    setIsConnected(false);
    setInterimTranscript("");
  }, []);

  const sendAudio = useCallback((chunk: ArrayBuffer) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(chunk);
    }
  }, []);

  const resetTranscript = useCallback(() => {
    accumulatedRef.current = "";
    setTranscript("");
    setInterimTranscript("");
  }, []);

  return {
    connect,
    disconnect,
    sendAudio,
    transcript,
    interimTranscript,
    isConnected,
    resetTranscript,
  };
}
