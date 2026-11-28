import { memo, useEffect, useRef } from "react";
import type { ComponentType } from "react";
import { AlertCircle, CalendarRange, FileStack, FileText, WifiOff } from "lucide-react";
import type { LocalMessage } from "@/features/chat/types";
import { CitationList } from "@/features/chat/components/CitationList";
import { MarkdownMessage } from "@/features/chat/components/MarkdownMessage";
import { QuantumMark } from "@/features/ai-browser/components/QuantumMark";

export type ChatTranscriptProps = {
  messages: LocalMessage[];
  isLoading: boolean;
  error: string | null;
  providerHint: string;
  latencyMs: number | null;
  /** Name shown above assistant replies (the active agent). */
  agentLabel?: string;
};

type ChatMessageBubbleProps = {
  message: LocalMessage;
  isStreaming: boolean;
  agentLabel: string;
};

const ChatMessageBubble = memo(
  ({ message, isStreaming, agentLabel }: ChatMessageBubbleProps) => {
    const isUser = message.role === "user";
    const showMarkdown = message.role === "assistant" && !isStreaming;

    if (isUser) {
      return (
        <div className="spring-enter flex flex-col items-end gap-1.5">
          <span className="ql-kicker">You</span>
          <div className="max-w-[min(85%,42rem)] rounded-lg bg-ql-high px-4 py-3 text-body-lg text-ql-text">
            <p className="whitespace-pre-wrap leading-7">{message.content}</p>
          </div>
        </div>
      );
    }

    return (
      <div className="spring-enter flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <QuantumMark className="h-4 w-4" />
          <span className="font-mono text-label-md text-ql-muted">{agentLabel}</span>
          {isStreaming && <span className="ql-kicker">· Synthesizing</span>}
        </div>
        <div className="rounded-lg border border-zinc-800 bg-ql-low px-4 py-4 @md:px-6 @md:py-5">
          {showMarkdown ? (
            <MarkdownMessage content={message.content} />
          ) : (
            <p className="stream-caret whitespace-pre-wrap text-body-lg leading-7 text-ql-text">
              {message.content}
            </p>
          )}
          {message.sources && message.sources.length > 0 && !isStreaming && (
            <div className="mt-5 border-t border-zinc-800 pt-4">
              <CitationList sources={message.sources} />
            </div>
          )}
        </div>
      </div>
    );
  },
  (prev, next) =>
    prev.message === next.message &&
    prev.isStreaming === next.isStreaming &&
    prev.agentLabel === next.agentLabel
);

ChatMessageBubble.displayName = "ChatMessageBubble";

const capabilities: Array<{
  icon: ComponentType<{ className?: string }>;
  tag: string;
  title: string;
  body: string;
}> = [
  {
    icon: FileText,
    tag: "Papers",
    title: "Explain Papers",
    body: "Pick a year and question from Past Papers to get step-by-step solutions with marks allocation.",
  },
  {
    icon: CalendarRange,
    tag: "Teacher",
    title: "Lesson Planner",
    body: "Ask for a structured lesson plan on any topic, from Mechanics to Quantum Physics.",
  },
  {
    icon: FileStack,
    tag: "Knowledge",
    title: "PDF Knowledge",
    body: "Attach your notes or textbooks and the agent will ground its answers in them.",
  },
  {
    icon: WifiOff,
    tag: "Offline",
    title: "Offline Ready",
    body: "Search metadata and key concepts even with limited connectivity.",
  },
];

export const ChatTranscript = ({
  messages,
  isLoading,
  error,
  providerHint,
  latencyMs,
  agentLabel = "Quantum Intelligence",
}: ChatTranscriptProps) => {
  const hasMessages = messages.length > 0;
  const lastMessage = messages[messages.length - 1];
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const node = scrollRef.current;
    if (!node) return;
    if (messages.length === 0) {
      node.scrollTo({ top: 0 });
      return;
    }
    node.scrollTo({
      top: node.scrollHeight,
      behavior: isLoading ? "auto" : "smooth",
    });
  }, [messages, isLoading]);

  // The hook appends an empty assistant message while waiting for the first token.
  const waitingForFirstToken =
    isLoading && (!lastMessage || lastMessage.role !== "assistant" || lastMessage.content.length === 0);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {/* Status ribbon */}
      <div className="flex h-9 shrink-0 items-center justify-between gap-3 border-b border-zinc-800 bg-ql-low px-4 @md:px-6">
        <div className="flex min-w-0 items-center gap-4">
          <span className="flex items-center gap-2 font-mono text-label-md uppercase tracking-[0.1em] text-white">
            <span className={`h-1.5 w-1.5 rounded-full bg-white ${isLoading ? "animate-pulse" : ""}`} />
            {isLoading ? "Thinking" : "Ready"}
          </span>
          {providerHint && (
            <span className="truncate font-mono text-label-md uppercase tracking-[0.1em] text-ql-subtle">
              Route · {providerHint}
            </span>
          )}
        </div>
        {latencyMs !== null && (
          <span className="shrink-0 font-mono text-label-md uppercase tracking-[0.1em] text-ql-subtle">
            Latency · <span className="text-ql-text">{latencyMs} ms</span>
          </span>
        )}
      </div>

      <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto flex w-full max-w-4xl flex-col gap-8 px-4 py-8 @md:px-6">
          {!hasMessages && (
            <div className="flex flex-col gap-8 py-6">
              <div>
                <p className="ql-kicker">Workspace · Ready</p>
                <h2 className="mt-2 text-headline-lg text-white">What are we studying today?</h2>
                <p className="mt-2 max-w-xl text-body-lg text-ql-subtle">
                  Choose an agent on the left, pull a past-paper question, or attach a PDF, then ask
                  anything about A/L Physics.
                </p>
              </div>
              <div className="grid gap-px overflow-hidden rounded-lg border border-zinc-800 bg-zinc-800 grid-cols-1 @md:grid-cols-2">
                {capabilities.map(({ icon: Icon, tag, title, body }) => (
                  <div key={title} className="flex gap-4 bg-ql-base p-5">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded border border-zinc-800 bg-ql-mid">
                      <Icon className="h-4 w-4 text-white" />
                    </span>
                    <div>
                      <p className="ql-kicker">{tag}</p>
                      <h3 className="mt-0.5 text-body-lg font-medium text-white">{title}</h3>
                      <p className="mt-1 text-body-md text-ql-subtle">{body}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {messages.map((message) => {
            const isStreaming =
              isLoading && message.role === "assistant" && message.id === lastMessage?.id;
            if (isStreaming && message.content.length === 0) return null;
            return (
              <ChatMessageBubble
                key={message.id}
                message={message}
                isStreaming={isStreaming}
                agentLabel={agentLabel}
              />
            );
          })}

          {waitingForFirstToken && (
            <div className="flex items-center gap-3 font-mono text-label-md uppercase tracking-[0.1em] text-ql-subtle">
              <span className="flex gap-1">
                <span className="h-1 w-1 animate-pulse rounded-full bg-white" />
                <span className="h-1 w-1 animate-pulse rounded-full bg-white [animation-delay:150ms]" />
                <span className="h-1 w-1 animate-pulse rounded-full bg-white [animation-delay:300ms]" />
              </span>
              Synthesizing response…
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-lg border border-white/80 bg-ql-low px-4 py-3 text-body-md text-white"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
