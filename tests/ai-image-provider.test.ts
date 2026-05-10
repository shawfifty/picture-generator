import { afterEach, describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));

import { generateStyledImage } from "@/lib/ai-image-provider";

const originalEnv = { ...process.env };

afterEach(() => {
  vi.unstubAllGlobals();
  process.env = { ...originalEnv };
});

describe("generateStyledImage", () => {
  it("uses the local mock provider when AI_PROVIDER is mock", async () => {
    process.env.AI_PROVIDER = "mock";
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    const result = await generateStyledImage("data:image/png;base64,abcd");

    expect(fetchMock).not.toHaveBeenCalled();
    expect(result.styledImageUrl).toMatch(/^data:image\/svg\+xml;base64,/);
    expect(result.message).toBe("幻想胶片版已生成。");
  });

  it("calls DashScope Qwen-Image-Edit when a DashScope key is configured", async () => {
    process.env.AI_PROVIDER = "dashscope";
    process.env.DASHSCOPE_API_KEY = "test-key";
    process.env.DASHSCOPE_IMAGE_MODEL = "qwen-image-edit";
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({
      output: {
        choices: [
          {
            message: {
              content: [{ image: "https://dashscope-result.example/styled.png" }]
            }
          }
        ]
      }
    }));
    vi.stubGlobal("fetch", fetchMock);

    const result = await generateStyledImage("data:image/png;base64,abcd");
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    const body = JSON.parse(String(init.body));

    expect(url).toBe("https://dashscope.aliyuncs.com/api/v1/services/aigc/multimodal-generation/generation");
    expect(init.headers).toMatchObject({
      Authorization: "Bearer test-key",
      "Content-Type": "application/json"
    });
    expect(body.model).toBe("qwen-image-edit");
    expect(body.input.messages[0].content).toEqual([
      { image: "data:image/png;base64,abcd" },
      { text: expect.stringContaining("清新田园日系手绘动画电影画面") }
    ]);
    const prompt = body.input.messages[0].content[1].text;
    expect(prompt).toContain("不得新增原图没有的物品");
    expect(prompt).toContain("手拿花");
    expect(prompt).not.toContain("白裙、草帽、长发、花束、草叶等按原图自然保留");
    expect(body.parameters).toMatchObject({ n: 1, watermark: false, prompt_extend: false });
    expect(body.parameters.negative_prompt).toContain("花束");
    expect(body.parameters).not.toHaveProperty("size");
    expect(result).toMatchObject({
      styledImageUrl: "https://dashscope-result.example/styled.png",
      message: "真实 AI 幻想胶片版已生成。"
    });
  });

  it("allows overriding prompt extension and output size when needed", async () => {
    process.env.AI_PROVIDER = "dashscope";
    process.env.DASHSCOPE_API_KEY = "test-key";
    process.env.DASHSCOPE_PROMPT_EXTEND = "true";
    process.env.DASHSCOPE_IMAGE_SIZE = "768*1024";
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({
      output: {
        choices: [
          {
            message: {
              content: [{ image: "https://dashscope-result.example/portrait.png" }]
            }
          }
        ]
      }
    }));
    vi.stubGlobal("fetch", fetchMock);

    await generateStyledImage("data:image/png;base64,abcd");
    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    const body = JSON.parse(String(init.body));

    expect(body.parameters).toMatchObject({ prompt_extend: true, size: "768*1024" });
  });

  it("reports a provider error when DashScope returns no image", async () => {
    process.env.AI_PROVIDER = "dashscope";
    process.env.DASHSCOPE_API_KEY = "test-key";
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse({ output: { choices: [] } })));

    await expect(generateStyledImage("data:image/png;base64,abcd")).rejects.toThrow("DashScope 没有返回图片结果。");
  });
});

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" }
  });
}
