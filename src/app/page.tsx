"use client";

import React, { useState, useEffect, useRef } from "react";
import { TutorState, UnderstandingLevel } from "@/types/tutor";
import { CONCEPT_CARD } from "@/lib/conceptCard";

export default function TutorPage() {
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [state, setState] = useState<TutorState>({
    turnCount: 0,
    hintsUsed: 0,
    clarificationUsed: false,
    runComplete: false,
    history: [
      {
        role: "assistant",
        content: `Welcome to AI Learning Companion. Let's practice Binary Search together.\n\nYour task is to explain step-by-step how binary search finds target 31 in the ascending array [3, 8, 12, 17, 23, 31, 38, 42, 56].\n\nPlease cover:\n1. Initial low and high indices\n2. Mid index and array[mid] in every iteration\n3. How low or high updates after each comparison\n4. Final index found\n5. Total middle elements inspected`
      }
    ]
  });

  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [state.history, loading]);

  const handleSubmit = async (e?: React.FormEvent, action: "submit" | "show_solution" = "submit") => {
    if (e) e.preventDefault();
    if (loading || state.runComplete) return;

    setLoading(true);
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 12000); // 12 second client timeout

    try {
      const res = await fetch("/api/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: action === "show_solution" ? "Please show the worked solution." : message,
          action,
          state
        }),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!res.ok) {
        throw new Error("Failed to communicate with tutor API.");
      }

      const data = await res.json();
      setState(data.state);
      if (action === "submit") {
        setMessage("");
      }
    } catch (err: unknown) {
      clearTimeout(timeoutId);
      const errorMessage = err instanceof Error ? (err.name === "AbortError" ? "Request timed out. Please try again." : err.message) : "An error occurred.";
      alert(errorMessage);
    } finally {
      clearTimeout(timeoutId);
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      handleSubmit(e, "submit");
    }
  };

  const handleReset = () => {
    setState({
      turnCount: 0,
      hintsUsed: 0,
      clarificationUsed: false,
      runComplete: false,
      history: [
        {
          role: "assistant",
          content: `Welcome to AI Learning Companion. Let's practice Binary Search together.\n\nYour task is to explain step-by-step how binary search finds target 31 in the ascending array [3, 8, 12, 17, 23, 31, 38, 42, 56].\n\nPlease cover:\n1. Initial low and high indices\n2. Mid index and array[mid] in every iteration\n3. How low or high updates after each comparison\n4. Final index found\n5. Total middle elements inspected`
        }
      ]
    });
    setMessage("");
  };

  const getMessageLabelAndStyle = (content: string, role: "user" | "assistant") => {
    if (role === "user") {
      return {
        label: "Learner",
        className: "bg-[#1F1D1A] text-[#F6F3EC] rounded-md rounded-br-xs font-sans"
      };
    }
    if (content.includes("[Fallback Mode - AI Provider Unavailable]")) {
      return {
        label: "Fallback Mode — AI Provider Unavailable",
        className: "bg-[#FBEBE8] text-[#8E3B2E] border-l-4 border-[#8E3B2E] rounded-md rounded-bl-xs font-sans"
      };
    }
    if (content.includes("Hint 2") || (content.includes("Hint") && content.includes("2"))) {
      return {
        label: "Hint 2 of 2",
        className: "bg-[#FAF3E6] text-[#8A5A12] border-l-4 border-[#8A5A12] rounded-md rounded-bl-xs font-sans"
      };
    }
    if (content.includes("Hint") || content.includes("Let's check Iteration 1") || content.includes("Hint 1")) {
      return {
        label: "Hint 1 of 2",
        className: "bg-[#FAF3E6] text-[#8A5A12] border-l-4 border-[#8A5A12] rounded-md rounded-bl-xs font-sans"
      };
    }
    if (content.includes("Worked Solution") || content.includes("Let's review the worked solution")) {
      return {
        label: "Worked Solution",
        className: "bg-[#EBF3EF] text-[#2F5D46] border-l-4 border-[#2F5D46] rounded-md rounded-bl-xs font-editorial"
      };
    }
    if (content.includes("Please focus on the Binary Search practice problem") || content.includes("clarification")) {
      return {
        label: "Clarifying Question",
        className: "bg-[#FAF8F3] text-[#1F1D1A] border-l-4 border-[#5F5B52] rounded-md rounded-bl-xs font-editorial"
      };
    }
    return {
      label: "Tutor",
      className: "bg-[#FAF8F3] text-[#1F1D1A] rounded-md rounded-bl-xs font-editorial"
    };
  };

  const getUnderstandingBadgeStyle = (level?: UnderstandingLevel) => {
    switch (level) {
      case "Demonstrated Understanding":
        return "bg-[#EBF3EF] text-[#2F5D46] border border-[#2F5D46]";
      case "Developing":
        return "bg-[#FAF3E6] text-[#8A5A12] border border-[#8A5A12]";
      case "Getting Started":
        return "bg-[#FBEBE8] text-[#8E3B2E] border border-[#8E3B2E]";
      default:
        return "bg-[#EFECE4] text-[#1F1D1A] border border-[#D3CEBE]";
    }
  };

  const clarificationLabel = state.clarificationUsed
    ? "Used"
    : state.turnCount > 1
    ? "Unavailable"
    : "Available";

  return (
    <div className="min-h-screen lg:h-screen lg:overflow-hidden bg-[#F6F3EC] text-[#1F1D1A] flex flex-col font-sans selection:bg-[#1F1D1A] selection:text-[#F6F3EC]">
      
      {/* Top Architectural Status Bar */}
      <header className="bg-[#FAF8F3] border-b border-[#D3CEBE] px-6 py-3 flex flex-wrap items-center justify-between gap-4 shrink-0" aria-label="Lab Notebook Header">
        <div className="flex items-center gap-3">
          <span className="inline-block h-2 w-2 rounded-full bg-[#2F5D46]" aria-hidden="true" />
          <span className="font-tech text-xs tracking-wider uppercase text-[#5F5B52]">
            AI Learning Companion <span className="text-[#D3CEBE] px-1.5">/</span> Binary Search
          </span>
        </div>

        {/* Status Telemetry Strip */}
        <div className="flex items-center border border-[#D3CEBE] rounded-md overflow-hidden bg-[#EFECE4] text-xs font-tech font-semibold" aria-live="polite">
          <div className="px-3 py-1.5 border-r border-[#D3CEBE] flex items-center gap-2">
            <span className="text-[#5F5B52] font-normal">Turn:</span>
            <span className="tabular-nums text-[#1F1D1A]">{state.turnCount} of 3</span>
          </div>
          <div className="px-3 py-1.5 border-r border-[#D3CEBE] flex items-center gap-2">
            <span className="text-[#5F5B52] font-normal">Hints:</span>
            <span className="tabular-nums text-[#1F1D1A] flex items-center gap-1">
              <span className={`inline-block h-2 w-2 rounded-full ${state.hintsUsed >= 1 ? "bg-[#8A5A12]" : "bg-[#D3CEBE]"}`} title="Hint 1" />
              <span className={`inline-block h-2 w-2 rounded-full ${state.hintsUsed >= 2 ? "bg-[#8A5A12]" : "bg-[#D3CEBE]"}`} title="Hint 2" />
              <span className="ml-0.5">{state.hintsUsed} of 2</span>
            </span>
          </div>
          <div className="px-3 py-1.5 flex items-center gap-2 bg-[#FAF8F3]">
            <span className="text-[#5F5B52] font-normal">Clarification:</span>
            <span className={`tabular-nums ${state.clarificationUsed ? "text-[#8A5A12]" : state.turnCount > 1 ? "text-[#5F5B52]" : "text-[#2F5D46]"}`}>
              {clarificationLabel}
            </span>
          </div>
        </div>
      </header>

      {/* Main Two-Column Workbench Layout */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start lg:overflow-hidden">
        
        {/* Left Column: Array Stage, Target, Requirements & Collapsed Reference */}
        <aside className="lg:col-span-5 flex flex-col gap-4 lg:h-full lg:overflow-y-auto pr-1" aria-label="Reference and Practice Workbench">
          
          {/* Collapsed Reference (Concept Card) */}
          <details className="bg-[#FAF8F3] border border-[#D3CEBE] rounded-lg p-4 shadow-2xs group">
            <summary className="font-editorial text-sm font-bold text-[#1F1D1A] cursor-pointer flex items-center justify-between select-none">
              <span>Reference: Binary Search Algorithm</span>
              <span className="font-tech text-xs text-[#5F5B52] group-open:rotate-180 transition-transform">▼</span>
            </summary>
            <div className="mt-3 pt-3 border-t border-[#D3CEBE] text-xs space-y-2.5 text-[#5F5B52]">
              <p className="leading-relaxed text-[#1F1D1A]">
                <strong className="text-[#1F1D1A] font-semibold">Topic:</strong> {CONCEPT_CARD.topic}
              </p>
              <div>
                <span className="block font-tech font-bold uppercase text-[#1F1D1A] mb-1">Rules:</span>
                <div className="font-tech bg-[#EFECE4] p-2.5 rounded border border-[#D3CEBE] leading-relaxed text-[#1F1D1A]">
                  {CONCEPT_CARD.algorithm}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 pt-1 font-tech">
                <div className="bg-[#EFECE4] p-2 rounded border border-[#D3CEBE]">
                  <span className="text-[#5F5B52] block">Time</span>
                  <span className="text-[#1F1D1A] font-bold tabular-nums">O(log n)</span>
                </div>
                <div className="bg-[#EFECE4] p-2 rounded border border-[#D3CEBE]">
                  <span className="text-[#5F5B52] block">Space</span>
                  <span className="text-[#1F1D1A] font-bold tabular-nums">O(1) Iterative</span>
                </div>
              </div>
            </div>
          </details>

          {/* Practice Problem & Array Stage */}
          <section className="bg-[#FAF8F3] border border-[#D3CEBE] rounded-lg p-5 flex flex-col gap-4 shadow-2xs">
            <div className="flex items-center justify-between pb-3 border-b border-[#D3CEBE]">
              <h2 className="font-editorial text-base font-bold text-[#1F1D1A]">Practice Problem</h2>
              <div className="font-tech text-xs font-bold px-2.5 py-1 rounded bg-[#EBF3EF] text-[#2F5D46] border border-[#2F5D46] tabular-nums">
                Find: {CONCEPT_CARD.practiceProblem.target}
              </div>
            </div>

            <div className="space-y-4 text-sm">
              {/* Precision Architectural Grid for Array [3, 8, 12, 17, 23, 31, 38, 42, 56] */}
              <div>
                <span className="block text-xs font-tech font-semibold uppercase tracking-wider text-[#5F5B52] mb-2">
                  Sorted Array (0-based Indexing)
                </span>
                <div className="grid grid-cols-9 gap-1.5 overflow-x-auto pb-1" role="region" aria-label="Sorted Array Visualizer">
                  {CONCEPT_CARD.practiceProblem.array.map((val, idx) => {
                    const isTargetFoundCell = state.runComplete && val === CONCEPT_CARD.practiceProblem.target;
                    return (
                      <div
                        key={idx}
                        className={`flex flex-col items-center justify-center p-2 rounded-md border transition-all ${
                          isTargetFoundCell
                            ? "bg-[#EBF3EF] border-[#2F5D46] text-[#2F5D46] shadow-2xs"
                            : "bg-[#F6F3EC] border-[#D3CEBE] text-[#1F1D1A]"
                        }`}
                      >
                        <span className="font-tech font-bold text-xs tabular-nums">{val}</span>
                        <span className="font-tech text-[10px] text-[#5F5B52] mt-0.5 tabular-nums">[{idx}]</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Numbered Neutral Response Requirements List */}
              <div>
                <span className="block text-xs font-tech font-semibold uppercase tracking-wider text-[#5F5B52] mb-2">
                  Response Requirements
                </span>
                <ol className="list-decimal list-inside space-y-1.5 text-xs text-[#5F5B52]">
                  <li className="leading-relaxed text-[#1F1D1A]">Initial low and high indices</li>
                  <li className="leading-relaxed text-[#1F1D1A]">Mid index and array[mid] in every iteration</li>
                  <li className="leading-relaxed text-[#1F1D1A]">How low or high updates after each comparison</li>
                  <li className="leading-relaxed text-[#1F1D1A]">Final index found</li>
                  <li className="leading-relaxed text-[#1F1D1A]">Total middle elements inspected</li>
                </ol>
              </div>
            </div>
          </section>

        </aside>

        {/* Right Column: Socratic Tutor Thread & Docked Composer */}
        <section className="lg:col-span-7 flex flex-col gap-4 lg:h-full lg:overflow-hidden" aria-label="Tutoring Studio">
          
          {/* Conversation Stream */}
          <div className="bg-[#FAF8F3] border border-[#D3CEBE] rounded-lg p-4 md:p-5 shadow-2xs flex flex-col flex-1 lg:min-h-[380px] lg:max-h-[500px] overflow-y-auto space-y-3.5" aria-live="polite">
            {state.history.map((msg, idx) => {
              const meta = getMessageLabelAndStyle(msg.content, msg.role);
              return (
                <div
                  key={idx}
                  className={`flex flex-col gap-1 ${
                    msg.role === "user" ? "items-end" : "items-start"
                  }`}
                >
                  <div className="flex items-center gap-2 px-0.5">
                    <span className="text-[11px] font-tech text-[#5F5B52]">
                      {meta.label}
                    </span>
                  </div>
                  <div
                    className={`p-3.5 rounded-lg text-sm leading-relaxed max-w-[94%] whitespace-pre-wrap ${meta.className}`}
                  >
                    {msg.content}
                  </div>
                </div>
              );
            })}
            {loading && (
              <div className="flex items-start gap-2">
                <span className="text-[11px] font-tech text-[#5F5B52]">Tutor</span>
                <div className="bg-[#FAF8F3] border border-[#D3CEBE] p-3.5 rounded-lg rounded-bl-xs text-xs font-tech text-[#5F5B52] flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#1F1D1A] animate-pulse" />
                  <span className="h-1.5 w-1.5 rounded-full bg-[#1F1D1A] animate-pulse [animation-delay:0.2s]" />
                  <span className="h-1.5 w-1.5 rounded-full bg-[#1F1D1A] animate-pulse [animation-delay:0.4s]" />
                  <span>Reviewing reasoning...</span>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Active Learner Composer (`!runComplete`) or End-of-Run Summary */}
          {!state.runComplete ? (
            <form onSubmit={(e) => handleSubmit(e, "submit")} className="bg-[#FAF8F3] border border-[#D3CEBE] rounded-lg p-4 shadow-2xs flex flex-col gap-3 shrink-0">
              <div className="flex items-center justify-between">
                <label htmlFor="learner-message" className="text-xs font-tech font-semibold text-[#5F5B52]">
                  Your Step-by-Step Explanation
                </label>
                <span className="text-[11px] font-tech text-[#5F5B52]">
                  Cmd+Enter to submit
                </span>
              </div>
              <textarea
                id="learner-message"
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Explain initial low/high, mid iterations, index updates, final index found, and total elements inspected..."
                disabled={loading}
                className="w-full p-3 text-sm rounded-md border border-[#D3CEBE] bg-[#F6F3EC] text-[#1F1D1A] focus:outline-none focus:ring-1 focus:ring-[#1F1D1A] resize-none transition-all disabled:opacity-50 font-sans"
              />
              <div className="flex items-center justify-between gap-3 pt-0.5">
                <div className="flex items-center gap-3">
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-5 py-2 bg-[#1F1D1A] hover:bg-[#33302B] text-[#F6F3EC] font-tech font-bold text-xs uppercase tracking-wider rounded-md shadow-2xs transition-all disabled:opacity-50 active:scale-98"
                  >
                    {loading ? "Reviewing..." : "Submit"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSubmit(undefined, "show_solution")}
                    disabled={loading}
                    className="px-4 py-2 text-xs font-tech font-semibold uppercase tracking-wider text-[#8A5A12] hover:text-[#1F1D1A] border border-[#D3CEBE] hover:bg-[#FAF3E6] rounded-md transition-all disabled:opacity-50 active:scale-98"
                  >
                    Show Solution
                  </button>
                </div>
                <span className="text-[11px] font-tech text-[#5F5B52]">
                  Empty answers count as a turn.
                </span>
              </div>
            </form>
          ) : (
            /* End-of-Run Understanding Summary */
            <div className="bg-[#FAF8F3] border border-[#D3CEBE] rounded-lg p-5 shadow-md flex flex-col gap-4 shrink-0 animate-in fade-in duration-200">
              <div className="flex items-center justify-between border-b border-[#D3CEBE] pb-3">
                <div className="flex items-center gap-2">
                  <h3 className="font-editorial text-base font-bold text-[#1F1D1A]">Understanding Summary</h3>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-tech font-bold uppercase tracking-wider ${getUnderstandingBadgeStyle(state.understandingLevel)}`}>
                  {state.understandingLevel || "Completed"}
                </span>
              </div>

              {state.summaryReason && (
                <div className="space-y-1">
                  <span className="text-xs font-tech font-semibold text-[#5F5B52]">Evidence Assessment</span>
                  <p className="text-xs text-[#1F1D1A] leading-relaxed bg-[#F6F3EC] p-3 rounded-md border border-[#D3CEBE] font-sans">
                    {state.summaryReason}
                  </p>
                </div>
              )}

              {state.nextStep && (
                <div className="space-y-1">
                  <span className="text-xs font-tech font-semibold text-[#5F5B52]">Next-Step Recommendation</span>
                  <p className="text-xs font-medium text-[#1F1D1A] bg-[#EFECE4] p-3 rounded-md border border-[#D3CEBE] font-sans">
                    {state.nextStep}
                  </p>
                </div>
              )}

              {/* Worked Reference Trace Table */}
              <div className="space-y-1.5">
                <span className="text-xs font-tech font-semibold text-[#5F5B52]">Worked Reference Trace</span>
                <div className="overflow-x-auto rounded-md border border-[#D3CEBE] bg-[#FAF8F3]">
                  <table className="w-full text-left text-xs font-tech">
                    <thead className="bg-[#EFECE4] text-[#1F1D1A] border-b border-[#D3CEBE]">
                      <tr>
                        <th className="p-2 font-bold">Iteration</th>
                        <th className="p-2 font-bold">Low</th>
                        <th className="p-2 font-bold">High</th>
                        <th className="p-2 font-bold">Mid</th>
                        <th className="p-2 font-bold">Array[Mid]</th>
                        <th className="p-2 font-bold">Decision</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#D3CEBE]">
                      {CONCEPT_CARD.referenceTrace.map((trace) => (
                        <tr key={trace.iteration} className="hover:bg-[#EFECE4]/50 transition-colors">
                          <td className="p-2 font-bold text-[#1F1D1A]">Iter {trace.iteration}</td>
                          <td className="p-2 tabular-nums text-[#5F5B52]">{trace.low}</td>
                          <td className="p-2 tabular-nums text-[#5F5B52]">{trace.high}</td>
                          <td className="p-2 tabular-nums text-[#5F5B52]">{trace.mid}</td>
                          <td className="p-2 tabular-nums text-[#1F1D1A] font-bold">{trace.arrayMid}</td>
                          <td className="p-2 text-[#5F5B52]">{trace.comparison} → {trace.update}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="pt-1 flex justify-end">
                <button
                  onClick={handleReset}
                  className="px-5 py-2.5 bg-[#1F1D1A] hover:bg-[#33302B] text-[#F6F3EC] font-tech font-bold text-xs uppercase tracking-wider rounded-md shadow-2xs transition-all active:scale-98"
                >
                  Start New Run
                </button>
              </div>
            </div>
          )}

        </section>

      </main>
    </div>
  );
}
