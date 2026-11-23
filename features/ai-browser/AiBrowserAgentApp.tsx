"use client";

import { useState, useEffect } from "react";
import { Menu, Workflow } from "lucide-react";
import { buildFocus, roadmapHighlights } from "@/features/ai-browser/constants";
import { ChatComposer } from "@/features/chat/components/ChatComposer";
import { ChatSidebar } from "@/features/chat/components/ChatSidebar";
import { ChatTranscript } from "@/features/chat/components/ChatTranscript";
import { LanguageToggle } from "@/features/chat/components/LanguageToggle";
import { useChatSession } from "@/features/chat/hooks/useChatSession";
import { useContextStore } from "@/features/rag/store";
import { tutorModePresets } from "@/features/tutor/presets";
import type { TutorModePreset } from "@/features/tutor/types";

const FEATURE_CARDS = [
  { id: 1, title: "Agent Browser 1", image: "/agent-browser-images/1.png" },
  { id: 2, title: "Agent Browser 2", image: "/agent-browser-images/2.png" },
  { id: 3, title: "Agent Browser 3", image: "/agent-browser-images/3.png" },
  { id: 4, title: "Agent Browser 4", image: "/agent-browser-images/4.png" },
  { id: 5, title: "Agent Browser 5", image: "/agent-browser-images/5.png" },
];

