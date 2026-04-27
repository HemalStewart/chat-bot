import { memo, useRef } from "react";
import type { FormEvent, ChangeEvent } from "react";

export type ChatComposerProps = {
  draft: string;
  onDraftChange: (value: string) => void;
  onSend: () => void;
  isLoading: boolean;
  onUploadPdf?: (file: File) => void;
  isUploading?: boolean;
};

export const ChatComposer = memo(
  ({ draft, onDraftChange, onSend, isLoading, onUploadPdf, isUploading }: ChatComposerProps) => {
    const fileInputRef = useRef<HTMLInputElement>(null);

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
      onSend();
    };

    return (
      <form className="glass-panel rounded-lg p-1 pr-2.5 shadow-sm" onSubmit={handleSubmit}>
        <input
          type="file"
          ref={fileInputRef}
          className="hidden"
          accept=".pdf"
          onChange={handleFileChange}
        />
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={triggerUpload}
            disabled={isUploading || isLoading}
            className="flex h-9 w-9 items-center justify-center rounded-md text-foreground/40 transition-colors hover:bg-white/5 hover:text-foreground/80 disabled:opacity-50"
            title="Upload PDF"
          >
            {isUploading ? (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"></path>
              </svg>
            )}
          </button>
          <div className="flex-1">
            <div className="flex items-center rounded-md border border-transparent bg-transparent px-2 py-1 transition-all duration-300 focus-within:bg-white/10 dark:focus-within:bg-white/5">
              <textarea
                className="mt-1 min-h-[32px] w-full resize-none bg-transparent text-sm text-foreground/80 placeholder:text-foreground/30 outline-none"
              placeholder="Type your message..."
              value={draft}
              onChange={(event) => onDraftChange(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  onSend();
                }
              }}
            />
          </div>
        </div>
        <button
          type="submit"
          disabled={isLoading || draft.trim().length === 0}
          className="h-8 shadow-sm flex items-center justify-center rounded-md bg-blue-500 px-4 text-white transition-all duration-300 hover:bg-blue-600 active:scale-95 disabled:cursor-not-allowed disabled:bg-blue-500/30 disabled:text-white/30"
        >
          <span className="text-[10px] font-bold uppercase tracking-wider">Send</span>
        </button>
      </div>
    </form>
  );
});

ChatComposer.displayName = "ChatComposer";
