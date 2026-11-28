"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { MessagesSquare, Plus } from "lucide-react";
import { Icon, QuantumShell, type NavItem } from "@/quantum/ui";
import { ProfileButton, useQuantumId } from "@/quantum/id";
import { buildFocus } from "@/features/ai-browser/constants";
import { ChatComposer } from "@/features/chat/components/ChatComposer";
import { AgentList, KnowledgeList, WorkstationConfig } from "@/features/chat/components/ChatSidebar";
import { ChatTranscript } from "@/features/chat/components/ChatTranscript";
import { LanguageToggle } from "@/features/chat/components/LanguageToggle";
import { PastPaperPanel } from "@/features/papers/components/PastPaperPanel";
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
                  className="absolute inset-0 h-full w-full object-cover grayscale"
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

/**
 * Quantum Intelligence on the Quantum shell.
 * The main canvas is always the tutor conversation (the product itself). The rail switches what the
 * sections column shows beside it (agents, knowledge, past papers, workstation settings); each rail
 * item has a URL (`/?tab=…`) so views can be linked and the Quantum ID round trip returns to it.
 * The kit assistant on the right is a separate "Help" panel that explains how to use the tool.
 */
type Tab = "chat" | "knowledge" | "papers" | "settings";

const NAV: (NavItem & { id: Tab; href: string; title: string })[] = [
  { id: "chat", label: "Chat", title: "Agents", icon: "message", href: "/" },
  { id: "knowledge", label: "Docs", title: "Knowledge", icon: "book-open", href: "/?tab=knowledge" },
  { id: "papers", label: "Papers", title: "Past papers", icon: "file-text", href: "/?tab=papers" },
  // id "settings" pins to the bottom of the rail.
  { id: "settings", label: "Settings", title: "Workstation settings", icon: "settings", href: "/?tab=settings" },
];

const isTab = (v: string | null): v is Tab => !!v && NAV.some((n) => n.id === v);
const tabFromUrl = (): Tab => {
  const t = new URLSearchParams(window.location.search).get("tab");
  return isTab(t) ? t : "chat";
};
// The tab lives in the URL: subscribe to back/forward and to our own pushState navigations.
const TAB_EVENT = "intelligence:tab";
const subscribeTab = (onChange: () => void) => {
  window.addEventListener("popstate", onChange);
  window.addEventListener(TAB_EVENT, onChange);
  return () => {
    window.removeEventListener("popstate", onChange);
    window.removeEventListener(TAB_EVENT, onChange);
  };
};

/** Starter questions for the Help panel, per rail item: how to use the tool, not physics. */
const HELP_SUGGESTIONS: Record<Tab, string[]> = {
  chat: ["How do I switch agents?", "How do I ground answers in a PDF?", "Help panel vs tutor chat?"],
  knowledge: ["How does Knowledge grounding work?", "Focused vs All docs?", "How do I remove a document?"],
  papers: ["How do I send a question to the chat?", "Where is the marking scheme?", "How do I find a paper by year?"],
  settings: ["What do system instructions do?", "What does Creativity change?", "How do I get answers in Sinhala?"],
};

