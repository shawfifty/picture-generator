import type { FlowStatus } from "@/lib/types";

const steps: Array<{ status: FlowStatus; label: string; helper: string }> = [
  { status: "idle", label: "上传", helper: "等待照片" },
  { status: "processing", label: "显影", helper: "生成风格" },
  { status: "complete", label: "切换", helper: "对比结果" },
  { status: "error", label: "修复", helper: "重试流程" },
];

type StatusRailProps = {
  status: FlowStatus;
  message: string | null;
};

export function StatusRail({ status, message }: StatusRailProps) {
  return (
    <div className="status-rail" aria-live="polite">
      {steps.map((step) => (
        <div className={`status-step ${step.status === status ? "is-active" : ""}`} key={step.status}>
          <span className="status-dot" />
          <div>
            <strong>{step.label}</strong>
            <small>{step.helper}</small>
          </div>
        </div>
      ))}
      {message ? <p className="status-message">{message}</p> : null}
    </div>
  );
}
