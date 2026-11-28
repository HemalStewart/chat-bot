import { FileText } from "lucide-react";
import type { RagSource } from "@/features/rag/types";

export const CitationList = ({ sources }: { sources: RagSource[] }) => {
  if (!sources.length) return null;

  return (
    <div className="space-y-2">
      <p className="ql-kicker">Grounded with · {sources.length}</p>
      <div className="grid gap-1.5 grid-cols-1 @md:grid-cols-2">
        {sources.map((source, index) => (
          <div
            key={`${source.id}-${index}`}
            className="flex gap-2.5 rounded border border-zinc-800 bg-ql-base px-2.5 py-2"
          >
            <FileText className="mt-0.5 h-3.5 w-3.5 shrink-0 text-zinc-500" />
            <div className="min-w-0">
              <p className="truncate text-body-sm font-medium text-white" title={source.title}>
                {source.title}
              </p>
              <p className="mt-0.5 line-clamp-2 text-body-sm text-ql-subtle">{source.snippet}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
