"use client";

import { useState, useRef, useCallback, type ReactNode } from "react";

interface SplitPaneProps {
  left: ReactNode;
  right: ReactNode;
  defaultSplit?: number; // percentage for left pane
  minLeft?: number;
  maxLeft?: number;
}

export function SplitPane({
  left,
  right,
  defaultSplit = 35,
  minLeft = 20,
  maxLeft = 50,
}: SplitPaneProps) {
  const [split, setSplit] = useState(defaultSplit);
  const containerRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  const handleMouseDown = useCallback(() => {
    dragging.current = true;
    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";

    const handleMouseMove = (e: MouseEvent) => {
      if (!dragging.current || !containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const pct = ((e.clientX - rect.left) / rect.width) * 100;
      setSplit(Math.min(maxLeft, Math.max(minLeft, pct)));
    };

    const handleMouseUp = () => {
      dragging.current = false;
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };

    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
  }, [minLeft, maxLeft]);

  return (
    <div ref={containerRef} className="flex flex-1 min-h-0 overflow-hidden">
      <div style={{ width: `${split}%` }} className="flex-shrink-0 min-w-0">
        {left}
      </div>
      <div
        onMouseDown={handleMouseDown}
        className="w-1 bg-border hover:bg-accent-blue cursor-col-resize flex-shrink-0 transition-colors"
      />
      <div style={{ width: `${100 - split}%` }} className="min-w-0">
        {right}
      </div>
    </div>
  );
}