const FeatureCarousel = () => {
  // Triple the items to ensure seamless loop
  const triplicatedItems = [...FEATURE_CARDS, ...FEATURE_CARDS, ...FEATURE_CARDS];
  const itemsInView = 6;
  
  // Start at the beginning of the second set
  const [active, setActive] = useState(FEATURE_CARDS.length);
  const [isAnimating, setIsAnimating] = useState(true);

  const handleNext = () => {
    setIsAnimating(true);
    setActive((prev) => prev + 1);
  };

  useEffect(() => {
    const timer = setInterval(() => {
      handleNext();
    }, 3000);
    return () => clearInterval(timer);
  }, []);
  // Handle jump back/forward for infinite loop
  useEffect(() => {
    if (active >= FEATURE_CARDS.length * 2) {
      setTimeout(() => {
        setIsAnimating(false);
        setActive(FEATURE_CARDS.length);
      }, 700); // Wait for transition to finish
    } else if (active < FEATURE_CARDS.length) {
      setTimeout(() => {
        setIsAnimating(false);
        setActive(FEATURE_CARDS.length * 2 - 1);
      }, 700);
    }
  }, [active]);

  return (
    <div className="relative w-full overflow-hidden py-1">
      <div 
        className={`flex ${isAnimating ? "transition-transform duration-700 ease-in-out" : ""}`} 
        style={{ 
          transform: `translateX(-${(active * 100) / triplicatedItems.length}%)`,
          width: `${(100 * triplicatedItems.length) / itemsInView}%`
        }}
      >
        {triplicatedItems.map((card, idx) => (
          <div 
            key={`${card.id}-${idx}`} 
            className="px-1"
            style={{ width: `${100 / triplicatedItems.length}%` }}
          >
            <div className="group relative w-full overflow-hidden rounded-md border border-zinc-800 bg-ql-low transition-colors duration-300 hover:border-zinc-500">
              <div className="relative w-full aspect-[2/3]">
                <img
                  src={card.image}
                  alt={card.title}
                  className="absolute inset-0 h-full w-full object-cover"
                  onError={(e) => {
                    e.currentTarget.classList.add("hidden");
                  }}
                />
                <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-white/5" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const AiBrowserAgentApp = () => {
  const {
    systemPrompt,
    updateSystemPrompt,
    temperature,
    setTemperature,
    messages,
    draft,
    setDraft,
    error,
    isLoading,
    latencyMs,
    providerHint,
    useRag,
    setUseRag,
    ragScope,
    setRagScope,
    setRagFocusId,
    selectedTutorMode,
    applyTutorMode,
    clearSession,
    sendMessage,
    responseLanguage,
    setResponseLanguage,
  } = useChatSession();
  const contextStore = useContextStore();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!sidebarOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSidebarOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [sidebarOpen]);

  const agentTitle = selectedTutorMode?.title ?? "General Tutor";

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-ql-base text-ql-text">
      {/* Mobile scrim */}
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-black/80 lg:hidden"
        />
      )}

      <div
        className={`fixed inset-y-0 left-0 z-40 w-[86vw] max-w-[300px] transition-transform duration-200 lg:static lg:z-auto lg:w-[300px] lg:max-w-none lg:shrink-0 lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <ChatSidebar
          systemPrompt={systemPrompt}
          onSystemPromptChange={updateSystemPrompt}
          temperature={temperature}
          onTemperatureChange={setTemperature}
          onClearSession={() => {
            clearSession();
            setSidebarOpen(false);
          }}
          tutorModes={tutorModePresets}
          selectedTutorMode={selectedTutorMode}
          onTutorModeSelect={(mode: TutorModePreset) => {
            applyTutorMode(mode);
            setSidebarOpen(false);
          }}
          buildFocus={buildFocus}
          roadmapHighlights={roadmapHighlights}
          // Simplified Props
          responseLanguage={responseLanguage}
          onResponseLanguageChange={setResponseLanguage}
          docs={contextStore.docs}
          onRemoveDoc={contextStore.removeDoc}
          onClearDocs={contextStore.clearDocs}
          onPastPaperSelect={async (prompt, context) => {
            setDraft(prompt);
            setUseRag(true);
            setRagScope("focused");
            setSidebarOpen(false);
            if (context) {
              const doc = await contextStore.addDoc(context.title, context.content);
              if (doc?.id) {
                setRagFocusId(doc.id);
              }
            }
          }}
          onClose={sidebarOpen ? () => setSidebarOpen(false) : undefined}
        />
      </div>

      <main className="flex min-w-0 flex-1 flex-col">
        {/* Workspace header */}
        <header className="flex h-14 shrink-0 items-center gap-3 border-b border-zinc-800 px-3 sm:px-6">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open sidebar"
            className="flex h-9 w-9 items-center justify-center rounded text-zinc-400 transition-colors hover:bg-ql-mid hover:text-white lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="flex min-w-0 items-center gap-2 font-mono text-label-md uppercase tracking-[0.1em]">
            <Workflow className="hidden h-4 w-4 shrink-0 text-zinc-500 sm:block" />
            <span className="hidden text-ql-subtle sm:inline">Workspace</span>
            <span className="hidden text-zinc-700 sm:inline">/</span>
            <span className="truncate text-white">{agentTitle}</span>
          </div>
          <span className="hidden h-4 w-px bg-zinc-800 xl:block" />
          <span className="hidden truncate font-mono text-label-md uppercase tracking-[0.1em] text-ql-subtle xl:inline">
            AI Agent Browser · Sri Lankan A/L Physics
          </span>
          <div className="ml-auto flex shrink-0 items-center gap-3">
            <span className="ql-kicker hidden md:inline">Response</span>
            <LanguageToggle value={responseLanguage} onChange={setResponseLanguage} />
          </div>
        </header>

        <div className="shrink-0 border-b border-zinc-800 px-3 py-3 sm:px-6">
          <div className="mx-auto w-full max-w-4xl">
            <FeatureCarousel />
          </div>
        </div>

        <ChatTranscript
          messages={messages}
          isLoading={isLoading}
          error={error}
          providerHint={providerHint}
          latencyMs={latencyMs}
          agentLabel={agentTitle === "General Tutor" ? "Quantum Intelligence" : agentTitle}
        />
        <ChatComposer
          draft={draft}
          onDraftChange={setDraft}
          onSend={() => sendMessage(contextStore.docs)}
          isLoading={isLoading}
          isUploading={contextStore.uploading}
          onUploadPdf={async (file) => {
            const doc = await contextStore.uploadPdf(file, { useOcr: true });
            if (doc) {
              setUseRag(true);
              setRagScope("focused");
              setRagFocusId(doc.id);
            }
          }}
          useRag={useRag}
          onUseRagChange={setUseRag}
          ragScope={ragScope}
          onRagScopeChange={setRagScope}
          docCount={contextStore.docs.length}
        />
      </main>
    </div>
  );
};
