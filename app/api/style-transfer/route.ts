import { NextResponse } from "next/server";
import { MAX_IMAGE_BYTES, SUPPORTED_IMAGE_TYPES } from "@/lib/image";
import { createMockStyledSvgDataUrl } from "@/lib/style-transfer-server";
import type { StyleTransferResponse } from "@/lib/types";

export const runtime = "nodejs";

const VALIDATION_ERROR = { message: "请提供有效的图片数据。" };
const GENERATION_ERROR = { message: "森林放映机暂时卡住了，请重试。" };
const IMAGE_DATA_URL_PATTERN = /^data:([^;,]+);base64,([A-Za-z0-9+/]+={0,2})$/;
const BASE64_CHARS_PATTERN = /^[A-Za-z0-9+/]+$/;

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(VALIDATION_ERROR, { status: 400 });
  }

  const imageDataUrl = getValidImageDataUrl(body);
  if (!imageDataUrl) {
    return NextResponse.json(VALIDATION_ERROR, { status: 400 });
  }

  try {
    const payload: StyleTransferResponse = {
      styledImageUrl: createMockStyledSvgDataUrl(imageDataUrl),
      palette: ["#10170f", "#31412a", "#7f945f", "#d99a45", "#fff2cf"],
      message: "幻想胶片版已生成。"
    };

    return NextResponse.json(payload);
  } catch {
    return NextResponse.json(GENERATION_ERROR, { status: 500 });
  }
}

function getValidImageDataUrl(body: unknown): string | null {
  if (typeof body !== "object" || body === null || !("imageDataUrl" in body)) {
    return null;
  }

  const imageDataUrl = (body as { imageDataUrl?: unknown }).imageDataUrl;
  if (typeof imageDataUrl !== "string") {
    return null;
  }

  const match = IMAGE_DATA_URL_PATTERN.exec(imageDataUrl);
  if (!match) {
    return null;
  }

  const [, mimeType, base64Payload] = match;
  if (!SUPPORTED_IMAGE_TYPES.includes(mimeType)) {
    return null;
  }

  if (!isValidBase64Payload(base64Payload)) {
    return null;
  }

  if (getApproximateDecodedByteSize(base64Payload) > MAX_IMAGE_BYTES) {
    return null;
  }

  return imageDataUrl;
}

function isValidBase64Payload(base64Payload: string): boolean {
  if (base64Payload.length === 0 || base64Payload.length % 4 !== 0) {
    return false;
  }

  const paddingMatch = /={1,2}$/.exec(base64Payload);
  const paddingLength = paddingMatch?.[0].length ?? 0;
  const unpaddedPayload = paddingLength > 0 ? base64Payload.slice(0, -paddingLength) : base64Payload;

  return unpaddedPayload.length > 0 && !unpaddedPayload.includes("=") && BASE64_CHARS_PATTERN.test(unpaddedPayload);
}

function getApproximateDecodedByteSize(base64Payload: string): number {
  const padding = base64Payload.endsWith("==") ? 2 : base64Payload.endsWith("=") ? 1 : 0;
  return Math.floor((base64Payload.length * 3) / 4) - padding;
}
