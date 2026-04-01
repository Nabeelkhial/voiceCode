"use client";

interface FileTabsProps {
  openFiles: string[];
  activeFile: string | null;
  onSelectFile: (path: string) => void;
}

export function FileTabs({
  openFiles,
  activeFile,
  onSelectFile,
}: FileTabsProps) {
  if (openFiles.length === 0) return null;

  return (
    <div className="flex border-b border-border overflow-x-auto">
      {openFiles.map((path) => {
        const name = path.split("/").pop() ?? path;
        const isActive = path === activeFile;

        return (
          <button
            key={path}
            onClick={() => onSelectFile(path)}
            className={`px-3 py-1.5 text-xs font-mono border-r border-border whitespace-nowrap ${
              isActive
                ? "bg-bg-primary text-white border-b-2 border-b-accent-blue"
                : "bg-bg-secondary text-gray-500 hover:text-gray-300"
            }`}
          >
            {name}
          </button>
        );
      })}
    </div>
  );
}
