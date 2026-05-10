import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { StatusRail } from "@/components/StatusRail";
import type { FlowStatus } from "@/lib/types";

const statuses: Array<{ status: FlowStatus; label: string; helper: string }> = [
  { status: "idle", label: "上传", helper: "等待照片" },
  { status: "processing", label: "显影", helper: "生成风格" },
  { status: "complete", label: "切换", helper: "对比结果" },
  { status: "error", label: "修复", helper: "重试流程" },
];

describe("StatusRail", () => {
  it.each(statuses)("announces and marks the active $status step", ({ status, label, helper }) => {
    render(<StatusRail status={status} message="正在更新胶片" />);

    const liveRegions = screen.getAllByRole("status");
    expect(liveRegions).toHaveLength(1);
    expect(liveRegions[0]).toHaveTextContent(label);
    expect(liveRegions[0]).toHaveTextContent(helper);
    expect(liveRegions[0]).toHaveTextContent("正在更新胶片");

    const activeStep = screen.getByText(label).closest(".status-step");
    expect(activeStep).toHaveAttribute("aria-current", "step");

    for (const inactiveStep of statuses.filter((step) => step.status !== status)) {
      const step = screen.getByText(inactiveStep.label).closest(".status-step");
      expect(step).not.toHaveAttribute("aria-current");
    }
  });

  it("omits empty message text from the live status", () => {
    render(<StatusRail status="idle" message={null} />);

    const liveRegion = screen.getByRole("status");
    expect(liveRegion).toHaveTextContent("上传：等待照片");
  });

  it("renders the generated palette swatches when available", () => {
    render(<StatusRail status="complete" message="完成" palette={["#10170f", "#d99a45"]} />);

    expect(screen.getByLabelText("本次调色板")).toBeInTheDocument();
    expect(screen.getByLabelText("调色 #10170f")).toHaveStyle({ backgroundColor: "#10170f" });
    expect(screen.getByLabelText("调色 #d99a45")).toHaveStyle({ backgroundColor: "#d99a45" });
  });
});
