import { useState } from "react";
import type { ContextDoc } from "@/features/rag/store";

export type ContextPanelProps = {
  docs: ContextDoc[];
  onAdd: (title: string, content: string) => void;
  onRemove: (id: string) => void;
  onClear: () => void;
};

export const ContextPanel = ({
  docs,
  onAdd,
  onRemove,
  onClear,
}: ContextPanelProps) => {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  return (
    <div className="glass-panel flex flex-col gap-4 rounded-3xl p-5">
      <div className="space-y-1">
        <h3 className="text-sm font-semibold text-foreground">Context Library</h3>
        <p className="text-xs text-foreground/60">
          Paste notes, page extracts, or PDF chunks to ground the AI.
        </p>
      </div>

      <input
        className="w-full glass-input px-3 py-2 text-xs text-foreground/80 outline-none"
        placeholder="Source title (e.g. Physics Lesson 01)"
        value={title}
        onChange={(event) => setTitle(event.target.value)}
      />
      <textarea
        className="min-h-[100px] w-full glass-input px-3 py-2 text-xs text-foreground/80 outline-none"
        placeholder="Paste lesson text or context here..."
        value={content}
        onChange={(event) => setContent(event.target.value)}
      />
      <button
        type="button"
        onClick={() => {
          onAdd(title, content);
          setTitle("");
          setContent("");
        }}
        disabled={!title.trim() || !content.trim()}
        className="w-full rounded-lg bg-blue-500 py-3 text-sm font-semibold text-white transition-spring hover:bg-blue-600 disabled:opacity-50"
      >
        Add to Knowledge Buffer
      </button>

      <div className="flex items-center justify-between text-xs text-foreground/60">
        <span>{docs.length} sources</span>
        <button type="button" className="text-foreground/50 hover:text-foreground" onClick={onClear}>
          Clear all
        </button>
      </div>

      <div className="mt-4 space-y-2">
        {docs.map((doc) => (
          <div
            key={doc.id}
            className="glass-card-subtle px-3 py-2 text-xs text-foreground/70"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-foreground">{doc.title}</p>
              <button
                type="button"
                className="text-foreground/50 hover:text-foreground"
                onClick={() => onRemove(doc.id)}
              >
                Remove
              </button>
            </div>
            <p className="mt-1 line-clamp-3 text-xs text-foreground/60">{doc.content}</p>
          </div>
        ))}
      </div>
    </div>
  );
};
