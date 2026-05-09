import { describe, expect, it } from "vitest";
import { MAX_IMAGE_BYTES, validateImageFile } from "@/lib/image";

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
