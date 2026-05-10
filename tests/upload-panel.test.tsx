import { createEvent, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { UploadPanel } from "@/components/UploadPanel";

function getDropZone() {
  return screen.getByText("拖入图片，或点击选择").closest("label") as HTMLLabelElement;
}

describe("UploadPanel", () => {
  it("calls onUseSample when users choose the built-in demo image", async () => {
    const onUseSample = vi.fn();
    render(
      <UploadPanel
        disabled={false}
        error={null}
        onFileSelected={vi.fn()}
        onReset={vi.fn()}
        onUseSample={onUseSample}
      />
    );

    await userEvent.click(screen.getByRole("button", { name: "使用示例图片" }));

    expect(onUseSample).toHaveBeenCalledOnce();
  });

  it("disables the demo image action while processing", () => {
    render(
      <UploadPanel disabled error={null} onFileSelected={vi.fn()} onReset={vi.fn()} onUseSample={vi.fn()} />
    );

    expect(screen.getByRole("button", { name: "使用示例图片" })).toBeDisabled();
  });

  it("calls onFileSelected when a user selects an image", async () => {
    const onFileSelected = vi.fn();
    render(<UploadPanel disabled={false} error={null} onFileSelected={onFileSelected} onReset={vi.fn()} />);

    const input = screen.getByLabelText("选择图片");
    const file = new File(["image"], "forest.png", { type: "image/png" });
    await userEvent.upload(input, file);

    expect(onFileSelected).toHaveBeenCalledWith(file);
  });

  it("calls onFileSelected when a user drops an image", () => {
    const onFileSelected = vi.fn();
    render(<UploadPanel disabled={false} error={null} onFileSelected={onFileSelected} onReset={vi.fn()} />);

    const file = new File(["image"], "forest.png", { type: "image/png" });
    fireEvent.drop(getDropZone(), { dataTransfer: { files: [file] } });

    expect(onFileSelected).toHaveBeenCalledWith(file);
  });

  it("does not call onFileSelected when disabled users select or drop images", async () => {
    const onFileSelected = vi.fn();
    render(<UploadPanel disabled error={null} onFileSelected={onFileSelected} onReset={vi.fn()} />);

    const input = screen.getByLabelText("选择图片");
    const file = new File(["image"], "forest.png", { type: "image/png" });
    await userEvent.upload(input, file);
    fireEvent.drop(getDropZone(), { dataTransfer: { files: [file] } });

    expect(onFileSelected).not.toHaveBeenCalled();
  });

  it("does not show drag affordance while disabled", () => {
    render(<UploadPanel disabled error={null} onFileSelected={vi.fn()} onReset={vi.fn()} />);

    const dropZone = getDropZone();
    fireEvent.dragEnter(dropZone);
    fireEvent.dragOver(dropZone);

    expect(dropZone).not.toHaveClass("is-dragging");
  });

  it("prevents default browser handling for disabled dragover and drop", () => {
    render(<UploadPanel disabled error={null} onFileSelected={vi.fn()} onReset={vi.fn()} />);

    const file = new File(["image"], "forest.png", { type: "image/png" });
    const dropZone = getDropZone();

    expect(fireEvent.dragOver(dropZone)).toBe(false);
    expect(fireEvent.drop(dropZone, { dataTransfer: { files: [file] } })).toBe(false);
  });

  it("keeps drag affordance when leaving for a child element", () => {
    render(<UploadPanel disabled={false} error={null} onFileSelected={vi.fn()} onReset={vi.fn()} />);

    const dropZone = getDropZone();
    const child = screen.getByText("Drop image into the projector");
    fireEvent.dragEnter(dropZone);
    const dragLeave = createEvent.dragLeave(dropZone);
    Object.defineProperty(dragLeave, "relatedTarget", { value: child });
    fireEvent(dropZone, dragLeave);

    expect(dropZone).toHaveClass("is-dragging");
  });

  it("shows errors and a reset action", async () => {
    const onReset = vi.fn();
    render(<UploadPanel disabled={false} error="生成失败" onFileSelected={vi.fn()} onReset={onReset} />);

    expect(screen.getByText("生成失败")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "重新开始" }));
    expect(onReset).toHaveBeenCalledOnce();
  });

  it("associates helper and error text with the input", () => {
    render(<UploadPanel disabled={false} error="生成失败" onFileSelected={vi.fn()} onReset={vi.fn()} />);

    const input = screen.getByLabelText("选择图片");
    const helper = screen.getByText("支持 PNG、JPEG、WebP，最大 8MB。");
    const error = screen.getByRole("alert");
    const describedBy = input.getAttribute("aria-describedby") ?? "";

    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(describedBy).toContain(helper.id);
    expect(describedBy).toContain(error.id);
    expect(input).toHaveAccessibleDescription("支持 PNG、JPEG、WebP，最大 8MB。 生成失败");
  });

  it("renders the input before the drop zone and styles the focused input sibling", () => {
    render(<UploadPanel disabled={false} error={null} onFileSelected={vi.fn()} onReset={vi.fn()} />);

    const input = screen.getByLabelText("选择图片");
    expect(input.nextElementSibling).toHaveClass("drop-zone");

    const css = readFileSync(join(process.cwd(), "app/globals.css"), "utf8");
    expect(css).toContain(".sr-only:focus-visible + .drop-zone");
  });

  it("does not apply hover lift styles to disabled drop zones", () => {
    const css = readFileSync(join(process.cwd(), "app/globals.css"), "utf8");

    expect(css).toContain(".drop-zone:not(.is-disabled):hover");
    expect(css).not.toContain(".drop-zone:hover,");
  });
});
