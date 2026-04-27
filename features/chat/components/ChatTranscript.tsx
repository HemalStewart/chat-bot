import { memo, useEffect, useRef } from "react";
import type { LocalMessage } from "@/features/chat/types";
import { CitationList } from "@/features/chat/components/CitationList";
import { MarkdownMessage } from "@/features/chat/components/MarkdownMessage";

export type ChatTranscriptProps = {
  messages: LocalMessage[];
  isLoading: boolean;
  error: string | null;
  providerHint: string;
  latencyMs: number | null;
};

type ChatMessageBubbleProps = {
  message: LocalMessage;
  isStreaming: boolean;
};

const ChatMessageBubble = memo(
  ({ message, isStreaming }: ChatMessageBubbleProps) => {
    const isUser = message.role === "user";
    const showMarkdown = message.role === "assistant" && !isStreaming;

    return (
      <div className={`flex ${isUser ? "justify-end" : "justify-start"} spring-enter`}>
        <div
          className={`relative max-w-[90%] rounded-lg px-4 py-2 transition-all duration-500 hover:scale-[1.002] ${
            isUser
              ? "bg-gradient-to-br from-blue-500 to-blue-600 text-white shadow-sm shadow-blue-500/10"
              : "glass-panel text-foreground/80"
          }`}
        >
          {showMarkdown ? (
            <MarkdownMessage content={message.content} />
          ) : (
            <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
          )}
          {message.sources && message.sources.length > 0 && !isStreaming && (
            <div className="mt-4 border-t border-current/10 pt-3">
              <CitationList sources={message.sources} />
            </div>
          )}
        </div>
      </div>
    );
  },
  (prev, next) => prev.message === next.message && prev.isStreaming === next.isStreaming
);

ChatMessageBubble.displayName = "ChatMessageBubble";

export const ChatTranscript = ({
  messages,
  isLoading,
  error,
  providerHint,
  latencyMs,
}: ChatTranscriptProps) => {
  const hasMessages = messages.length > 0;
  const lastMessageId = messages[messages.length - 1]?.id;
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const node = scrollRef.current;
    if (!node) return;
    node.scrollTo({
      top: node.scrollHeight,
      behavior: isLoading ? "auto" : "smooth",
    });
  }, [messages, isLoading]);

  return (
    <div className="glass-panel flex flex-1 flex-col gap-3 overflow-hidden p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span
            className={`inline-flex items-center gap-2 rounded-md border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider transition-smooth ${
              isLoading
                ? "border-blue-200/60 bg-blue-500/10 text-blue-600"
                : "border-emerald-200/60 bg-emerald-500/10 text-emerald-600"
            }`}
          >
            <span className={`h-1.5 w-1.5 rounded-full bg-current ${isLoading ? "animate-pulse" : ""}`} />
            {isLoading ? "Thinking" : "Ready"}
          </span>

          <span className="glass-card-subtle px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-foreground/40">
            {providerHint}
          </span>

          {latencyMs !== null && (
            <span className="text-[10px] font-medium text-foreground/30">
              {latencyMs}ms
            </span>
          )}
        </div>

        <span className="text-[10px] font-bold text-foreground/40 uppercase tracking-widest">
          {messages.length} turns
        </span>
      </div>
      <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto pr-2">
        {!hasMessages && (
          <div className="flex h-full flex-col items-center justify-center space-y-8 px-4 text-center">
            <div className="grid w-full max-w-2xl grid-cols-1 gap-4 md:grid-cols-2">
              <div className="glass-card-subtle flex flex-col items-start p-5 text-left transition-all hover:scale-[1.02]">
                <div className="mb-3 rounded-lg bg-blue-500/10 p-2 text-blue-600">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"></path><polyline points="14 2 14 8 20 8"></polyline></svg>
                </div>
                <h3 className="font-semibold text-foreground">Explain Papers</h3>
                <p className="mt-1 text-xs text-foreground/70">Select a year and question number from the left to get instant step-by-step solutions.</p>
              </div>

              <div className="glass-card-subtle flex flex-col items-start p-5 text-left transition-all hover:scale-[1.02]">
                <div className="mb-3 rounded-lg bg-purple-500/10 p-2 text-purple-600">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
                </div>
                <h3 className="font-semibold text-foreground">Lesson Planner</h3>
                <p className="mt-1 text-xs text-foreground/70">Ask for a structured lesson plan on any topic like Quantum Physics or Mechanics.</p>
              </div>

              <div className="glass-card-subtle flex flex-col items-start p-5 text-left transition-all hover:scale-[1.02]">
                <div className="mb-3 rounded-lg bg-emerald-500/10 p-2 text-emerald-600">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>
                </div>
                <h3 className="font-semibold text-foreground">PDF Knowledge</h3>
                <p className="mt-1 text-xs text-foreground/70">Upload your own notes or textbooks to use them as primary references for the AI.</p>
              </div>

              <div className="glass-card-subtle flex flex-col items-start p-5 text-left transition-all hover:scale-[1.02]">
                <div className="mb-3 rounded-lg bg-orange-500/10 p-2 text-orange-600">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
                </div>
                <h3 className="font-semibold text-foreground">Offline Ready</h3>
                <p className="mt-1 text-xs text-foreground/70">Search metadata and access key concepts even with limited connectivity.</p>
              </div>
            </div>

            <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-foreground/40 animate-pulse">
              Send a message below to start
            </p>
          </div>
        )}
        {messages.map((message) => {
          const isStreaming =
            isLoading && message.role === "assistant" && message.id === lastMessageId;
          return (
            <ChatMessageBubble
              key={message.id}
              message={message}
              isStreaming={isStreaming}
            />
          );
        })}
        {isLoading && (
          <div className="flex justify-start">
            <div className="glass-card-subtle px-4 py-2 text-xs text-foreground/60">
              Generating response...
            </div>
          </div>
        )}
      </div>
      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}
    </div>
  );
};
