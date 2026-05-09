import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { ImageCompare } from "@/components/ImageCompare";

const original = "data:image/png;base64,original";
const styled = "data:image/svg+xml;base64,styled";

describe("ImageCompare", () => {
  it("renders an empty state before upload", () => {
    render(<ImageCompare originalImageUrl={null} styledImageUrl={null} status="idle" />);
    expect(screen.getByText("等待第一张照片")).toBeInTheDocument();
  });

  it("renders original and styled images when complete", () => {
    render(<ImageCompare originalImageUrl={original} styledImageUrl={styled} status="complete" />);
    expect(screen.getByAltText("原图预览")).toHaveAttribute("src", original);
    expect(screen.getByAltText("幻想胶片版预览")).toHaveAttribute("src", styled);
  });

  it("lets users switch the reveal amount", async () => {
    render(<ImageCompare originalImageUrl={original} styledImageUrl={styled} status="complete" />);
    const range = screen.getByLabelText("切换原图和幻想胶片版比例");
    await userEvent.clear(range);
    await userEvent.type(range, "25");
    expect(range).toHaveValue("25");
  });
});
