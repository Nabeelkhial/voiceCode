"use client";

import type { VirtualFile, FileTreeNode } from "@/types/editor";
import { FileExplorer } from "./FileExplorer";
import { FileTabs } from "./FileTabs";
import { MonacoEditor } from "./MonacoEditor";
import { TerminalOutput } from "./TerminalOutput";

interface CodePanelProps {
  files: Map<string, VirtualFile>;
  fileTree: FileTreeNode[];
  activeFile: string | null;
  currentGeneratingFile: string | null;
  isGenerating: boolean;
  terminalLogs: string[];
  onFileSelect: (path: string) => void;
}

export function CodePanel({
  files,
  fileTree,
  activeFile,
  currentGeneratingFile,
  isGenerating,
  terminalLogs,
  onFileSelect,
}: CodePanelProps) {
  const activeFileData = activeFile ? files.get(activeFile) : null;
  const openFiles = Array.from(files.keys());

  return (
    <div className="flex h-full bg-bg-primary">
      {/* File Explorer Sidebar */}
      <div className="w-48 border-r border-border flex-shrink-0 overflow-hidden">
        <div className="px-3 py-2 border-b border-border text-xs text-gray-500 font-semibold uppercase">
          Explorer
        </div>
        <FileExplorer
          tree={fileTree}
          activeFile={activeFile}
          currentGeneratingFile={currentGeneratingFile}
          onFileSelect={onFileSelect}
        />
      </div>

      {/* Editor + Terminal */}
      <div className="flex-1 flex flex-col min-w-0">
        <FileTabs
          openFiles={openFiles}
          activeFile={activeFile}
          onSelectFile={onFileSelect}
        />

        {/* Monaco Editor */}
        <div className="flex-1 min-h-0">
          {activeFileData ? (
            <MonacoEditor
              value={activeFileData.content}
              language={activeFileData.language}
              isGenerating={isGenerating}
            />
          ) : (
            <div className="flex items-center justify-center h-full text-gray-600 font-mono text-sm">
              <div className="text-center">
                <p className="text-lg mb-2">VoiceCode</p>
                <p className="text-xs">Speak to generate code</p>
              </div>
            </div>
          )}
        </div>

        {/* Terminal */}
        <TerminalOutput logs={terminalLogs} />
      </div>
    </div>
  );
}
