export type FlowStatus = "idle" | "processing" | "complete" | "error";

export type ValidationResult =
  | { ok: true }
  | { ok: false; message: string };

export type StyleTransferResponse = {
  styledImageUrl: string;
  palette: string[];
  message: string;
};

export type FlowState = {
  status: FlowStatus;
  originalImageUrl: string | null;
  styledImageUrl: string | null;
  palette: string[];
  message: string | null;
  error: string | null;
};
