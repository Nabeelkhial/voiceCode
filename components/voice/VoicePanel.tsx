"use client";

import type { VoiceState } from "@/types/voice";
import { WaveformVisualizer } from "./WaveformVisualizer";
import { TranscriptView } from "./TranscriptView";
import { VoiceControls } from "./VoiceControls";

interface VoicePanelProps {
  voiceState: VoiceState;
  analyserNode: AnalyserNode | null;
  transcript: string;
  interimTranscript: string;
  isConnected: boolean;
  isGenerating: boolean;
  history: Array<{ text: string; timestamp: number }>;
  onStart: () => void;
  onStop: () => void;
  onDownload: () => void;
  hasFiles: boolean;
}

export function VoicePanel({
  voiceState,
  analyserNode,
  transcript,
  interimTranscript,
  isConnected,
  isGenerating,
  history,
  onStart,
  onStop,
  onDownload,
  hasFiles,
}: VoicePanelProps) {
  return (
    <div className="flex flex-col h-full bg-bg-primary border-r border-border">
      <div className="p-3 border-b border-border">
        <h2 className="text-sm font-semibold text-gray-300 flex items-center gap-2">
          <span className="text-accent-green">&#9679;</span>
          VoiceCode
        </h2>
      </div>

      <div className="p-3">
        <WaveformVisualizer
          analyserNode={analyserNode}
          isActive={voiceState === "listening"}
        />
      </div>

      <TranscriptView
        transcript={transcript}
        interimTranscript={interimTranscript}
        history={history}
      />

      <VoiceControls
        voiceState={voiceState}
        isConnected={isConnected}
        isGenerating={isGenerating}
        onStart={onStart}
        onStop={onStop}
        onDownload={onDownload}
        hasFiles={hasFiles}
      />
    </div>
  );
}
