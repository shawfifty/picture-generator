import { afterEach, describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));

import {
  MAX_IMAGE_BYTES,
  readFileAsDataUrl,
  requestStyleTransfer,
  validateImageFile
} from "@/lib/image";
import { createMockStyledSvgDataUrl } from "@/lib/style-transfer-server";

function makeFile(name: string, type: string, size: number) {
  return new File([new Uint8Array(size)], name, { type });
}

describe("validateImageFile", () => {
  it("accepts supported images below the size limit", () => {
    const result = validateImageFile(makeFile("forest.png", "image/png", 1024));
    expect(result.ok).toBe(true);
  });

  it("rejects unsupported file types", () => {
    const result = validateImageFile(makeFile("notes.txt", "text/plain", 1024));
    expect(result).toEqual({ ok: false, message: "请上传 PNG、JPEG 或 WebP 图片。" });
  });

  it("rejects images above the size limit", () => {
    const result = validateImageFile(makeFile("huge.jpg", "image/jpeg", MAX_IMAGE_BYTES + 1));
    expect(result).toEqual({ ok: false, message: "图片不能超过 8MB，请换一张更小的图片。" });
  });
});

describe("readFileAsDataUrl", () => {
  it("reads a file as a data URL", async () => {
    const result = await readFileAsDataUrl(new File(["forest"], "forest.png", { type: "image/png" }));

    expect(result).toMatch(/^data:image\/png;base64,/);
  });
});

describe("requestStyleTransfer", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("sends image data to the style transfer endpoint as JSON", async () => {
    const payload = {
      styledImageUrl: "data:image/png;base64,styled",
      palette: ["#123456"],
      message: "完成"
    };
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(payload));
    vi.stubGlobal("fetch", fetchMock);

    await requestStyleTransfer("data:image/png;base64,original");

    expect(fetchMock).toHaveBeenCalledWith("/api/style-transfer", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ imageDataUrl: "data:image/png;base64,original" })
    });
  });

  it("returns a valid style transfer payload", async () => {
    const payload = {
      styledImageUrl: "data:image/png;base64,styled",
      palette: ["#123456", "#abcdef"],
      message: "完成"
    };
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse(payload)));

    await expect(requestStyleTransfer("original")).resolves.toEqual(payload);
  });

  it("throws when the style transfer response is not OK", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(null, { status: 500 })));

    await expect(requestStyleTransfer("original")).rejects.toThrow("幻想胶片版生成失败，请稍后重试。");
  });

  it("throws when the style transfer response payload is malformed", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(jsonResponse({ styledImageUrl: "styled", palette: ["#123456"] }))
    );

    await expect(requestStyleTransfer("original")).rejects.toThrow("幻想胶片版生成失败，请稍后重试。");
  });
});

describe("createMockStyledSvgDataUrl", () => {
  it("wraps the original image in an SVG data URL", () => {
    const result = createMockStyledSvgDataUrl("data:image/png;base64,abc");
    expect(result.startsWith("data:image/svg+xml;base64,")).toBe(true);

    const encoded = result.replace("data:image/svg+xml;base64,", "");
    const decoded = Buffer.from(encoded, "base64").toString("utf8");
    expect(decoded).toContain("data:image/png;base64,abc");
    expect(decoded).toContain("feColorMatrix");
    expect(decoded).toContain("filmGrain");
  });

  it("escapes image data before embedding it in the SVG", () => {
    const result = createMockStyledSvgDataUrl('data:image/png;base64,"<&>');
    const encoded = result.replace("data:image/svg+xml;base64,", "");
    const decoded = Buffer.from(encoded, "base64").toString("utf8");

    expect(decoded).toContain("data:image/png;base64,&quot;&lt;&amp;&gt;");
    expect(decoded).not.toContain('href="data:image/png;base64,"<&>"');
  });
});

function jsonResponse(body: unknown) {
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: { "Content-Type": "application/json" }
  });
}
