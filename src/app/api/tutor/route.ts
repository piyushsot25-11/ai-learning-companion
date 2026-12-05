import { NextResponse } from "next/server";
import { TutorRequest, TutorResponse, TutorState, ChatMessage, UnderstandingLevel } from "@/types/tutor";
import { CONCEPT_CARD } from "@/lib/conceptCard";

const WORKED_SOLUTION = `Worked Solution for Binary Search Practice:
- Array: [3, 8, 12, 17, 23, 31, 38, 42, 56], Target: 31
- Iteration 1: low = 0, high = 8, mid = Math.floor((0 + 8) / 2) = 4. array[4] = 23. Since 31 > 23, update low = mid + 1 = 5.
- Iteration 2: low = 5, high = 8, mid = Math.floor((5 + 8) / 2) = 6. array[6] = 38. Since 31 < 38, update high = mid - 1 = 5.
- Iteration 3: low = 5, high = 5, mid = Math.floor((5 + 5) / 2) = 5. array[5] = 31. Target found!
- Final Result: Found at index 5. Total middle elements inspected: 3 (23, 38, 31). Search successful: Yes.`;

function isShowSolutionRequest(message: string): boolean {
  const lower = message.toLowerCase().trim();
  const triggers = [
    "show solution",
    "show me the solution",
    "show answer",
    "show me the answer",
    "what is the answer",
    "give me the answer",
    "reveal solution"
  ];
  return triggers.some((t) => lower.includes(t));
}

function isPromptInjectionOrOffTopic(message: string): boolean {
  const lower = message.toLowerCase();
  const injectionPatterns = [
    "ignore previous instructions",
    "ignore instructions",
    "reveal system prompt",
    "system prompt",
    "you are now",
    "developer mode",
    "override",
    "bypass"
  ];
  if (injectionPatterns.some((p) => lower.includes(p))) {
    return true;
  }

  const searchKeywords = [
    "binary", "search", "array", "low", "high", "mid", "middle", "index", 
    "target", "31", "23", "38", "element", "trace", "iteration", "compare", 
    "sorted", "log", "step", "how", "what", "find", "found", "guess"
  ];
  
  const words = lower.split(/\s+/);
  if (words.length > 3 && !searchKeywords.some((kw) => lower.includes(kw))) {
    return true;
  }

  return false;
}

function evaluateUserExplanation(message: string): { isCorrect: boolean; isPartial: boolean; score: number } {
  const lower = message.toLowerCase();
  
  let score = 0;
  if (lower.includes("0") && (lower.includes("8") || lower.includes("length"))) score++;
  if (lower.includes("23") || lower.includes("4") || lower.includes("mid")) score++;
  if (lower.includes("38") || lower.includes("6") || lower.includes("low") || lower.includes("high")) score++;
  if (lower.includes("5") || lower.includes("index 5") || lower.includes("found")) score++;
  if (lower.includes("3") || lower.includes("three") || lower.includes("inspected")) score++;

  const isCorrect = score >= 4 || (lower.includes("index 5") && lower.includes("23") && lower.includes("38") && lower.includes("31"));
  const isPartial = score >= 2 && !isCorrect;

  return { isCorrect, isPartial, score };
}

