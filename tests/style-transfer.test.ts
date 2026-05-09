import { describe, expect, it } from "vitest";
import { POST } from "@/app/api/style-transfer/route";

describe("POST /api/style-transfer", () => {
  it("returns a mock styled image response for image data URLs", async () => {
    const response = await POST(jsonRequest({ imageDataUrl: "data:image/png;base64,abc" }));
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
    expect(payload).toEqual({ message: "请提供有效的图片数据。" });
  });
});

function jsonRequest(body: unknown): Request {
  return new Request("http://localhost/api/style-transfer", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });
}
