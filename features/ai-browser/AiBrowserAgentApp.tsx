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
  { id: 1, title: "Quantum", color: "bg-indigo-500", image: "/quantum_physics_thumbnail_1777262125297.png" },
  { id: 2, title: "Electrons", color: "bg-blue-500", image: "/electromagnetism_thumbnail_1777262166907.png" },
  { id: 3, title: "Nuclear", color: "bg-rose-500", image: "/nuclear_physics_thumbnail_1777262199024.png" },
  { id: 4, title: "Mechanics", color: "bg-emerald-500", image: "/mechanics_thumbnail_1777262216467.png" },
  { id: 5, title: "Optics", color: "bg-orange-500", image: "/waves_optics_thumbnail_1777262241354.png" },
  { id: 6, title: "Thermal", color: "bg-purple-500", image: "/thermodynamics_thumbnail_1777262331324.png" },
  { id: 7, title: "Waves", color: "bg-yellow-500" },
  { id: 8, title: "Magnetism", color: "bg-cyan-500" },
  { id: 9, title: "Gravity", color: "bg-slate-500" },
  { id: 10, title: "Sound", color: "bg-teal-500" },
  { id: 11, title: "Motion", color: "bg-amber-500" },
  { id: 12, title: "Circuits", color: "bg-fuchsia-500" },
];

const FeatureCarousel = () => {
  // Triple the items to ensure seamless loop
  const triplicatedItems = [...FEATURE_CARDS, ...FEATURE_CARDS, ...FEATURE_CARDS];
  const itemsInView = 6;
  const singleSetWidth = 100 / itemsInView * FEATURE_CARDS.length;
  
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
            <div className={`group relative flex h-28 w-full flex-col items-center justify-center overflow-hidden rounded-lg ${card.color} text-white shadow-lg transition-all hover:brightness-110 active:scale-95 cursor-grab active:cursor-grabbing`}>
              {card.image && (
                <img 
                  src={card.image} 
                  alt={card.title} 
                  className="absolute inset-0 h-full w-full object-cover opacity-60 transition-transform duration-500 group-hover:scale-110"
                  onError={(e) => {
                    e.currentTarget.classList.add('hidden');
                  }}
                />
              )}
              <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-colors" />
              
              <div className="relative z-10 flex flex-col items-center">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20 backdrop-blur-md mb-2">
                  <span className="text-xl">✨</span>
                </div>
                <span className="text-[11px] font-bold uppercase tracking-[0.2em] drop-shadow-md">{card.title}</span>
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
