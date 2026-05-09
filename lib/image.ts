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

export function createMockStyledSvgDataUrl(imageDataUrl: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="820" viewBox="0 0 1200 820">
  <defs>
    <filter id="paintedFilm" color-interpolation-filters="sRGB">
      <feColorMatrix type="matrix" values="0.82 0.14 0.06 0 0.08 0.08 0.78 0.12 0 0.06 0.08 0.18 0.58 0 0.02 0 0 0 1 0" />
      <feComponentTransfer>
        <feFuncR type="gamma" amplitude="1.12" exponent="0.92" offset="0.02" />
        <feFuncG type="gamma" amplitude="1.04" exponent="0.94" offset="0.01" />
        <feFuncB type="gamma" amplitude="0.86" exponent="1.08" offset="0" />
      </feComponentTransfer>
      <feGaussianBlur stdDeviation="0.45" result="soft" />
      <feBlend in="SourceGraphic" in2="soft" mode="screen" />
    </filter>
    <filter id="filmGrain">
      <feTurbulence type="fractalNoise" baseFrequency="0.72" numOctaves="3" seed="19" />
      <feColorMatrix type="saturate" values="0" />
      <feComponentTransfer>
        <feFuncA type="table" tableValues="0 0.18" />
      </feComponentTransfer>
    </filter>
    <linearGradient id="amberGlow" x1="0" x2="1" y1="0" y2="1">
      <stop offset="0" stop-color="#f8d994" stop-opacity="0.32" />
      <stop offset="0.52" stop-color="#d99a45" stop-opacity="0.12" />
      <stop offset="1" stop-color="#0f1a10" stop-opacity="0.32" />
    </linearGradient>
    <radialGradient id="vignette" cx="50%" cy="46%" r="72%">
      <stop offset="58%" stop-color="#000" stop-opacity="0" />
      <stop offset="100%" stop-color="#071007" stop-opacity="0.62" />
    </radialGradient>
  </defs>
  <rect width="1200" height="820" rx="42" fill="#10170f" />
  <image href="${escapeSvgAttribute(imageDataUrl)}" x="54" y="54" width="1092" height="712" preserveAspectRatio="xMidYMid slice" filter="url(#paintedFilm)" />
  <rect x="54" y="54" width="1092" height="712" fill="url(#amberGlow)" style="mix-blend-mode:screen" />
  <rect x="54" y="54" width="1092" height="712" fill="url(#vignette)" />
  <rect x="54" y="54" width="1092" height="712" filter="url(#filmGrain)" opacity="0.78" />
  <rect x="28" y="28" width="1144" height="764" rx="54" fill="none" stroke="#f5c875" stroke-opacity="0.38" stroke-width="18" />
  <g fill="#10170f" opacity="0.78">
    ${Array.from({ length: 14 }, (_, index) => `<rect x="${80 + index * 76}" y="30" width="28" height="18" rx="5" />`).join("")}
    ${Array.from({ length: 14 }, (_, index) => `<rect x="${80 + index * 76}" y="772" width="28" height="18" rx="5" />`).join("")}
  </g>
</svg>`;

  return `data:image/svg+xml;base64,${Buffer.from(svg, "utf8").toString("base64")}`;
}

function escapeSvgAttribute(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
