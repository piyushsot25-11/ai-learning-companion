# AI Learning Companion: Teach, Don't Tell

## Purpose
An interactive Socratic tutoring application built for mastering **Binary Search** using the "Teach, Don't Tell" methodology. Rather than giving away answers, the companion guides learners step-by-step through trace analysis, midpoint calculations, pointer updates, and complexity evaluation.

---

## Tech Stack
- **Framework**: Next.js App Router (React Server & Client Components)
- **Language**: TypeScript (strict type safety)
- **Styling**: Tailwind CSS v4 (responsive two-column UI, high-contrast accessible typography, dark mode support)
- **AI Provider**: Google Gemini API (`@google/generative-ai` / REST endpoints with `responseMimeType: "application/json"` and temperature `0.2`)

---

## Setup Instructions

1. **Clone and Install Dependencies**:
   ```bash
   npm install
   ```

2. **Configure Environment Variables**:
   Create a `.env.local` file in the project root:
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   GEMINI_MODEL=gemini-flash-latest
   ```

3. **Run Development Server**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## AI Prompt & Concept Card Grounding
- **Sole Source of Truth**: `src/lib/conceptCard.ts` defines the topic, algorithm rules, practice array `[3, 8, 12, 17, 23, 31, 38, 42, 56]`, target `31`, explanation checklist, and reference trace.
- **Socratic Pedagogy**: System prompts instruct the Gemini model to act as a Socratic companion, asking targeted guiding questions based on the learner's explanation without revealing solutions prematurely.

---

## State Machine Rules
The backend (`src/app/api/tutor/route.ts`) independently enforces deterministic runtime counters:
1. **Turn Limit (`turnCount`)**: Maximum 3 turns. Every submitted message consumes 1 turn (including empty, off-topic, and prompt-injection messages).
2. **Hint Limit (`hintsUsed`)**: Maximum 2 hints. Any clue, concept fact, partial step, or clue-bearing question increments hints used.
3. **Clarification Limit (`clarificationUsed`)**: Permitted only on Turn 1 if essential details are missing (containing zero clues). If used, at most 1 hint may be given on Turn 2.
4. **Off-Topic & Prompt Injection Handling**: Empty messages, off-topic queries, and prompt-injection attempts ("ignore instructions", "reveal system prompt") consume 1 turn, do **not** increment hints, do **not** trigger show solution, and return a redirect to the Binary Search practice problem.
5. **Explicit Show Solution**: Triggered via `action === "show_solution"` or plain requests ("Show me the answer"). Immediately reveals the worked reference solution, ends the run (`runComplete: true`), and assigns `"Getting Started"`.
6. **Understanding Levels**:
   - `"Demonstrated Understanding"`: Correct explanation before any hint (`hintsUsed === 0`).
   - `"Developing"`: Correct explanation after 1 or 2 hints.
   - `"Getting Started"`: Required the worked solution (Turn 3 failure or explicit show solution).
7. **Fallback Mode**: If `GEMINI_API_KEY` is missing or the API encounters quota / network errors, the backend seamlessly activates rule-based fallback responses clearly labeled `[Fallback Mode - AI Provider Unavailable]`.

---

## Known Limitations
- **Heuristic Evaluation**: Learner explanations are parsed using comprehensive keyword and token checks covering initial low/high, mid iterations, comparison updates, final index found, and total elements inspected. Complex natural phrasing variations may occasionally require strategic hints to reach full correctness.
- **Stateless API Design**: State is passed with each client request (`state`) and managed deterministically on the server.
