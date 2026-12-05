export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  timestamp?: number;
}

export type UnderstandingLevel = 
  | "Demonstrated Understanding" 
  | "Developing" 
  | "Getting Started";

export interface TutorState {
  turnCount: number;      // max 3
  hintsUsed: number;      // max 2
  clarificationUsed: boolean; // permitted ONLY on turn 1 if essential details missing
  runComplete: boolean;
  understandingLevel?: UnderstandingLevel;
  summaryReason?: string;
  nextStep?: string;
  history: ChatMessage[];
}

export type TutorAction = "submit" | "show_solution";

export interface TutorRequest {
  message: string;
  action?: TutorAction;
  state?: Partial<TutorState>;
  history?: ChatMessage[];
}

export interface TutorResponse {
  message: string;
  state: TutorState;
  runComplete: boolean;
  understandingLevel?: UnderstandingLevel;
  summaryReason?: string;
  nextStep?: string;
  isFallback?: boolean;
}

export interface ConceptCardData {
  topic: string;
  algorithm: string;
  practiceProblem: {
    array: number[];
    target: number;
    requirements: string[];
  };
  referenceTrace: {
    iteration: number;
    low: number;
    high: number;
    mid: number;
    arrayMid: number;
    comparison: string;
    update: string;
  }[];
  finalResult: {
    foundIndex: number;
    middleElementsInspected: number;
    searchSuccessful: boolean;
  };
}
