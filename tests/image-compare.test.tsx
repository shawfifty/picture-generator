import { fireEvent, render, screen } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { join } from "node:path";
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

  it("disables native image dragging so clicking stays focused on the toggle", () => {
    render(<ImageCompare originalImageUrl={original} styledImageUrl={styled} status="complete" />);

    expect(screen.getByAltText("原图预览")).toHaveAttribute("draggable", "false");
    expect(screen.getByAltText("幻想胶片版预览")).toHaveAttribute("draggable", "false");
  });

  it("renders a tail-star trail layer for hover and click transitions", () => {
    render(<ImageCompare originalImageUrl={original} styledImageUrl={styled} status="complete" />);
    const toggle = screen.getByRole("button", { name: "点击切换原图和幻想胶片版" });

    expect(toggle.querySelector(".star-trail-field")).toBeInTheDocument();
    expect(toggle.querySelectorAll(".tail-star")).toHaveLength(5);
  });

  it("offers the styled image as a download after generation", () => {
    render(<ImageCompare originalImageUrl={original} styledImageUrl={styled} status="complete" />);

    expect(screen.getByRole("link", { name: "下载幻想胶片版" })).toHaveAttribute("href", styled);
    expect(screen.getByRole("link", { name: "下载幻想胶片版" })).toHaveAttribute("download", "forest-projector-styled.svg");
  });

  it("clicks the image once to toggle between original and styled previews with an animation pulse", () => {
    render(<ImageCompare originalImageUrl={original} styledImageUrl={styled} status="complete" />);
    const toggle = screen.getByRole("button", { name: "点击切换原图和幻想胶片版" });

    expect(toggle).toHaveAttribute("aria-pressed", "false");
    expect(toggle).toHaveAttribute("data-mode", "original");
    expect(toggle).toHaveAttribute("data-transition-id", "0");
    expect(screen.getByText("当前：原图")).toBeInTheDocument();

    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-pressed", "true");
    expect(toggle).toHaveAttribute("data-mode", "styled");
    expect(toggle).toHaveAttribute("data-transition-id", "1");
    expect(screen.getByText("当前：幻想胶片版")).toBeInTheDocument();

    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-pressed", "false");
    expect(toggle).toHaveAttribute("data-mode", "original");
    expect(toggle).toHaveAttribute("data-transition-id", "2");
  });

  it("keeps the uploaded image aspect ratio available to the preview frame", () => {
    render(<ImageCompare originalImageUrl={original} styledImageUrl={styled} status="complete" />);
    const frame = screen.getByRole("button", { name: "点击切换原图和幻想胶片版" });
    const originalPreview = screen.getByAltText("原图预览") as HTMLImageElement;

    Object.defineProperty(originalPreview, "naturalWidth", { configurable: true, value: 1080 });
    Object.defineProperty(originalPreview, "naturalHeight", { configurable: true, value: 1440 });
    fireEvent.load(originalPreview);

    expect(frame.style.getPropertyValue("--compare-aspect-ratio")).toBe("0.75");
  });

  it("uses contained image fitting so portrait uploads are not cropped", () => {
    const css = readFileSync(join(process.cwd(), "app/globals.css"), "utf8");

    expect(css).toMatch(/\.compare-image\s*\{[\s\S]*?object-fit:\s*contain;/);
    expect(css).not.toMatch(/\.compare-image\s*\{[\s\S]*?object-fit:\s*cover;/);
  });

  it("defines hover glow, sliding reveal, and tail-star animation styles", () => {
    const css = readFileSync(join(process.cwd(), "app/globals.css"), "utf8");

    expect(css).toContain(".compare-frame.is-clickable:hover");
    expect(css).toContain("@keyframes tail-star-flight");
    expect(css).toMatch(/\.compare-layer\s*\{[\s\S]*?clip-path:\s*inset\(0 100% 0 0\);/);
    expect(css).toMatch(/\.compare-frame\.is-showing-styled \.compare-layer\s*\{[\s\S]*?clip-path:\s*inset\(0\);/);
  });
});
