import type { TutorModePreset } from "@/features/tutor/types";
import { LanguageToggle, type ResponseLanguage } from "@/features/chat/components/LanguageToggle";
import { ContextScopeToggle } from "@/features/rag/components/ContextScopeToggle";
import { ContextToggle } from "@/features/rag/components/ContextToggle";
import { UploadPdfPanel } from "@/features/rag/components/UploadPdfPanel";
import { PastPaperPanel } from "@/features/papers/components/PastPaperPanel";
import type { ContextDoc } from "@/features/rag/store";

import { ThemeToggle } from "@/components/ui/ThemeToggle";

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
};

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
  roadmapHighlights,
  responseLanguage,
  onResponseLanguageChange,
  docs,
  onRemoveDoc,
  onClearDocs,
  onPastPaperSelect,
}: ChatSidebarProps) => {
  return (
    <aside className="glass-panel flex h-full w-[320px] flex-col gap-4 overflow-y-auto p-4">
      {/* Global Config Section */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="text-base font-semibold text-foreground">Controls</h2>
            <ThemeToggle />
          </div>
          <button
            type="button"
            className="text-[10px] font-semibold text-blue-500 hover:text-blue-600 transition-smooth"
            onClick={onClearSession}
          >
            Reset
          </button>
        </div>

      </section>

      {/* RAG & Papers Section */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold text-foreground">Documents</h3>
          {docs.length > 0 && (
            <button
              onClick={onClearDocs}
              className="text-[10px] text-foreground/30 transition hover:text-rose-500"
            >
              Clear
            </button>
          )}
        </div>
        
        <div className="space-y-3">
          {docs.length > 0 && (
            <div className="space-y-1.5">
              {docs.map((doc) => (
                <div key={doc.id} className="group flex items-center justify-between glass-card-subtle px-2.5 py-1.5">
                  <span className="truncate text-[11px] text-foreground/70">{doc.title}</span>
                  <button
                    onClick={() => onRemoveDoc(doc.id)}
                    className="ml-2 text-foreground/20 opacity-0 transition group-hover:opacity-100 hover:text-rose-500"
                  >
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12"/></svg>
                  </button>
                </div>
              ))}
            </div>
          )}
          <PastPaperPanel onSendToChat={onPastPaperSelect} />
        </div>
      </section>

      {/* Tutor Modes Section */}
      <section className="space-y-2">
        <h3 className="text-xs font-semibold text-foreground">Tutor</h3>
        <div className="grid grid-cols-1 gap-1.5">
          {tutorModes.map((mode) => (
            <button
              key={mode.title}
              type="button"
              onClick={() => onTutorModeSelect(mode)}
              className={`liquid-hover w-full rounded-lg border px-3 py-1.5 text-left transition-spring ${
                selectedTutorMode?.key === mode.key
                  ? "border-blue-400/70 bg-blue-500 text-white shadow-md shadow-blue-500/10"
                  : "glass-card-subtle text-foreground/70 hover:bg-white/10 dark:hover:bg-white/10"
              }`}
            >
              <p className="text-xs font-semibold">{mode.title}</p>
              <p className={`text-[10px] ${selectedTutorMode?.key === mode.key ? "text-white/80" : "text-foreground/60"}`}>
                {mode.description}
              </p>
            </button>
          ))}
        </div>
      </section>

      {/* Advanced Settings */}
      <section>
        <details className="group glass-card-subtle p-3 transition-smooth open:bg-white/5">
          <summary className="flex cursor-pointer items-center justify-between list-none text-xs font-semibold text-foreground">
            <span>Advanced</span>
            <span className="text-foreground/50 transition-transform group-open:rotate-180">
              <svg width="10" height="10" viewBox="0 0 12 12" fill="none">
                <path d="M2 4L6 8L10 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </span>
          </summary>
          <div className="mt-3 space-y-3">
            <div className="space-y-1.5">
              <label className="text-[9px] font-bold uppercase tracking-wider text-foreground/40">
                Instructions
              </label>
              <textarea
                className="min-h-[80px] w-full glass-input px-3 py-2 text-[11px] text-foreground/80 outline-none transition-smooth"
                placeholder="Direct AI..."
                value={systemPrompt}
                onChange={(event) => onSystemPromptChange(event.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <label className="flex items-center justify-between text-[9px] font-bold uppercase tracking-wider text-foreground/40">
                Creativity
                <span className="text-xs font-semibold text-blue-500">
                  {temperature.toFixed(1)}
                </span>
              </label>
              <input
                className="w-full accent-blue-500"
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
      </section>

      {/* Build Info */}
      <section className="mt-auto pt-3">
        <div className="glass-card-subtle px-2.5 py-2.5 text-[10px] text-foreground/60 backdrop-blur-sm bg-white/10 dark:bg-white/5">
          <p className="font-bold uppercase tracking-widest text-foreground/30 mb-0.5">Focus</p>
          <p className="font-semibold text-foreground/80">{buildFocus.title}</p>
        </div>
      </section>
    </aside>
  );
};
