"use client";

import { useState, useCallback } from "react";
import type { VirtualFile, FileTreeNode } from "@/types/editor";
import { detectLanguage } from "@/types/editor";

export function useVirtualFileSystem() {
  const [files, setFiles] = useState<Map<string, VirtualFile>>(new Map());
  const [activeFile, setActiveFile] = useState<string | null>(null);

  const addFile = useCallback((path: string, content: string) => {
    setFiles((prev) => {
      const next = new Map(prev);
      next.set(path, {
        path,
        content,
        language: detectLanguage(path),
        lastModified: Date.now(),
      });
      return next;
    });
  }, []);

  const updateFile = useCallback((path: string, content: string) => {
    setFiles((prev) => {
      const next = new Map(prev);
      const existing = next.get(path);
      next.set(path, {
        path,
        content,
        language: existing?.language ?? detectLanguage(path),
        lastModified: Date.now(),
      });
      return next;
    });
  }, []);

  const appendToFile = useCallback((path: string, content: string) => {
    setFiles((prev) => {
      const next = new Map(prev);
      const existing = next.get(path);
      const currentContent = existing?.content ?? "";
      next.set(path, {
        path,
        content: currentContent + content,
        language: existing?.language ?? detectLanguage(path),
        lastModified: Date.now(),
      });
      return next;
    });
  }, []);

  const deleteFile = useCallback((path: string) => {
    setFiles((prev) => {
      const next = new Map(prev);
      next.delete(path);
      return next;
    });
    setActiveFile((prev) => (prev === path ? null : prev));
  }, []);

  const getFileTree = useCallback((): FileTreeNode[] => {
    const root: FileTreeNode[] = [];

    for (const path of files.keys()) {
      const parts = path.split("/");
      let current = root;

      for (let i = 0; i < parts.length; i++) {
        const name = parts[i]!;
        const currentPath = parts.slice(0, i + 1).join("/");
        const isFile = i === parts.length - 1;

        let node = current.find((n) => n.name === name);

        if (!node) {
          node = {
            name,
            path: currentPath,
            type: isFile ? "file" : "directory",
            children: isFile ? undefined : [],
          };
          current.push(node);
        }

        if (!isFile && node.children) {
          current = node.children;
        }
      }
    }

    return root;
  }, [files]);

  const toRecord = useCallback((): Record<string, string> => {
    const result: Record<string, string> = {};
    for (const [path, file] of files) {
      result[path] = file.content;
    }
    return result;
  }, [files]);

  return {
    files,
    activeFile,
    setActiveFile,
    addFile,
    updateFile,
    appendToFile,
    deleteFile,
    getFileTree,
    toRecord,
  };
}