const MAX_CONTEXT = 1500;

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
  const { signIn } = useQuantumId();
  const tab = useSyncExternalStore(subscribeTab, tabFromUrl, () => "chat" as Tab);

  const navigate = useCallback((id: string) => {
    const item = NAV.find((n) => n.id === id);
    if (!item) return;
    if (window.location.pathname + window.location.search !== item.href) {
      window.history.pushState(null, "", item.href);
      window.dispatchEvent(new Event(TAB_EVENT));
    }
  }, []);

  const agentTitle = selectedTutorMode?.title ?? "General Tutor";
  const current = NAV.find((n) => n.id === tab) ?? NAV[0];
  const breadcrumb = tab === "chat" ? ["Chat", agentTitle] : [current.title];

  // What the Help panel sees: the current panel, the active agent and a short view of the conversation.
  const getContext = useCallback(() => {
    const lastUser = [...messages].reverse().find((m) => m.role === "user");
    const lines = [
      `Quantum Intelligence. Side panel open: ${current.title}. The main canvas is the tutor chat.`,
      `Active agent: ${agentTitle}. Response language: ${responseLanguage}.`,
      `Knowledge grounding: ${useRag ? `on (${ragScope === "focused" ? "focused document" : "all documents"})` : "off"}; ${contextStore.docs.length} document(s)${
        contextStore.docs.length ? `: ${contextStore.docs.slice(0, 5).map((d) => d.title).join("; ")}` : ""
      }.`,
      `Tutor chat: ${messages.length} message(s).`,
      lastUser ? `Last question in the tutor chat: "${lastUser.content.slice(0, 300)}"` : "",
      error ? `Tutor chat error shown: ${error}` : "",
    ];
    return lines.filter(Boolean).join("\n").slice(0, MAX_CONTEXT);
  }, [messages, current.title, agentTitle, responseLanguage, useRag, ragScope, contextStore.docs, error]);

  const newSession = (
    <button
      type="button"
      onClick={clearSession}
      className="q-btn q-btn--secondary q-btn--sm"
      title="Start a new tutor session"
    >
      <Icon name="plus" size={14} />
      New session
    </button>
  );

  const sections =
    tab === "knowledge" ? (
      <KnowledgeList docs={contextStore.docs} onRemoveDoc={contextStore.removeDoc} onClearDocs={contextStore.clearDocs} />
    ) : tab === "papers" ? (
      <div className="p-3">
        <PastPaperPanel
          onSendToChat={async (prompt, context) => {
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
      </div>
    ) : tab === "settings" ? (
      <WorkstationConfig
        systemPrompt={systemPrompt}
        onSystemPromptChange={updateSystemPrompt}
        temperature={temperature}
        onTemperatureChange={setTemperature}
        responseLanguage={responseLanguage}
        onResponseLanguageChange={setResponseLanguage}
        buildFocus={buildFocus}
      />
    ) : (
      <AgentList
        tutorModes={tutorModePresets}
        selectedTutorMode={selectedTutorMode}
        onTutorModeSelect={(mode: TutorModePreset) => applyTutorMode(mode)}
      />
    );

  return (
    <QuantumShell
      tool="intelligence"
      nav={NAV}
      activeNav={tab}
      onNavigate={navigate}
      sections={sections}
      sectionsTitle={current.title}
      sectionsActions={tab === "chat" ? newSession : undefined}
      breadcrumb={breadcrumb}
      assistant={{ title: "Help", getContext, suggestions: HELP_SUGGESTIONS[tab], onSignIn: signIn }}
      profile={<ProfileButton />}
    >
      {/* Container-query root: layouts inside use @md/@xl (canvas width), not viewport breakpoints. */}
      <div className="@container flex min-h-0 flex-1 flex-col bg-ql-base text-ql-text">
        {/* Tutor chat toolbar: names the conversation so it never reads as the Help panel. */}
        <div className="flex h-11 shrink-0 items-center gap-3 border-b border-zinc-800 px-3 @md:px-6">
          <MessagesSquare className="h-4 w-4 shrink-0 text-ql-subtle" />
          <div className="flex min-w-0 items-baseline gap-2">
            <span className="shrink-0 text-body-md font-medium text-ql-text">Tutor chat</span>
            <span className="truncate font-mono text-label-md uppercase tracking-[0.1em] text-ql-subtle">{agentTitle}</span>
          </div>
          <div className="ml-auto flex shrink-0 items-center gap-2">
            <span className="ql-kicker hidden @xl:inline">Response</span>
            <div className="hidden @md:block">
              <LanguageToggle value={responseLanguage} onChange={setResponseLanguage} />
            </div>
            <button
              type="button"
              onClick={clearSession}
              aria-label="New session"
              title="New session"
              className="flex h-8 w-8 items-center justify-center rounded text-ql-muted transition-colors hover:bg-ql-mid hover:text-ql-text"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
        </div>

        {messages.length === 0 ? (
          <div className="shrink-0 border-b border-zinc-800 px-3 py-3 @md:px-6">
            <div className="mx-auto w-full max-w-4xl">
              <FeatureCarousel />
            </div>
          </div>
        ) : null}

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
      </div>
    </QuantumShell>
  );
};
