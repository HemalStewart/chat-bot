import type { ComponentType, ReactNode } from "react";
import {
  BookOpenText,
  ChevronDown,
  FileText,
  GraduationCap,
  Layers,
  Plus,
  SlidersHorizontal,
  Timer,
  X,
} from "lucide-react";
import type { TutorModeKey, TutorModePreset } from "@/features/tutor/types";
import type { ResponseLanguage } from "@/features/chat/components/LanguageToggle";
import { PastPaperPanel } from "@/features/papers/components/PastPaperPanel";
import type { ContextDoc } from "@/features/rag/store";
import { QuantumMark } from "@/features/ai-browser/components/QuantumMark";

export type BuildFocus = {
  title: string;
  detail: string;
};

export type ChatSidebarProps = {
  systemPrompt: string;
  onSystemPromptChange: (value: string) => void;
  temperature: number;
  onTemperatureChange: (value: number) => void;
  onClearSession: () => void;
  tutorModes: TutorModePreset[];
  selectedTutorMode: TutorModePreset | null;
  onTutorModeSelect: (mode: TutorModePreset) => void;
  buildFocus: BuildFocus;
  roadmapHighlights: string[];

  // Simplified Props
  responseLanguage: ResponseLanguage;
  onResponseLanguageChange: (lang: ResponseLanguage) => void;
  docs: ContextDoc[];
  onRemoveDoc: (id: string) => void;
  onClearDocs: () => void;
  onPastPaperSelect: (prompt: string, context?: { title: string; content: string }) => void;

  /** Mobile drawer: shows a close button when provided. */
  onClose?: () => void;
};

const agentIcons: Record<TutorModeKey, ComponentType<{ className?: string }>> = {
  teacher: GraduationCap,
  student: BookOpenText,
  exam: Timer,
  revision: Layers,
};

const SectionLabel = ({ children, action }: { children: string; action?: ReactNode }) => (
  <div className="flex items-center justify-between px-2">
    <h3 className="ql-kicker">{children}</h3>
    {action}
  </div>
);

