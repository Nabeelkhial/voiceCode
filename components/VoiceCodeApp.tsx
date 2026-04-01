"use client";

import { useCallback, useEffect } from "react";
import { useSession } from "@/hooks/useSession";
import { useVoiceCapture } from "@/hooks/useVoiceCapture";
import { useDeepgramSocket } from "@/hooks/useDeepgramSocket";
import { useClaudeStream } from "@/hooks/useClaudeStream";
import { useVirtualFileSystem } from "@/hooks/useVirtualFileSystem";
import type { ChatSSEEvent } from "@/types/api";
import { VoicePanel } from "./voice/VoicePanel";
import { CodePanel } from "./editor/CodePanel";
import { SplitPane } from "./ui/SplitPane";
import { StatusBar } from "./ui/StatusBar";

export function VoiceCodeApp() {
  const { sessionId, history, addToHistory, resetSession } = useSession();
  const voice = useVoiceCapture();
  const claude = useClaudeStream();
  const fs = useVirtualFileSystem();

  // When speech is finalized, send transcript to Claude
  const handleFinalTranscript = useCallback(
    (text: string) => {
      if (!text.trim() || !sessionId) return;
      addToHistory(text);
      claude.sendTranscript(sessionId, text);
    },
    [sessionId, addToHistory, claude],
  );

  const deepgram = useDeepgramSocket(handleFinalTranscript);

  // Wire Claude SSE events to virtual filesystem
  useEffect(() => {
    claude.onFileEvent.current = (event: ChatSSEEvent) => {
      switch (event.type) {
        case "file_start":
          fs.addFile(event.filePath, "");
          fs.setActiveFile(event.filePath);
          break;
        case "code_delta":
          fs.appendToFile(event.filePath, event.content);
          break;
        case "file_end":
          // File complete
          break;
      }
    };
  }, [claude.onFileEvent, fs]);

  const handleStart = useCallback(async () => {
    try {
      await deepgram.connect();
      await voice.start((chunk) => deepgram.sendAudio(chunk));
    } catch (error) {
      console.error("Failed to start voice capture:", error);
    }
  }, [deepgram, voice]);

  const handleStop = useCallback(() => {
    voice.stop();
    deepgram.disconnect();
  }, [voice, deepgram]);

  const handleDownload = useCallback(async () => {
    if (!sessionId) return;

    // Save files to session first
    const filesRecord = fs.toRecord();
    await fetch("/api/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId, files: filesRecord }),
    });

    // Trigger ZIP download
    const res = await fetch(`/api/download?sessionId=${sessionId}`);
    if (!res.ok) return;

    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "voicecode-project.zip";
    a.click();
    URL.revokeObjectURL(url);
  }, [sessionId, fs]);

  return (
    <div className="flex flex-col h-screen bg-bg-primary text-white">
      <SplitPane
        left={
          <VoicePanel
            voiceState={voice.state}
            analyserNode={voice.analyserNode}
            transcript={deepgram.transcript}
            interimTranscript={deepgram.interimTranscript}
            isConnected={deepgram.isConnected}
            isGenerating={claude.isGenerating}
            history={history}
            onStart={handleStart}
            onStop={handleStop}
            onDownload={handleDownload}
            hasFiles={fs.files.size > 0}
          />
        }
        right={
          <CodePanel
            files={fs.files}
            fileTree={fs.getFileTree()}
            activeFile={fs.activeFile}
            currentGeneratingFile={claude.currentFile}
            isGenerating={claude.isGenerating}
            terminalLogs={claude.terminalLogs}
            onFileSelect={fs.setActiveFile}
          />
        }
      />
      <StatusBar
        sessionId={sessionId}
        isListening={voice.state === "listening"}
        isConnected={deepgram.isConnected}
        isGenerating={claude.isGenerating}
        fileCount={fs.files.size}
        onReset={resetSession}
      />
    </div>
  );
}
