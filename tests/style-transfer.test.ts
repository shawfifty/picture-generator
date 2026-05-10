import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));

import { POST } from "@/app/api/style-transfer/route";
import { MAX_IMAGE_BYTES } from "@/lib/image";

const VALIDATION_ERROR = { message: "请提供有效的图片数据。" };
const originalEnv = { ...process.env };

beforeEach(() => {
  process.env.AI_PROVIDER = "mock";
});

afterEach(() => {
  process.env = { ...originalEnv };
});

describe("POST /api/style-transfer", () => {
  it("returns a mock styled image response for image data URLs", async () => {
    const response = await POST(jsonRequest({ imageDataUrl: "data:image/png;base64,abcd" }));
    const payload = await response.json();

    expect(response.status).toBe(200);
    expect(payload).toMatchObject({
      styledImageUrl: expect.stringMatching(/^data:image\/svg\+xml;base64,/),
      palette: ["#10170f", "#31412a", "#7f945f", "#d99a45", "#fff2cf"],
      message: "幻想胶片版已生成。"
    });
  });

  it("rejects missing or invalid image data URLs", async () => {
    const response = await POST(jsonRequest({ imageDataUrl: "not-image-data" }));
    const payload = await response.json();

    expect(response.status).toBe(400);
    expect(payload).toEqual(VALIDATION_ERROR);
  });

  it("rejects malformed JSON as a validation error", async () => {
    const response = await POST(
      new Request("http://localhost/api/style-transfer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{"
      })
    );
    const payload = await response.json();

    expect(response.status).toBe(400);
    expect(payload).toEqual(VALIDATION_ERROR);
  });

  it("rejects unsupported image data URL MIME types", async () => {
    const response = await POST(jsonRequest({ imageDataUrl: "data:image/svg+xml;base64,PHN2Zy8+" }));
    const payload = await response.json();

    expect(response.status).toBe(400);
    expect(payload).toEqual(VALIDATION_ERROR);
  });

  it("rejects structurally invalid base64 image data URLs", async () => {
    const response = await POST(jsonRequest({ imageDataUrl: "data:image/png;base64,a" }));
    const payload = await response.json();

    expect(response.status).toBe(400);
    expect(payload).toEqual(VALIDATION_ERROR);
  });

  it("rejects image data URLs above the byte limit", async () => {
    const oversizedPayload = Buffer.alloc(MAX_IMAGE_BYTES + 1).toString("base64");
    const response = await POST(jsonRequest({ imageDataUrl: `data:image/png;base64,${oversizedPayload}` }));
    const payload = await response.json();

    expect(response.status).toBe(400);
    expect(payload).toEqual(VALIDATION_ERROR);
  });
});

function jsonRequest(body: unknown): Request {
  return new Request("http://localhost/api/style-transfer", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });
}
