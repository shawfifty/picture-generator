import type { FlowState } from "./types";

export const initialFlowState: FlowState = {
  status: "idle",
  originalImageUrl: null,
  styledImageUrl: null,
  palette: [],
  message: null,
  error: null
};

type FlowAction =
  | { type: "PROCESS"; originalImageUrl: string }
  | { type: "COMPLETE"; styledImageUrl: string; palette: string[]; message: string }
  | { type: "ERROR"; message: string }
  | { type: "RESET" };

export function reduceFlow(state: FlowState, action: FlowAction): FlowState {
  switch (action.type) {
    case "PROCESS":
      return {
        status: "processing",
        originalImageUrl: action.originalImageUrl,
        styledImageUrl: null,
        palette: [],
        message: "森林放映机正在调色。",
        error: null
      };
    case "COMPLETE":
      return {
        ...state,
        status: "complete",
        styledImageUrl: action.styledImageUrl,
        palette: action.palette,
        message: action.message,
        error: null
      };
    case "ERROR":
      return {
        ...state,
        status: "error",
        message: null,
        error: action.message
      };
    case "RESET":
      return initialFlowState;
    default:
      return assertNever(action);
  }
}

function assertNever(value: never): never {
  throw new Error(`Unhandled flow action: ${JSON.stringify(value)}`);
}
