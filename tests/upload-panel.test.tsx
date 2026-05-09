import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { UploadPanel } from "@/components/UploadPanel";

describe("UploadPanel", () => {
  it("calls onFileSelected when a user selects an image", async () => {
    const onFileSelected = vi.fn();
    render(<UploadPanel disabled={false} error={null} onFileSelected={onFileSelected} onReset={vi.fn()} />);

    const input = screen.getByLabelText("选择图片");
    const file = new File(["image"], "forest.png", { type: "image/png" });
    await userEvent.upload(input, file);

    expect(onFileSelected).toHaveBeenCalledWith(file);
  });

  it("shows errors and a reset action", async () => {
    const onReset = vi.fn();
    render(<UploadPanel disabled={false} error="生成失败" onFileSelected={vi.fn()} onReset={onReset} />);

    expect(screen.getByText("生成失败")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "重新开始" }));
    expect(onReset).toHaveBeenCalledOnce();
  });
});
