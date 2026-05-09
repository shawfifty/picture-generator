import type { StyleTransferResponse, ValidationResult } from "./types";

export const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
export const SUPPORTED_IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp"];
const STYLE_TRANSFER_ERROR_MESSAGE = "幻想胶片版生成失败，请稍后重试。";

export function validateImageFile(file: File): ValidationResult {
  if (!SUPPORTED_IMAGE_TYPES.includes(file.type)) {
    return { ok: false, message: "请上传 PNG、JPEG 或 WebP 图片。" };
  }

  if (file.size > MAX_IMAGE_BYTES) {
    return { ok: false, message: "图片不能超过 8MB，请换一张更小的图片。" };
  }

  return { ok: true };
}

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error("无法读取图片内容。"));
      }
    };
    reader.onerror = () => reject(new Error("读取图片失败，请重试。"));
    reader.readAsDataURL(file);
  });
}

export async function requestStyleTransfer(imageDataUrl: string): Promise<StyleTransferResponse> {
  const response = await fetch("/api/style-transfer", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ imageDataUrl })
  });

  if (!response.ok) {
    throw new Error(STYLE_TRANSFER_ERROR_MESSAGE);
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new Error(STYLE_TRANSFER_ERROR_MESSAGE);
  }

  if (!isStyleTransferResponse(payload)) {
    throw new Error(STYLE_TRANSFER_ERROR_MESSAGE);
  }

  return payload;
}

function isStyleTransferResponse(value: unknown): value is StyleTransferResponse {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const candidate = value as Partial<StyleTransferResponse>;
  return (
    typeof candidate.styledImageUrl === "string" &&
    typeof candidate.message === "string" &&
    Array.isArray(candidate.palette) &&
    candidate.palette.every((color) => typeof color === "string")
  );
}
