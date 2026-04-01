"use client";

import { useRef, useCallback } from "react";

export function useAudioAnalyzer() {
  const dataArrayRef = useRef<Uint8Array<ArrayBuffer> | null>(null);
  const animFrameRef = useRef<number | null>(null);

  const startAnalyzing = useCallback(
    (analyser: AnalyserNode, onData: (data: Uint8Array<ArrayBuffer>) => void) => {
      const bufferLength = analyser.frequencyBinCount;
      dataArrayRef.current = new Uint8Array(bufferLength);

      const tick = () => {
        if (!dataArrayRef.current) return;
        analyser.getByteTimeDomainData(dataArrayRef.current);
        onData(dataArrayRef.current);
        animFrameRef.current = requestAnimationFrame(tick);
      };

      tick();
    },
    [],
  );

  const stopAnalyzing = useCallback(() => {
    if (animFrameRef.current !== null) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    dataArrayRef.current = null;
  }, []);

  return { startAnalyzing, stopAnalyzing };
}
