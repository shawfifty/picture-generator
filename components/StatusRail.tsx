import type { FlowStatus } from "@/lib/types";

const stepContent = {
  idle: { label: "上传", helper: "等待照片" },
  processing: { label: "显影", helper: "生成风格" },
  complete: { label: "切换", helper: "对比结果" },
  error: { label: "修复", helper: "重试流程" },
} satisfies Record<FlowStatus, { label: string; helper: string }>;

const steps = Object.entries(stepContent) as Array<[FlowStatus, (typeof stepContent)[FlowStatus]]>;

type StatusRailProps = {
  status: FlowStatus;
  message: string | null;
  palette?: string[];
};

export function StatusRail({ status, message, palette = [] }: StatusRailProps) {
  const activeStep = stepContent[status];
  const liveStatus = message
    ? `${activeStep.label}：${activeStep.helper}。${message}`
    : `${activeStep.label}：${activeStep.helper}`;

  return (
    <div className="status-rail">
      <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {liveStatus}
      </p>
      {steps.map(([stepStatus, step]) => {
        const isActive = stepStatus === status;

        return (
          <div
            aria-current={isActive ? "step" : undefined}
            className={`status-step ${isActive ? "is-active" : ""}`}
            key={stepStatus}
          >
            <span className="status-dot" />
            <div>
              <strong>{step.label}</strong>
              <small>{step.helper}</small>
            </div>
          </div>
        );
      })}
      {message ? <p className="status-message">{message}</p> : null}
      {palette.length > 0 ? (
        <div className="palette-strip" aria-label="本次调色板">
          {palette.map((color) => (
            <span
              aria-label={`调色 ${color}`}
              className="palette-swatch"
              key={color}
              style={{ backgroundColor: color }}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}
