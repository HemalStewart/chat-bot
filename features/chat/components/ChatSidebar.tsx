import type { ComponentType, ReactNode } from "react";
import { BookOpenText, FileText, GraduationCap, Layers, Timer, X } from "lucide-react";
import type { TutorModeKey, TutorModePreset } from "@/features/tutor/types";
import { LanguageToggle, type ResponseLanguage } from "@/features/chat/components/LanguageToggle";
import type { ContextDoc } from "@/features/rag/store";

/**
 * The former left sidebar, split into the panels the Quantum shell shows in its sections column
 * (one per rail item): Agents, Knowledge, Past papers (PastPaperPanel) and Workstation settings.
 * The brand block and "New session" button moved to the shell (top bar / sections header).
 */

export type BuildFocus = {
  title: string;
  detail: string;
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

export const AgentList = ({
  tutorModes,
  selectedTutorMode,
  onTutorModeSelect,
}: {
  tutorModes: TutorModePreset[];
  selectedTutorMode: TutorModePreset | null;
  onTutorModeSelect: (mode: TutorModePreset) => void;
}) => (
  <div className="space-y-3 p-3">
    <p className="px-2 text-body-sm text-ql-subtle">
      Each agent primes the tutor chat with its own instructions. Pick one, then ask in the conversation.
    </p>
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
                ? "border-ql-text bg-ql-high text-ql-text"
                : "border-transparent text-ql-muted hover:bg-ql-mid hover:text-ql-text"
            }`}
          >
            <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${active ? "text-ql-text" : "text-ql-subtle"}`} />
            <span className="min-w-0">
              <span className="block text-body-md font-medium">{mode.title}</span>
              <span className="block truncate text-body-sm text-ql-subtle">{mode.description}</span>
            </span>
          </button>
        );
      })}
    </div>
  </div>
);

export const KnowledgeList = ({
  docs,
  onRemoveDoc,
  onClearDocs,
}: {
  docs: ContextDoc[];
  onRemoveDoc: (id: string) => void;
  onClearDocs: () => void;
}) => (
  <div className="space-y-1.5 p-3">
    <SectionLabel
      action={
        docs.length > 0 ? (
          <button
            type="button"
            onClick={onClearDocs}
            className="font-mono text-label-sm uppercase tracking-[0.12em] text-ql-subtle transition-colors hover:text-ql-text"
          >
            Clear
          </button>
        ) : undefined
      }
    >
      {`Documents · ${docs.length}`}
    </SectionLabel>
    {docs.length === 0 ? (
      <p className="px-2 text-body-sm text-ql-subtle">
        No documents yet. Attach a PDF from the composer or send a past-paper question.
      </p>
    ) : (
      <ul className="space-y-0.5">
        {docs.map((doc) => (
          <li
            key={doc.id}
            className="group flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-ql-muted transition-colors hover:bg-ql-mid"
          >
            <FileText className="h-3.5 w-3.5 shrink-0 text-ql-subtle" />
            <span className="min-w-0 flex-1 truncate text-body-sm" title={doc.title}>
              {doc.title}
            </span>
            <button
              type="button"
              onClick={() => onRemoveDoc(doc.id)}
              aria-label={`Remove ${doc.title}`}
              className="text-ql-subtle opacity-0 transition hover:text-ql-text focus-visible:opacity-100 group-hover:opacity-100"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </li>
        ))}
      </ul>
    )}
  </div>
);

export const WorkstationConfig = ({
  systemPrompt,
  onSystemPromptChange,
  temperature,
  onTemperatureChange,
  responseLanguage,
  onResponseLanguageChange,
  buildFocus,
}: {
  systemPrompt: string;
  onSystemPromptChange: (value: string) => void;
  temperature: number;
  onTemperatureChange: (value: number) => void;
  responseLanguage: ResponseLanguage;
  onResponseLanguageChange: (lang: ResponseLanguage) => void;
  buildFocus: BuildFocus;
}) => (
  <div className="space-y-5 p-4">
    <div className="space-y-1.5">
      <span className="ql-kicker block">Response language</span>
      <LanguageToggle value={responseLanguage} onChange={onResponseLanguageChange} />
    </div>
    <div className="space-y-1.5">
      <label htmlFor="ql-instructions" className="ql-kicker block">
        System Instructions
      </label>
      <textarea
        id="ql-instructions"
        className="min-h-[120px] w-full resize-y rounded-md border border-ql-line bg-ql-canvas px-3 py-2 font-mono text-body-sm text-ql-text outline-none transition-colors placeholder:text-ql-subtle focus:border-ql-muted"
        placeholder="# Direct the agent…"
        value={systemPrompt}
        onChange={(event) => onSystemPromptChange(event.target.value)}
      />
    </div>
    <div className="space-y-1.5">
      <label htmlFor="ql-creativity" className="ql-kicker flex items-center justify-between">
        Creativity
        <span className="font-mono text-label-md text-ql-text">{temperature.toFixed(1)}</span>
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
    <div className="flex items-center gap-2 border-t border-ql-line pt-3" title={buildFocus.detail}>
      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-ql-text" />
      <span className="ql-kicker truncate">{buildFocus.title}</span>
    </div>
  </div>
);
