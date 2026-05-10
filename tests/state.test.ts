import { describe, expect, it } from "vitest";
import { initialFlowState, reduceFlow } from "@/lib/state";

describe("reduceFlow", () => {
  it("moves from idle to processing with an original preview", () => {
    const state = reduceFlow(initialFlowState, { type: "PROCESS", originalImageUrl: "data:image/png;base64,abc" });
    expect(state.status).toBe("processing");
    expect(state.originalImageUrl).toBe("data:image/png;base64,abc");
    expect(state.error).toBeNull();
  });

  it("moves to complete with a styled preview and palette", () => {
    const processing = reduceFlow(initialFlowState, { type: "PROCESS", originalImageUrl: "original" });
    const complete = reduceFlow(processing, {
      type: "COMPLETE",
      styledImageUrl: "styled",
      palette: ["#10170f", "#d99a45"],
      message: "完成"
    });
    expect(complete.status).toBe("complete");
    expect(complete.styledImageUrl).toBe("styled");
    expect(complete.palette).toEqual(["#10170f", "#d99a45"]);
    expect(complete.message).toBe("完成");
  });

  it("preserves original preview when an error happens", () => {
    const processing = reduceFlow(initialFlowState, { type: "PROCESS", originalImageUrl: "original" });
    const error = reduceFlow(processing, { type: "ERROR", message: "生成失败" });
    expect(error.status).toBe("error");
    expect(error.originalImageUrl).toBe("original");
    expect(error.error).toBe("生成失败");
  });

  it("resets to idle", () => {
    const processing = reduceFlow(initialFlowState, { type: "PROCESS", originalImageUrl: "original" });
    expect(reduceFlow(processing, { type: "RESET" })).toEqual(initialFlowState);
  });
});
