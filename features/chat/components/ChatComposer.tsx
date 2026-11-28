import { memo, useCallback, useEffect, useRef } from "react";
import type { FormEvent, ChangeEvent } from "react";
import { ArrowUp, BookMarked, Crosshair, Library, Plus } from "lucide-react";

export type ChatComposerProps = {
  draft: string;
  onDraftChange: (value: string) => void;
  onSend: () => void;
  isLoading: boolean;
  onUploadPdf?: (file: File) => void;
  isUploading?: boolean;

  /** Knowledge grounding (RAG) controls; chips are hidden when not provided. */
  useRag?: boolean;
  onUseRagChange?: (value: boolean) => void;
  ragScope?: "focused" | "all";
  onRagScopeChange?: (value: "focused" | "all") => void;
  docCount?: number;
  placeholder?: string;
};

const chipBase =
  "flex h-8 shrink-0 items-center gap-1.5 rounded-full border px-3 font-mono text-label-md uppercase tracking-[0.08em] transition-colors disabled:opacity-40";

export const ChatComposer = memo(
  ({
    draft,
    onDraftChange,
    onSend,
    isLoading,
    onUploadPdf,
    isUploading,
    useRag,
    onUseRagChange,
    ragScope,
    onRagScopeChange,
    docCount = 0,
    placeholder = "Ask about A/L Physics, a past paper, or your notes…",
  }: ChatComposerProps) => {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const canSend = !isLoading && draft.trim().length > 0;

    // Grow with content up to ~6 lines; re-measure when the available width changes.
    const fitHeight = useCallback(() => {
      const node = textareaRef.current;
      if (!node) return;
      if (!node.value) {
        node.style.height = "";
        return;
      }
      node.style.height = "auto";
      node.style.height = `${Math.min(node.scrollHeight, 160)}px`;
    }, []);

    useEffect(() => {
      fitHeight();
    }, [draft, fitHeight]);

    useEffect(() => {
      const node = textareaRef.current;
      if (!node || typeof ResizeObserver === "undefined") return;
      let width = node.clientWidth;
      const observer = new ResizeObserver(() => {
        if (node.clientWidth !== width) {
          width = node.clientWidth;
          fitHeight();
        }
      });
      observer.observe(node);
      return () => observer.disconnect();
    }, [fitHeight]);

    const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (file && onUploadPdf) {
        onUploadPdf(file);
      }
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    };

    const triggerUpload = () => {
      fileInputRef.current?.click();
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      if (canSend) onSend();
    };

    const showRagChips = typeof useRag === "boolean" && !!onUseRagChange;

    return (
      <div className="shrink-0 border-t border-zinc-800 bg-ql-base px-3 pb-3 pt-3 @md:px-6">
        <form className="mx-auto w-full max-w-4xl" onSubmit={handleSubmit}>
          <input
            type="file"
            ref={fileInputRef}
            className="hidden"
            accept=".pdf"
            onChange={handleFileChange}
          />
          <div className="flex items-end gap-2 rounded-3xl border border-zinc-800 bg-ql-low p-1.5 transition-colors focus-within:border-zinc-500">
            <button
              type="button"
              onClick={triggerUpload}
              disabled={isUploading || isLoading}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-zinc-400 transition-colors hover:bg-ql-highest hover:text-white disabled:opacity-40"
              title="Attach PDF (OCR enabled)"
              aria-label="Attach PDF"
            >
              {isUploading ? (
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
              ) : (
                <Plus className="h-5 w-5" />
              )}
            </button>

            {showRagChips && (
              <div className="hidden items-center gap-1.5 self-center @xl:flex">
                <button
                  type="button"
                  onClick={() => onUseRagChange?.(!useRag)}
                  aria-pressed={useRag}
                  title={useRag ? "Answers are grounded in your knowledge docs" : "Grounding is off"}
                  className={`${chipBase} ${
                    useRag
                      ? "border-zinc-600 bg-ql-highest text-white"
                      : "border-zinc-800 text-zinc-500 hover:text-white"
                  }`}
                >
                  <Library className="h-3.5 w-3.5" />
                  Knowledge {useRag ? docCount : "off"}
                </button>
                {onRagScopeChange && (
                  <button
                    type="button"
                    disabled={!useRag}
                    onClick={() => onRagScopeChange(ragScope === "focused" ? "all" : "focused")}
                    title={
                      ragScope === "focused"
                        ? "Answering from the focused document (the one you attached or sent last)"
                        : "Searching across all knowledge documents"
                    }
                    className={`${chipBase} border-zinc-800 text-ql-muted hover:text-white`}
                  >
                    {ragScope === "focused" ? (
                      <Crosshair className="h-3.5 w-3.5" />
                    ) : (
                      <BookMarked className="h-3.5 w-3.5" />
                    )}
                    {ragScope === "focused" ? "Focused" : "All docs"}
                  </button>
                )}
              </div>
            )}

            <textarea
              ref={textareaRef}
              rows={1}
              aria-label="Message"
              className="max-h-40 min-h-9 flex-1 resize-none self-center bg-transparent px-2 py-2 text-body-lg text-white outline-none placeholder:text-zinc-500 focus-visible:outline-none"
              placeholder={placeholder}
              value={draft}
              onChange={(event) => onDraftChange(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                  event.preventDefault();
                  if (canSend) onSend();
                }
              }}
            />

            <button
              type="submit"
              disabled={!canSend}
              aria-label="Send message"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-black transition-colors hover:bg-zinc-200 disabled:cursor-not-allowed disabled:bg-ql-highest disabled:text-zinc-500"
            >
              {isLoading ? (
                <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
              ) : (
                <ArrowUp className="h-4 w-4" />
              )}
            </button>
          </div>
          <div className="mt-2 hidden items-center justify-center gap-3 font-mono text-label-sm uppercase tracking-[0.12em] text-zinc-600 @md:flex">
            <span>PDF · OCR enabled</span>
            <span aria-hidden>•</span>
            <span>
              {docCount} {docCount === 1 ? "doc" : "docs"} in knowledge
            </span>
            <span aria-hidden>•</span>
            <span>Return to send · Shift + Return for new line</span>
          </div>
        </form>
      </div>
    );
  }
);

ChatComposer.displayName = "ChatComposer";
