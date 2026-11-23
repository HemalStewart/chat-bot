"use client";

import { useEffect, useMemo, useState } from "react";
import { ChevronDown, CornerDownLeft, Search } from "lucide-react";
import type { PastPaper, PastPaperQuestion, MarkingScheme } from "@/features/papers/types";
import { getMarkingScheme, getQuestionsForPaper, searchPastPapers } from "@/features/papers/service";

export type PastPaperPanelProps = {
  onSendToChat?: (prompt: string, context?: { title: string; content: string }) => void;
};

export const PastPaperPanel = ({ onSendToChat }: PastPaperPanelProps) => {
  const [query, setQuery] = useState("");
  const [papers, setPapers] = useState<PastPaper[]>([]);
  const [selectedPaper, setSelectedPaper] = useState<PastPaper | null>(null);
  const [paperPickerOpen, setPaperPickerOpen] = useState(false);
  const [questions, setQuestions] = useState<PastPaperQuestion[]>([]);
  const [selectedQuestion, setSelectedQuestion] = useState<PastPaperQuestion | null>(null);
  const [scheme, setScheme] = useState<MarkingScheme | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      const results = await searchPastPapers(query);
      if (!active) return;
      setPapers(results);
      if (results.length > 0 && (!selectedPaper || !results.find((p) => p.id === selectedPaper.id))) {
        setSelectedPaper(results[0]);
        setPaperPickerOpen(false);
      }
      if (results.length === 0) {
        setPaperPickerOpen(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [query]);

  useEffect(() => {
    let active = true;
    const loadQuestions = async () => {
      if (!selectedPaper) {
        setQuestions([]);
        return;
      }
      const data = await getQuestionsForPaper(selectedPaper.id);
      if (!active) return;
      setQuestions(data);
      setSelectedQuestion(data[0] ?? null);
    };
    loadQuestions();
    return () => {
      active = false;
    };
  }, [selectedPaper]);

  useEffect(() => {
    let active = true;
    const loadScheme = async () => {
      if (!selectedQuestion) {
        setScheme(null);
        return;
      }
      const data = await getMarkingScheme(selectedQuestion.id);
      if (!active) return;
      setScheme(data);
    };
    loadScheme();
    return () => {
      active = false;
    };
  }, [selectedQuestion]);

  const paperMeta = useMemo(() => {
    if (!selectedPaper) return "";
    return `${selectedPaper.subject} · ${selectedPaper.year} · ${selectedPaper.title}`;
  }, [selectedPaper]);

  return (
    <div className="flex flex-col gap-2">
      <div className="relative">
        <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
        <input
          className="h-8 w-full rounded-md border border-zinc-800 bg-ql-canvas pl-8 pr-2 text-body-sm text-ql-text outline-none transition-colors placeholder:text-zinc-600 focus:border-white"
          placeholder="Filter by year, topic or title…"
          aria-label="Search past papers"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </div>

      <div className="rounded-md border border-zinc-800 bg-ql-low">
        <button
          type="button"
          onClick={() => setPaperPickerOpen((prev) => !prev)}
          aria-expanded={paperPickerOpen}
          className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left transition-colors hover:bg-ql-mid"
        >
          <span className="min-w-0">
            <span className="ql-kicker block">Active Paper</span>
            <span className="mt-0.5 block truncate text-body-sm font-medium text-white">
              {selectedPaper ? `${selectedPaper.year} · ${selectedPaper.title}` : "Select a paper"}
            </span>
          </span>
          <ChevronDown
            className={`h-3.5 w-3.5 shrink-0 text-zinc-500 transition-transform ${paperPickerOpen ? "rotate-180" : ""}`}
          />
        </button>
        {paperPickerOpen && (
          <div className="max-h-[200px] space-y-0.5 overflow-y-auto border-t border-zinc-800 p-1">
            {papers.length === 0 && (
              <p className="px-2 py-2 text-body-sm text-zinc-500">No papers found.</p>
            )}
            {papers.map((paper) => (
              <button
                key={paper.id}
                type="button"
                onClick={() => {
                  setSelectedPaper(paper);
                  setPaperPickerOpen(false);
                }}
                className={`w-full rounded px-2.5 py-1.5 text-left transition-colors ${
                  selectedPaper?.id === paper.id
                    ? "bg-white text-black"
                    : "text-ql-muted hover:bg-ql-mid hover:text-white"
                }`}
              >
                <p className="text-body-sm font-medium">{paper.year} · {paper.title}</p>
                <p className="font-mono text-label-sm uppercase tracking-[0.08em] opacity-60">{paper.subject}</p>
              </button>
            ))}
          </div>
        )}
      </div>

      {questions.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {questions.map((question) => {
            const active = selectedQuestion?.id === question.id;
            return (
              <button
                key={question.id}
                type="button"
                onClick={() => setSelectedQuestion(question)}
                aria-pressed={active}
                title={question.prompt}
                className={`h-7 min-w-9 rounded border px-2 font-mono text-label-md transition-colors ${
                  active
                    ? "border-white bg-white text-black"
                    : "border-zinc-800 text-ql-muted hover:border-zinc-600 hover:text-white"
                }`}
              >
                Q{question.number}
              </button>
            );
          })}
        </div>
      )}

      {selectedQuestion && (
        <div className="rounded-md border border-zinc-800 bg-ql-mid p-3">
          <p className="ql-kicker">Question {selectedQuestion.number}</p>
          <p className="mt-1 text-body-sm text-ql-text">{selectedQuestion.prompt}</p>
          {scheme && (
            <div className="mt-3 border-t border-zinc-800 pt-2">
              <p className="ql-kicker">Marking Scheme · {scheme.marks} marks</p>
              <p className="mt-1 text-body-sm text-ql-muted">{scheme.scheme}</p>
            </div>
          )}
          {onSendToChat && (
            <button
              type="button"
              onClick={() => {
                const contextContent = [
                  `Paper: ${paperMeta}`,
                  `Question Number: Q${selectedQuestion.number}`,
                  `Question: ${selectedQuestion.prompt}`,
                  scheme ? `Marking Scheme: ${scheme.scheme}` : null,
                ]
                  .filter(Boolean)
                  .join("\n\n");

                onSendToChat(
                  `Explain and solve Q${selectedQuestion.number} from ${paperMeta}. Include key steps and marks allocation.`,
                  {
                    title: `${paperMeta} · Q${selectedQuestion.number}`,
                    content: contextContent,
                  }
                );
              }}
              className="mt-3 flex h-8 w-full items-center justify-center gap-2 rounded bg-white px-3 font-mono text-label-md uppercase tracking-[0.08em] text-black transition-colors hover:bg-zinc-200"
            >
              <CornerDownLeft className="h-3.5 w-3.5" />
              Send to Chat + Context
            </button>
          )}
        </div>
      )}
    </div>
  );
};
