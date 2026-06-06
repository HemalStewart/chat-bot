"use client";

import { useState, useEffect } from "react";
import { AppHeader } from "@/features/ai-browser/components/AppHeader";
import { buildFocus, heroCopy, roadmapHighlights } from "@/features/ai-browser/constants";
import { ChatComposer } from "@/features/chat/components/ChatComposer";
import { ChatSidebar } from "@/features/chat/components/ChatSidebar";
import { ChatTranscript } from "@/features/chat/components/ChatTranscript";
import { LanguageToggle } from "@/features/chat/components/LanguageToggle";
import { useChatSession } from "@/features/chat/hooks/useChatSession";
import { ContextScopeToggle } from "@/features/rag/components/ContextScopeToggle";
import { ContextToggle } from "@/features/rag/components/ContextToggle";
import { UploadPdfPanel } from "@/features/rag/components/UploadPdfPanel";
import { useContextStore } from "@/features/rag/store";
import { PastPaperPanel } from "@/features/papers/components/PastPaperPanel";
import { tutorModePresets } from "@/features/tutor/presets";

const FEATURE_CARDS = [
  { id: 1, title: "Poster 1", image: "/posters/Poster1.jpg" },
  { id: 2, title: "Poster 2", image: "/posters/Poster2.jpg" },
  { id: 3, title: "Poster 3", image: "/posters/Poster3.jpg" },
  { id: 4, title: "Poster 4", image: "/posters/Poster4.jpg" },
  { id: 5, title: "Poster 5", image: "/posters/Poster5.jpg" },
  { id: 6, title: "Poster 6", image: "/posters/Poster6.jpg" },
  { id: 7, title: "Poster 7", image: "/posters/Poster7.jpg" },
];

const FeatureCarousel = () => {
  // Triple the items to ensure seamless loop
  const triplicatedItems = [...FEATURE_CARDS, ...FEATURE_CARDS, ...FEATURE_CARDS];
  const itemsInView = 7;
  
  // Start at the beginning of the second set
  const [active, setActive] = useState(FEATURE_CARDS.length);
  const [isAnimating, setIsAnimating] = useState(true);

  useEffect(() => {
    const timer = setInterval(() => {
      handleNext();
    }, 3000);
    return () => clearInterval(timer);
  }, []);

  const handleNext = () => {
    setIsAnimating(true);
    setActive((prev) => prev + 1);
  };

  const handlePrev = () => {
    setIsAnimating(true);
    setActive((prev) => prev - 1);
  };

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
            <div className="group relative w-full overflow-hidden rounded-lg bg-black/20 shadow-lg transition-transform duration-300 hover:scale-[1.02] active:scale-[0.98] cursor-grab active:cursor-grabbing">
              <div className="relative w-full aspect-[2/3]">
                <img
                  src={card.image}
                  alt={card.title}
                  className="absolute inset-0 h-full w-full object-cover"
                  onError={(e) => {
                    e.currentTarget.classList.add("hidden");
                  }}
                />
                <div className="absolute inset-0 ring-1 ring-white/10" />
              </div>
            </div>
          </div>
        ))}
      </div>
      
      <div className="mt-3 flex justify-center items-center gap-2">
        <button 
          onClick={handlePrev}
          className="p-1 text-foreground/20 hover:text-foreground/60 transition-colors"
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M15 18L9 12L15 6"/></svg>
        </button>
        <div className="flex gap-1.5">
          {FEATURE_CARDS.map((_, i) => {
            const normalizedActive = active % FEATURE_CARDS.length;
            return (
              <button
                key={i}
                onClick={() => {
                  setIsAnimating(true);
                  setActive(FEATURE_CARDS.length + i);
                }}
                className={`h-1 rounded-full transition-all duration-300 ${
                  normalizedActive === i ? "w-6 bg-blue-500" : "w-1.5 bg-foreground/10"
                }`}
              />
            );
          })}
        </div>
        <button 
          onClick={handleNext}
          className="p-1 text-foreground/20 hover:text-foreground/60 transition-colors"
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M9 18L15 12L9 6"/></svg>
        </button>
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

  return (
    <div className="h-screen w-screen p-3 text-foreground">
      <div className="flex h-full w-full flex-col gap-4">
        <section className="flex flex-1 gap-4 overflow-hidden">
          <ChatSidebar
            systemPrompt={systemPrompt}
            onSystemPromptChange={updateSystemPrompt}
            temperature={temperature}
            onTemperatureChange={setTemperature}
            onClearSession={clearSession}
            tutorModes={tutorModePresets}
            selectedTutorMode={selectedTutorMode}
            onTutorModeSelect={applyTutorMode}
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
              if (context) {
                const doc = await contextStore.addDoc(context.title, context.content);
                if (doc?.id) {
                  setRagFocusId(doc.id);
                }
              }
            }}
          />

          <div className="flex h-full flex-1 flex-col gap-4 overflow-hidden">
            <FeatureCarousel />
            
            <div className="flex items-end justify-between px-1">
              <div className="flex flex-col gap-1">
                <h1 className="text-xl font-bold tracking-tight text-foreground">AI Agent Browser</h1>
                <p className="text-xs text-foreground/60">
                  The educational assistant for Sri Lankan A/L Physics.
                </p>
              </div>

              <div className="flex flex-col items-end gap-1.5">
                <label className="text-[9px] font-bold uppercase tracking-wider text-foreground/40">
                  Response Language
                </label>
                <LanguageToggle value={responseLanguage} onChange={setResponseLanguage} />
              </div>
            </div>

            <ChatTranscript
              messages={messages}
              isLoading={isLoading}
              error={error}
              providerHint={providerHint}
              latencyMs={latencyMs}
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
            />
          </div>
        </section>
      </div>
    </div>
  );
};