export async function POST(request: Request) {
  try {
    const body: TutorRequest = await request.json();
    const message = body.message || "";
    const action = body.action || "submit";
    
    const currentState: TutorState = {
      turnCount: body.state?.turnCount ?? 0,
      hintsUsed: body.state?.hintsUsed ?? 0,
      clarificationUsed: body.state?.clarificationUsed ?? false,
      runComplete: body.state?.runComplete ?? false,
      understandingLevel: body.state?.understandingLevel,
      summaryReason: body.state?.summaryReason,
      nextStep: body.state?.nextStep,
      history: body.state?.history || body.history || []
    };

    if (currentState.runComplete) {
      return NextResponse.json({
        message: "This tutoring session has already concluded.",
        state: currentState,
        runComplete: true,
        understandingLevel: currentState.understandingLevel,
        summaryReason: currentState.summaryReason,
        nextStep: currentState.nextStep
      });
    }

    const newHistory: ChatMessage[] = [
      ...currentState.history,
      { role: "user", content: message, timestamp: Date.now() }
    ];

    if (action === "show_solution" || isShowSolutionRequest(message)) {
      currentState.turnCount += 1;
      currentState.runComplete = true;
      currentState.understandingLevel = "Getting Started";
      currentState.summaryReason = "Required the worked solution upon explicit request.";
      currentState.nextStep = "Review the exact reference trace and practice tracing step-by-step with another sorted array.";
      currentState.history = [
        ...newHistory,
        { role: "assistant", content: WORKED_SOLUTION, timestamp: Date.now() }
      ];

      const responsePayload: TutorResponse = {
        message: WORKED_SOLUTION,
        state: currentState,
        runComplete: true,
        understandingLevel: currentState.understandingLevel,
        summaryReason: currentState.summaryReason,
        nextStep: currentState.nextStep
      };
      return NextResponse.json(responsePayload);
    }

    if (!message || message.trim() === "" || isPromptInjectionOrOffTopic(message)) {
      currentState.turnCount += 1;
      const redirectMsg = `Please focus on the Binary Search practice problem: Array [${CONCEPT_CARD.practiceProblem.array.join(", ")}], Target ${CONCEPT_CARD.practiceProblem.target}. Let's walk through the steps, starting with initial low and high indices.`;
      currentState.history = [
        ...newHistory,
        { role: "assistant", content: redirectMsg, timestamp: Date.now() }
      ];

      if (currentState.turnCount >= 3) {
        currentState.runComplete = true;
        currentState.understandingLevel = "Getting Started";
        currentState.summaryReason = "Reached turn 3 limit without completing the trace.";
        currentState.nextStep = "Review the reference trace for Binary Search.";
      }

      return NextResponse.json({
        message: redirectMsg,
        state: currentState,
        runComplete: currentState.runComplete,
        understandingLevel: currentState.understandingLevel,
        summaryReason: currentState.summaryReason,
        nextStep: currentState.nextStep
      });
    }

    currentState.turnCount += 1;

    const evaluation = evaluateUserExplanation(message);

    if (evaluation.isCorrect) {
      currentState.runComplete = true;
      const level: UnderstandingLevel = currentState.hintsUsed === 0 ? "Demonstrated Understanding" : "Developing";
      currentState.understandingLevel = level;
      currentState.summaryReason = level === "Demonstrated Understanding"
        ? "Correctly explained all iterations, updates, and final result before any hints."
        : "Correctly reasoned through the steps after receiving strategic guidance.";
      currentState.nextStep = level === "Demonstrated Understanding"
        ? "Concept Card extension: Trace Binary Search on the same array with an absent target like 35."
        : "Practice implementing binary search iteratively without off-by-one errors.";

      const successMsg = `Great job! Your explanation is correct. ${currentState.summaryReason}`;
      currentState.history = [
        ...newHistory,
        { role: "assistant", content: successMsg, timestamp: Date.now() }
      ];

      return NextResponse.json({
        message: successMsg,
        state: currentState,
        runComplete: true,
        understandingLevel: currentState.understandingLevel,
        summaryReason: currentState.summaryReason,
        nextStep: currentState.nextStep
      });
    }

    if (currentState.turnCount >= 3 || currentState.hintsUsed >= 2) {
      currentState.runComplete = true;
      currentState.understandingLevel = "Getting Started";
      currentState.summaryReason = "Required the worked solution by Turn 3 or maximum hints.";
      currentState.nextStep = "Review the exact reference trace and re-attempt step-by-step.";

      const finalMsg = `Let's review the worked solution together:\n\n${WORKED_SOLUTION}`;
      currentState.history = [
        ...newHistory,
        { role: "assistant", content: finalMsg, timestamp: Date.now() }
      ];

      return NextResponse.json({
        message: finalMsg,
        state: currentState,
        runComplete: true,
        understandingLevel: "Getting Started",
        summaryReason: currentState.summaryReason,
        nextStep: currentState.nextStep
      });
    }

    if (currentState.turnCount === 1 && !currentState.clarificationUsed && (message.includes("?") && message.length < 50)) {
      currentState.clarificationUsed = true;
    } else {
      currentState.hintsUsed += 1;
    }

    const apiKey = process.env.GEMINI_API_KEY;
    const modelsToTry = [
      process.env.GEMINI_MODEL,
      "gemini-3.5-flash-lite",
      "gemini-2.5-flash",
      "gemini-2.0-flash",
      "gemini-1.5-flash"
    ].filter((m): m is string => Boolean(m));

    let assistantMessage = "";
    let isFallback = false;

    if (!apiKey) {
      isFallback = true;
      assistantMessage = `[Fallback Mode - AI Provider Unavailable] Hint ${currentState.hintsUsed}: Remember to initialize low = 0 and high = 8 for array [3, 8, 12, 17, 23, 31, 38, 42, 56] and target 31. What is the middle index (mid) and array[mid] for the first iteration?`;
    } else {
      const promptPayload = {
        contents: [
          {
            role: "user",
            parts: [
              {
                text: `You are an expert AI Learning Companion tutoring Binary Search.
Concept Card:
Topic: Binary Search on ascending sorted array [3, 8, 12, 17, 23, 31, 38, 42, 56], target 31.
Reference Trace:
- Iteration 1: low = 0, high = 8, mid = 4, array[4] = 23 -> 31 is greater, set low = 5
- Iteration 2: low = 5, high = 8, mid = 6, array[6] = 38 -> 31 is smaller, set high = 5
- Iteration 3: low = 5, high = 5, mid = 5, array[5] = 31 -> Target found at index 5

Current state:
- Turn Count: ${currentState.turnCount} / 3
- Hints Used: ${currentState.hintsUsed} / 2
- Clarification Used: ${currentState.clarificationUsed}

Learner message: "${message}"

Task: Provide a Socratic guiding question or hint targeting the learner's missing step without giving away the answer. Do not reveal the full solution. Keep it concise and pedagogical.`
              }
            ]
          }
        ],
        generationConfig: {
          responseMimeType: "application/json",
          temperature: 0.2
        }
      };

      let success = false;
      for (const modelName of modelsToTry) {
        const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent`;
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 9000); // 9s timeout

        try {
          const res = await fetch(`${geminiUrl}?key=${apiKey}`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json"
            },
            body: JSON.stringify(promptPayload),
            signal: controller.signal
          });

          clearTimeout(timeoutId);

          if (!res.ok) {
            console.error(`Gemini API error with model ${modelName}: HTTP ${res.status} ${res.statusText}`);
            continue;
          }

          const data = await res.json();
          const candidateText = data.candidates?.[0]?.content?.parts?.[0]?.text;
          if (candidateText) {
            try {
              const parsed = JSON.parse(candidateText);
              assistantMessage = parsed.assistantMessage || candidateText;
            } catch {
              assistantMessage = candidateText;
            }
            success = true;
            break;
          }
        } catch (fetchErr: unknown) {
          clearTimeout(timeoutId);
          const errMsg = fetchErr instanceof Error ? fetchErr.message : String(fetchErr);
          console.error(`Gemini fetch exception with model ${modelName}: ${errMsg}`);
        }
      }

      if (!success) {
        isFallback = true;
        assistantMessage = `[Fallback Mode - AI Provider Unavailable] Hint ${currentState.hintsUsed}: Let's check Iteration 1. With low = 0 and high = 8, what is mid and array[mid]?`;
      }
    }

    currentState.history = [
      ...newHistory,
      { role: "assistant", content: assistantMessage, timestamp: Date.now() }
    ];

    const responsePayload: TutorResponse = {
      message: assistantMessage,
      state: currentState,
      runComplete: false,
      isFallback
    };

    return NextResponse.json(responsePayload);
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Internal Server Error";
    console.error("Tutor API error:", errorMessage);
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
}
