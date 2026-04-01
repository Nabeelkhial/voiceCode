"use client";

import { useState, useRef, useCallback } from "react";
import type { VoiceState } from "@/types/voice";

export function useVoiceCapture() {
  const [state, setState] = useState<VoiceState>("idle");
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const onDataRef = useRef<((chunk: ArrayBuffer) => void) | null>(null);

  const start = useCallback(async (onData: (chunk: ArrayBuffer) => void) => {
    try {
      setState("connecting");
      onDataRef.current = onData;

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          sampleRate: 16000,
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
        },
      });

      mediaStreamRef.current = stream;

      const audioContext = new AudioContext({ sampleRate: 16000 });
      audioContextRef.current = audioContext;

      const source = audioContext.createMediaStreamSource(stream);

      // Analyser for waveform visualization
      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);
      analyserRef.current = analyser;

      // ScriptProcessor for raw PCM data (widely supported)
      const processor = audioContext.createScriptProcessor(4096, 1, 1);
      processorRef.current = processor;

      processor.onaudioprocess = (event) => {
        const inputData = event.inputBuffer.getChannelData(0);

        // Convert Float32 to Int16 PCM
        const pcm16 = new Int16Array(inputData.length);
        for (let i = 0; i < inputData.length; i++) {
          const s = Math.max(-1, Math.min(1, inputData[i]!));
          pcm16[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
        }

        onDataRef.current?.(pcm16.buffer);
      };

      source.connect(processor);
      processor.connect(audioContext.destination);

      setState("listening");
    } catch (error) {
      setState("idle");
      throw error;
    }
  }, []);

  const stop = useCallback(() => {
    processorRef.current?.disconnect();
    processorRef.current = null;

    if (audioContextRef.current?.state !== "closed") {
      audioContextRef.current?.close();
    }
    audioContextRef.current = null;

    mediaStreamRef.current?.getTracks().forEach((t) => t.stop());
    mediaStreamRef.current = null;

    analyserRef.current = null;
    onDataRef.current = null;
    setState("idle");
  }, []);

  return {
    start,
    stop,
    state,
    analyserNode: analyserRef.current,
  };
}
