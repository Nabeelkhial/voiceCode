"use client";

import dynamic from "next/dynamic";

const Editor = dynamic(() => import("@monaco-editor/react").then((m) => m.default), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center h-full bg-bg-primary text-gray-600 font-mono text-sm">
      Loading editor...
    </div>
  ),
});

interface MonacoEditorProps {
  value: string;
  language: string;
  isGenerating: boolean;
}

export function MonacoEditor({
  value,
  language,
  isGenerating,
}: MonacoEditorProps) {
  return (
    <Editor
      height="100%"
      language={language}
      value={value}
      theme="vs-dark"
      options={{
        readOnly: isGenerating,
        minimap: { enabled: false },
        fontSize: 13,
        lineNumbers: "on",
        scrollBeyondLastLine: false,
        wordWrap: "on",
        automaticLayout: true,
        padding: { top: 8 },
        renderLineHighlight: "gutter",
        cursorBlinking: isGenerating ? "phase" : "blink",
      }}
    />
  );
}
