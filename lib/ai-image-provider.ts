import "server-only";

import { createMockStyledSvgDataUrl } from "./style-transfer-server";
import type { StyleTransferResponse } from "./types";

const DEFAULT_PALETTE = ["#10170f", "#31412a", "#7f945f", "#d99a45", "#fff2cf"];
const DASHSCOPE_ENDPOINT = "https://dashscope.aliyuncs.com/api/v1/services/aigc/multimodal-generation/generation";
const DEFAULT_DASHSCOPE_MODEL = "qwen-image-2.0-pro";
const DEFAULT_TIMEOUT_MS = 120_000;

const STYLE_PROMPT = [
  "把这张真实照片轻度改绘成清新田园日系手绘动画电影画面，像对原片做手绘化处理，不要重新创作场景。",
  "严格保留原图人物身份、五官气质、人物数量、姿势动作、手部状态、服装轮廓、随身物品、主体位置、镜头角度和取景比例。",
  "严格保留原图背景结构和物体关系；城市、桥、河流、栏杆、树木、天空等只做动画化，不要替换成花海、森林、草地或幻想场景。",
  "不得新增原图没有的物品或动作，尤其不要添加手拿花、花束、草帽、宠物、额外人物、装饰道具或可读文字。",
  "只做风格转换：干净细线描边，大面积平涂，柔和赛璐璐阴影，清透低饱和色彩，少量手绘纸感纹理。",
  "不要过度美颜、换脸、改衣服、改变年龄体型、夸张五官、改变构图、电影胶片噪点、暗沉色调、水印、logo、畸形手指。"
].join("\n");

type DashScopeImageContent = {
  image?: unknown;
};

type DashScopeResponse = {
  output?: {
    choices?: Array<{
      message?: {
        content?: DashScopeImageContent[];
      };
    }>;
  };
  code?: string;
  message?: string;
};

export async function generateStyledImage(imageDataUrl: string): Promise<StyleTransferResponse> {
  if (shouldUseDashScope()) {
    return generateWithDashScope(imageDataUrl);
  }

  return {
    styledImageUrl: createMockStyledSvgDataUrl(imageDataUrl),
    palette: DEFAULT_PALETTE,
    message: "幻想胶片版已生成。"
  };
}

async function generateWithDashScope(imageDataUrl: string): Promise<StyleTransferResponse> {
  const apiKey = process.env.DASHSCOPE_API_KEY;
  if (!apiKey) {
    throw new Error("缺少 DASHSCOPE_API_KEY，请在 .env.local 中配置。");
  }

  const endpoint = process.env.DASHSCOPE_ENDPOINT ?? DASHSCOPE_ENDPOINT;
  const model = process.env.DASHSCOPE_IMAGE_MODEL ?? DEFAULT_DASHSCOPE_MODEL;
  const timeoutMs = Number(process.env.DASHSCOPE_TIMEOUT_MS ?? DEFAULT_TIMEOUT_MS);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), Number.isFinite(timeoutMs) ? timeoutMs : DEFAULT_TIMEOUT_MS);

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(createDashScopeRequestBody(model, imageDataUrl)),
      signal: controller.signal
    });

    const payload = await readDashScopePayload(response);
    if (!response.ok) {
      throw new Error(formatDashScopeError(payload, response.status));
    }

    return {
      styledImageUrl: extractDashScopeImageUrl(payload),
      palette: DEFAULT_PALETTE,
      message: "真实 AI 幻想胶片版已生成。"
    };
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new Error("DashScope 图像生成超时，请稍后重试。");
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

function shouldUseDashScope() {
  const provider = process.env.AI_PROVIDER?.trim().toLowerCase();
  if (provider === "mock") {
    return false;
  }
  return provider === "dashscope" || (!provider && Boolean(process.env.DASHSCOPE_API_KEY));
}

function createDashScopeRequestBody(model: string, imageDataUrl: string) {
  return {
    model,
    input: {
      messages: [
        {
          role: "user",
          content: [
            { image: imageDataUrl },
            { text: STYLE_PROMPT }
          ]
        }
      ]
    },
    parameters: withOptionalImageSize({
      n: 1,
      negative_prompt: "新增物品、手拿花、花束、草帽、花海、森林替换、额外人物、宠物、换衣服、换脸、文字、水印、logo、现成 IP 角色、过度锐化、畸变",
      prompt_extend: process.env.DASHSCOPE_PROMPT_EXTEND === "true",
      watermark: false
    })
  };
}

function withOptionalImageSize(parameters: Record<string, unknown>) {
  if (process.env.DASHSCOPE_IMAGE_SIZE) {
    return { ...parameters, size: process.env.DASHSCOPE_IMAGE_SIZE };
  }

  return parameters;
}

async function readDashScopePayload(response: Response): Promise<DashScopeResponse> {
  try {
    return await response.json() as DashScopeResponse;
  } catch {
    return {};
  }
}

function extractDashScopeImageUrl(payload: DashScopeResponse): string {
  const content = payload.output?.choices?.[0]?.message?.content ?? [];
  const imageUrl = content.find((item) => typeof item.image === "string")?.image;

  if (typeof imageUrl !== "string" || !imageUrl) {
    throw new Error("DashScope 没有返回图片结果。");
  }

  return imageUrl;
}

function formatDashScopeError(payload: DashScopeResponse, status: number) {
  const code = payload.code ? `${payload.code}: ` : "";
  const message = payload.message ?? "未知错误";
  return `DashScope 请求失败（HTTP ${status}）：${code}${message}`;
}
