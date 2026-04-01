"use client";

import type { FileTreeNode } from "@/types/editor";
import { useState } from "react";

interface FileExplorerProps {
  tree: FileTreeNode[];
  activeFile: string | null;
  currentGeneratingFile: string | null;
  onFileSelect: (path: string) => void;
}

export function FileExplorer({
  tree,
  activeFile,
  currentGeneratingFile,
  onFileSelect,
}: FileExplorerProps) {
  return (
    <div className="text-sm font-mono overflow-y-auto p-2">
      {tree.length === 0 ? (
        <p className="text-gray-600 text-xs px-2 py-4 text-center">
          No files yet. Speak to generate code.
        </p>
      ) : (
        tree.map((node) => (
          <TreeNode
            key={node.path}
            node={node}
            activeFile={activeFile}
            currentGeneratingFile={currentGeneratingFile}
            onFileSelect={onFileSelect}
            depth={0}
          />
        ))
      )}
    </div>
  );
}

function TreeNode({
  node,
  activeFile,
  currentGeneratingFile,
  onFileSelect,
  depth,
}: {
  node: FileTreeNode;
  activeFile: string | null;
  currentGeneratingFile: string | null;
  onFileSelect: (path: string) => void;
  depth: number;
}) {
  const [expanded, setExpanded] = useState(true);
  const isActive = node.path === activeFile;
  const isGenerating = node.path === currentGeneratingFile;

  if (node.type === "directory") {
    return (
      <div>
        <button
          onClick={() => setExpanded(!expanded)}
          className="flex items-center gap-1 w-full px-2 py-0.5 hover:bg-bg-tertiary rounded text-gray-400 text-left"
          style={{ paddingLeft: `${depth * 12 + 8}px` }}
        >
          <span className="text-xs">{expanded ? "v" : ">"}</span>
          <span>{node.name}</span>
        </button>
        {expanded &&
          node.children?.map((child) => (
            <TreeNode
              key={child.path}
              node={child}
              activeFile={activeFile}
              currentGeneratingFile={currentGeneratingFile}
              onFileSelect={onFileSelect}
              depth={depth + 1}
            />
          ))}
      </div>
    );
  }

  return (
    <button
      onClick={() => onFileSelect(node.path)}
      className={`flex items-center gap-1.5 w-full px-2 py-0.5 rounded text-left ${
        isActive
          ? "bg-bg-tertiary text-white"
          : "text-gray-400 hover:bg-bg-tertiary hover:text-gray-200"
      }`}
      style={{ paddingLeft: `${depth * 12 + 8}px` }}
    >
      {isGenerating && (
        <span className="w-1.5 h-1.5 bg-accent-green rounded-full animate-pulse" />
      )}
      <span>{node.name}</span>
    </button>
  );
}