export const ChatSidebar = ({
  systemPrompt,
  onSystemPromptChange,
  temperature,
  onTemperatureChange,
  onClearSession,
  tutorModes,
  selectedTutorMode,
  onTutorModeSelect,
  buildFocus,
  docs,
  onRemoveDoc,
  onClearDocs,
  onPastPaperSelect,
  onClose,
}: ChatSidebarProps) => {
  return (
    <aside className="flex h-full w-full flex-col border-r border-zinc-800 bg-ql-base">
      {/* Brand */}
      <div className="flex h-14 shrink-0 items-center justify-between gap-3 px-4">
        <div className="flex min-w-0 items-center gap-3">
          <QuantumMark className="h-7 w-7 shrink-0" />
          <div className="min-w-0 leading-none">
            <p className="truncate font-mono text-label-lg font-medium uppercase tracking-[0.08em] text-white">
              Quantum Intelligence
            </p>
            <p className="ql-kicker mt-1 truncate">A/L Physics Workstation</p>
          </div>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="flex h-8 w-8 items-center justify-center rounded text-zinc-400 transition-colors hover:bg-ql-mid hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="px-3 pb-3">
        <button
          type="button"
          onClick={onClearSession}
          className="flex h-10 w-full items-center gap-3 rounded-md border border-zinc-800 bg-ql-low px-3 font-mono text-label-md uppercase tracking-[0.1em] text-ql-text transition-colors hover:border-zinc-600 hover:bg-ql-mid hover:text-white"
        >
          <Plus className="h-4 w-4" />
          New Session
        </button>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-3 pb-4">
        {/* Agents (tutor modes) */}
        <section className="space-y-1.5">
          <SectionLabel>Agents</SectionLabel>
          <div className="space-y-0.5">
            {tutorModes.map((mode) => {
              const Icon = agentIcons[mode.key] ?? GraduationCap;
              const active = selectedTutorMode?.key === mode.key;
              return (
                <button
                  key={mode.key}
                  type="button"
                  onClick={() => onTutorModeSelect(mode)}
                  aria-pressed={active}
                  className={`flex w-full items-start gap-3 rounded-md border-l-2 px-2.5 py-2 text-left transition-colors ${
                    active
                      ? "border-white bg-ql-mid text-white"
                      : "border-transparent text-ql-muted hover:bg-ql-low hover:text-white"
                  }`}
                >
                  <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${active ? "text-white" : "text-zinc-500"}`} />
                  <span className="min-w-0">
                    <span className="block text-body-md font-medium">{mode.title}</span>
                    <span className="block truncate text-body-sm text-ql-subtle">{mode.description}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Knowledge (context docs) */}
        <section className="space-y-1.5">
          <SectionLabel
            action={
              docs.length > 0 ? (
                <button
                  type="button"
                  onClick={onClearDocs}
                  className="font-mono text-label-sm uppercase tracking-[0.12em] text-zinc-500 transition-colors hover:text-white"
                >
                  Clear
                </button>
              ) : undefined
            }
          >
            {`Knowledge · ${docs.length}`}
          </SectionLabel>
          {docs.length === 0 ? (
            <p className="px-2 text-body-sm text-zinc-500">
              No documents yet. Attach a PDF from the composer or send a past-paper question.
            </p>
          ) : (
            <ul className="space-y-0.5">
              {docs.map((doc) => (
                <li
                  key={doc.id}
                  className="group flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-ql-muted transition-colors hover:bg-ql-low"
                >
                  <FileText className="h-3.5 w-3.5 shrink-0 text-zinc-500" />
                  <span className="min-w-0 flex-1 truncate text-body-sm" title={doc.title}>
                    {doc.title}
                  </span>
                  <button
                    type="button"
                    onClick={() => onRemoveDoc(doc.id)}
                    aria-label={`Remove ${doc.title}`}
                    className="text-zinc-600 opacity-0 transition hover:text-white focus-visible:opacity-100 group-hover:opacity-100"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Past papers */}
        <section className="space-y-1.5">
          <SectionLabel>Past Papers</SectionLabel>
          <PastPaperPanel onSendToChat={onPastPaperSelect} />
        </section>
      </div>

      {/* Workstation config + status */}
      <div className="shrink-0 border-t border-zinc-800 bg-ql-low">
        <details className="group">
          <summary className="flex cursor-pointer list-none items-center gap-3 px-4 py-3 text-body-md text-ql-muted transition-colors hover:text-white [&::-webkit-details-marker]:hidden">
            <SlidersHorizontal className="h-4 w-4" />
            <span className="flex-1">Workstation Config</span>
            <ChevronDown className="h-3.5 w-3.5 text-zinc-500 transition-transform group-open:rotate-180" />
          </summary>
          <div className="space-y-4 px-4 pb-4">
            <div className="space-y-1.5">
              <label htmlFor="ql-instructions" className="ql-kicker block">
                System Instructions
              </label>
              <textarea
                id="ql-instructions"
                className="min-h-[96px] w-full resize-y rounded-md border border-zinc-800 bg-ql-canvas px-3 py-2 font-mono text-body-sm text-ql-text outline-none transition-colors placeholder:text-zinc-600 focus:border-white"
                placeholder="# Direct the agent…"
                value={systemPrompt}
                onChange={(event) => onSystemPromptChange(event.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="ql-creativity" className="ql-kicker flex items-center justify-between">
                Creativity
                <span className="font-mono text-label-md text-white">{temperature.toFixed(1)}</span>
              </label>
              <input
                id="ql-creativity"
                className="w-full"
                type="range"
                min={0}
                max={1.2}
                step={0.1}
                value={temperature}
                onChange={(event) => onTemperatureChange(Number(event.target.value))}
              />
            </div>
          </div>
        </details>
        <div className="flex items-center gap-2 border-t border-zinc-800 px-4 py-2.5" title={buildFocus.detail}>
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-white" />
          <span className="ql-kicker truncate">{buildFocus.title}</span>
        </div>
      </div>
    </aside>
  );
};
