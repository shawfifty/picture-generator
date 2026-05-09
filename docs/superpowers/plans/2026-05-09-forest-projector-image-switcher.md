# Forest Projector Image Switcher Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a Next.js + TypeScript single-page website where users upload an image, send it to a mock style-transfer API, and switch between original and warm hand-painted fantasy film versions.

**Architecture:** Use Next.js App Router for one integrated frontend/API project. Keep the upload and compare experience in focused client components, with `/api/style-transfer` as the future AI provider seam. Use local data URLs only; do not persist uploaded images.

**Tech Stack:** Next.js, React, TypeScript, CSS Modules/global CSS, Node runtime API route, Vitest + Testing Library for unit/component tests.

---

## File Structure

- Create `package.json`: scripts and dependencies for Next.js, TypeScript, linting, and tests.
- Create `tsconfig.json`: TypeScript settings compatible with Next App Router.
- Create `next.config.mjs`: minimal Next config.
- Create `vitest.config.ts`: jsdom test environment and path alias support.
- Create `vitest.setup.ts`: Testing Library DOM matchers.
- Create `app/layout.tsx`: root metadata and document shell.
- Create `app/page.tsx`: main client entry that coordinates upload, API calls, state, and composition.
- Create `app/globals.css`: full visual system, responsive layout, focus states, reduced motion, and component styling.
- Create `app/api/style-transfer/route.ts`: mock AI style-transfer endpoint.
- Create `components/FilmProjector.tsx`: ambient forest projector art.
- Create `components/ImageCompare.tsx`: before/after slider and toggle.
- Create `components/StatusRail.tsx`: visible state progression.
- Create `components/UploadPanel.tsx`: drag-and-drop and file validation UI.
- Create `lib/image.ts`: file validation, data URL reading, mock SVG stylization helpers, and API client types.
- Create `lib/state.ts`: explicit flow states and reducer.
- Create `lib/types.ts`: shared data types.
- Create `tests/image.test.ts`: validation and API payload helper tests.
- Create `tests/state.test.ts`: reducer transition tests.
- Create `tests/image-compare.test.tsx`: comparison component interaction tests.

## Task 1: Scaffold Next.js Project And Tooling

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `next.config.mjs`
- Create: `vitest.config.ts`
- Create: `vitest.setup.ts`
- Create: `app/layout.tsx`
- Create: `app/globals.css`
- Create: `app/page.tsx`

- [ ] **Step 1: Create `package.json`**

```json
{
  "name": "forest-projector-image-switcher",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint",
    "test": "vitest run",
    "test:watch": "vitest"
  },
  "dependencies": {
    "@next/font": "latest",
    "next": "latest",
    "react": "latest",
    "react-dom": "latest"
  },
  "devDependencies": {
    "@testing-library/jest-dom": "latest",
    "@testing-library/react": "latest",
    "@testing-library/user-event": "latest",
    "@types/node": "latest",
    "@types/react": "latest",
    "@types/react-dom": "latest",
    "eslint": "latest",
    "eslint-config-next": "latest",
    "jsdom": "latest",
    "typescript": "latest",
    "vitest": "latest"
  }
}
```

- [ ] **Step 2: Create TypeScript and Next config files**

`tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "ES2017",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": false,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["./*"]
    },
    "plugins": [
      {
        "name": "next"
      }
    ]
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

`next.config.mjs`:

```js
/** @type {import('next').NextConfig} */
const nextConfig = {};

export default nextConfig;
```

`vitest.config.ts`:

```ts
import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "jsdom",
    setupFiles: ["./vitest.setup.ts"],
    globals: true
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, ".")
    }
  }
});
```

`vitest.setup.ts`:

```ts
import "@testing-library/jest-dom/vitest";
```

- [ ] **Step 3: Create minimal app shell**

`app/layout.tsx`:

```tsx
import type { Metadata } from "next";
import { Fraunces, Nunito_Sans } from "next/font/google";
import "./globals.css";

const display = Fraunces({ subsets: ["latin"], variable: "--font-display" });
const body = Nunito_Sans({ subsets: ["latin"], variable: "--font-body" });

export const metadata: Metadata = {
  title: "Forest Projector Image Switcher",
  description: "Upload an image and switch between original and warm hand-painted fantasy film versions."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body className={`${display.variable} ${body.variable}`}>{children}</body>
    </html>
  );
}
```

`app/globals.css`:

```css
:root {
  --moss-950: #10170f;
  --moss-900: #172416;
  --moss-700: #31412a;
  --fern-500: #7f945f;
  --amber-300: #f5c875;
  --amber-500: #d99a45;
  --paper: #fff2cf;
  --paper-dim: #d9c596;
  --ink: #2f2a1d;
  --danger: #e88e72;
  --glass: rgba(255, 239, 198, 0.1);
  --glass-strong: rgba(255, 239, 198, 0.16);
}

* {
  box-sizing: border-box;
}

html {
  min-height: 100%;
  background: var(--moss-950);
}

body {
  min-height: 100dvh;
  margin: 0;
  color: var(--paper);
  background:
    radial-gradient(circle at 75% 18%, rgba(245, 200, 117, 0.18), transparent 28rem),
    radial-gradient(circle at 20% 80%, rgba(127, 148, 95, 0.22), transparent 24rem),
    linear-gradient(135deg, var(--moss-950), var(--moss-900) 42%, #1f2415);
  font-family: var(--font-body), ui-sans-serif, sans-serif;
}

button,
input {
  font: inherit;
}

button:focus-visible,
input:focus-visible,
[tabindex]:focus-visible {
  outline: 3px solid var(--amber-300);
  outline-offset: 4px;
}

.app-shell {
  position: relative;
  min-height: 100dvh;
  overflow: hidden;
  padding: 32px;
}

.app-shell::before {
  content: "";
  position: fixed;
  inset: 0;
  pointer-events: none;
  opacity: 0.3;
  background-image: radial-gradient(rgba(255, 242, 207, 0.18) 1px, transparent 1px);
  background-size: 4px 4px;
  mix-blend-mode: soft-light;
}

.app-grid {
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-columns: minmax(280px, 0.88fr) minmax(360px, 1.12fr);
  gap: 28px;
  width: min(1400px, 100%);
  min-height: calc(100dvh - 64px);
  margin: 0 auto;
}

.panel {
  border: 1px solid rgba(255, 242, 207, 0.18);
  border-radius: 34px;
  background: linear-gradient(145deg, var(--glass), rgba(16, 23, 15, 0.62));
  box-shadow: 0 28px 90px rgba(0, 0, 0, 0.32), inset 0 1px 0 rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(18px);
}

.hero-panel {
  display: grid;
  align-content: space-between;
  min-height: 640px;
  padding: clamp(24px, 4vw, 48px);
}

.hero-kicker {
  margin: 0 0 18px;
  color: var(--amber-300);
  font-size: 0.78rem;
  font-weight: 800;
  letter-spacing: 0.18em;
  text-transform: uppercase;
}

.hero-title {
  max-width: 11ch;
  margin: 0;
  font-family: var(--font-display), serif;
  font-size: clamp(3.8rem, 10vw, 8.8rem);
  line-height: 0.82;
  letter-spacing: -0.08em;
}

.hero-copy {
  max-width: 58ch;
  color: rgba(255, 242, 207, 0.76);
  font-size: 1.03rem;
  line-height: 1.8;
}

.workspace-panel {
  display: grid;
  grid-template-rows: auto 1fr auto;
  gap: 18px;
  padding: clamp(18px, 3vw, 30px);
}

.workspace-heading {
  display: flex;
  flex-wrap: wrap;
  align-items: end;
  justify-content: space-between;
  gap: 16px;
}

.workspace-heading h2 {
  margin: 0;
  font-family: var(--font-display), serif;
  font-size: clamp(2rem, 5vw, 4rem);
  line-height: 0.95;
  letter-spacing: -0.05em;
}

.workspace-heading p {
  max-width: 38ch;
  margin: 0;
  color: rgba(255, 242, 207, 0.7);
  line-height: 1.6;
}

@media (max-width: 920px) {
  .app-shell {
    padding: 16px;
  }

  .app-grid {
    grid-template-columns: 1fr;
    min-height: auto;
  }

  .hero-panel {
    min-height: 520px;
  }
}

@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.001ms !important;
    animation-iteration-count: 1 !important;
    scroll-behavior: auto !important;
    transition-duration: 0.001ms !important;
  }
}
```

`app/page.tsx`:

```tsx
export default function Page() {
  return (
    <main className="app-shell">
      <div className="app-grid">
        <section className="panel hero-panel" aria-labelledby="hero-title">
          <div>
            <p className="hero-kicker">Forest Projector</p>
            <h1 className="hero-title" id="hero-title">森林放映机</h1>
          </div>
          <p className="hero-copy">
            上传一张照片，先保留原始记忆，再生成一版暖光、胶片颗粒和手绘柔边的幻想电影感图像。
          </p>
        </section>
        <section className="panel workspace-panel" aria-labelledby="workspace-title">
          <div className="workspace-heading">
            <h2 id="workspace-title">图片切换工作台</h2>
            <p>下一步会加入上传、mock AI 风格生成、原图和幻想胶片版对比。</p>
          </div>
        </section>
      </div>
    </main>
  );
}
```

- [ ] **Step 4: Install dependencies**

Run: `npm install`

Expected: `package-lock.json` is created and dependencies install without errors.

- [ ] **Step 5: Run baseline checks**

Run: `npm run build`

Expected: PASS. The starter page compiles successfully.

- [ ] **Step 6: Commit scaffold**

```bash
git add package.json package-lock.json tsconfig.json next.config.mjs vitest.config.ts vitest.setup.ts app/layout.tsx app/globals.css app/page.tsx
git commit -m "chore: scaffold forest projector app"
```

## Task 2: Add Shared Types, Validation, And State Machine

**Files:**
- Create: `lib/types.ts`
- Create: `lib/image.ts`
- Create: `lib/state.ts`
- Create: `tests/image.test.ts`
- Create: `tests/state.test.ts`

- [ ] **Step 1: Write image helper tests**

`tests/image.test.ts`:

```ts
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
```

- [ ] **Step 2: Write state reducer tests**

`tests/state.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { initialFlowState, reduceFlow } from "@/lib/state";

describe("reduceFlow", () => {
  it("moves from idle to processing with an original preview", () => {
    const state = reduceFlow(initialFlowState, { type: "PROCESS", originalImageUrl: "data:image/png;base64,abc" });
    expect(state.status).toBe("processing");
    expect(state.originalImageUrl).toBe("data:image/png;base64,abc");
    expect(state.error).toBeNull();
  });

  it("moves to complete with a styled preview", () => {
    const processing = reduceFlow(initialFlowState, { type: "PROCESS", originalImageUrl: "original" });
    const complete = reduceFlow(processing, { type: "COMPLETE", styledImageUrl: "styled", message: "完成" });
    expect(complete.status).toBe("complete");
    expect(complete.styledImageUrl).toBe("styled");
    expect(complete.message).toBe("完成");
  });

  it("preserves original preview when an error happens", () => {
    const processing = reduceFlow(initialFlowState, { type: "PROCESS", originalImageUrl: "original" });
    const error = reduceFlow(processing, { type: "ERROR", message: "生成失败" });
    expect(error.status).toBe("error");
    expect(error.originalImageUrl).toBe("original");
    expect(error.error).toBe("生成失败");
  });

  it("resets to idle", () => {
    const processing = reduceFlow(initialFlowState, { type: "PROCESS", originalImageUrl: "original" });
    expect(reduceFlow(processing, { type: "RESET" })).toEqual(initialFlowState);
  });
});
```

- [ ] **Step 3: Run tests to verify they fail**

Run: `npm test -- tests/image.test.ts tests/state.test.ts`

Expected: FAIL because `lib/image.ts` and `lib/state.ts` do not exist.

- [ ] **Step 4: Add shared types**

`lib/types.ts`:

```ts
export type FlowStatus = "idle" | "processing" | "complete" | "error";

export type ValidationResult =
  | { ok: true }
  | { ok: false; message: string };

export type StyleTransferResponse = {
  styledImageUrl: string;
  palette: string[];
  message: string;
};

export type FlowState = {
  status: FlowStatus;
  originalImageUrl: string | null;
  styledImageUrl: string | null;
  message: string | null;
  error: string | null;
};
```

- [ ] **Step 5: Add image helpers**

`lib/image.ts`:

```ts
import type { StyleTransferResponse, ValidationResult } from "./types";

export const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
export const SUPPORTED_IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp"];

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
    throw new Error("幻想胶片版生成失败，请稍后重试。");
  }

  return response.json() as Promise<StyleTransferResponse>;
}
```

- [ ] **Step 6: Add state reducer**

`lib/state.ts`:

```ts
import type { FlowState } from "./types";

export const initialFlowState: FlowState = {
  status: "idle",
  originalImageUrl: null,
  styledImageUrl: null,
  message: null,
  error: null
};

type FlowAction =
  | { type: "PROCESS"; originalImageUrl: string }
  | { type: "COMPLETE"; styledImageUrl: string; message: string }
  | { type: "ERROR"; message: string }
  | { type: "RESET" };

export function reduceFlow(state: FlowState, action: FlowAction): FlowState {
  switch (action.type) {
    case "PROCESS":
      return {
        status: "processing",
        originalImageUrl: action.originalImageUrl,
        styledImageUrl: null,
        message: "森林放映机正在调色。",
        error: null
      };
    case "COMPLETE":
      return {
        ...state,
        status: "complete",
        styledImageUrl: action.styledImageUrl,
        message: action.message,
        error: null
      };
    case "ERROR":
      return {
        ...state,
        status: "error",
        message: null,
        error: action.message
      };
    case "RESET":
      return initialFlowState;
    default:
      return state;
  }
}
```

- [ ] **Step 7: Run tests to verify they pass**

Run: `npm test -- tests/image.test.ts tests/state.test.ts`

Expected: PASS.

- [ ] **Step 8: Commit helpers**

```bash
git add lib/types.ts lib/image.ts lib/state.ts tests/image.test.ts tests/state.test.ts
git commit -m "feat: add image flow helpers"
```

## Task 3: Build Mock Style Transfer API

**Files:**
- Create: `app/api/style-transfer/route.ts`
- Modify: `lib/image.ts`
- Create: `tests/style-transfer.test.ts`

- [ ] **Step 1: Write mock stylization helper tests**

Append to `tests/image.test.ts`:

```ts
import { createMockStyledSvgDataUrl } from "@/lib/image";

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
});
```

- [ ] **Step 2: Run helper test to verify it fails**

Run: `npm test -- tests/image.test.ts`

Expected: FAIL because `createMockStyledSvgDataUrl` is not exported.

- [ ] **Step 3: Add mock SVG helper**

Append to `lib/image.ts`:

```ts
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
```

- [ ] **Step 4: Create API route**

`app/api/style-transfer/route.ts`:

```ts
import { NextResponse } from "next/server";
import { createMockStyledSvgDataUrl } from "@/lib/image";
import type { StyleTransferResponse } from "@/lib/types";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { imageDataUrl?: unknown };

    if (typeof body.imageDataUrl !== "string" || !body.imageDataUrl.startsWith("data:image/")) {
      return NextResponse.json({ message: "请提供有效的图片数据。" }, { status: 400 });
    }

    const payload: StyleTransferResponse = {
      styledImageUrl: createMockStyledSvgDataUrl(body.imageDataUrl),
      palette: ["#10170f", "#31412a", "#7f945f", "#d99a45", "#fff2cf"],
      message: "幻想胶片版已生成。"
    };

    return NextResponse.json(payload);
  } catch {
    return NextResponse.json({ message: "森林放映机暂时卡住了，请重试。" }, { status: 500 });
  }
}
```

- [ ] **Step 5: Run tests and build**

Run: `npm test -- tests/image.test.ts && npm run build`

Expected: PASS.

- [ ] **Step 6: Commit API**

```bash
git add lib/image.ts tests/image.test.ts app/api/style-transfer/route.ts
git commit -m "feat: add mock style transfer api"
```

## Task 4: Build Upload Panel

**Files:**
- Create: `components/UploadPanel.tsx`
- Modify: `app/globals.css`
- Create: `tests/upload-panel.test.tsx`

- [ ] **Step 1: Write upload component tests**

`tests/upload-panel.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { UploadPanel } from "@/components/UploadPanel";

describe("UploadPanel", () => {
  it("calls onFileSelected when a user selects an image", async () => {
    const onFileSelected = vi.fn();
    render(<UploadPanel disabled={false} error={null} onFileSelected={onFileSelected} onReset={vi.fn()} />);

    const input = screen.getByLabelText("选择图片");
    const file = new File(["image"], "forest.png", { type: "image/png" });
    await userEvent.upload(input, file);

    expect(onFileSelected).toHaveBeenCalledWith(file);
  });

  it("shows errors and a reset action", async () => {
    const onReset = vi.fn();
    render(<UploadPanel disabled={false} error="生成失败" onFileSelected={vi.fn()} onReset={onReset} />);

    expect(screen.getByText("生成失败")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "重新开始" }));
    expect(onReset).toHaveBeenCalledOnce();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- tests/upload-panel.test.tsx`

Expected: FAIL because `components/UploadPanel.tsx` does not exist.

- [ ] **Step 3: Implement upload component**

`components/UploadPanel.tsx`:

```tsx
"use client";

import { useId, useRef, useState } from "react";

type UploadPanelProps = {
  disabled: boolean;
  error: string | null;
  onFileSelected: (file: File) => void;
  onReset: () => void;
};

export function UploadPanel({ disabled, error, onFileSelected, onReset }: UploadPanelProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  function handleFiles(files: FileList | null) {
    const file = files?.[0];
    if (file) {
      onFileSelected(file);
    }

    if (inputRef.current) {
      inputRef.current.value = "";
    }
  }

  return (
    <div className="upload-panel">
      <label
        className={`drop-zone ${isDragging ? "is-dragging" : ""} ${disabled ? "is-disabled" : ""}`}
        htmlFor={inputId}
        onDragEnter={(event) => {
          event.preventDefault();
          setIsDragging(true);
        }}
        onDragOver={(event) => event.preventDefault()}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setIsDragging(false);
          if (!disabled) {
            handleFiles(event.dataTransfer.files);
          }
        }}
      >
        <span className="drop-zone__eyebrow">Drop image into the projector</span>
        <strong>拖入图片，或点击选择</strong>
        <small>支持 PNG、JPEG、WebP，最大 8MB。</small>
      </label>
      <input
        ref={inputRef}
        id={inputId}
        aria-label="选择图片"
        className="sr-only"
        type="file"
        accept="image/png,image/jpeg,image/webp"
        disabled={disabled}
        onChange={(event) => handleFiles(event.currentTarget.files)}
      />
      <div className="upload-actions">
        <button className="secondary-button" type="button" onClick={onReset}>
          重新开始
        </button>
      </div>
      {error ? <p className="form-error" role="alert">{error}</p> : null}
    </div>
  );
}
```

- [ ] **Step 4: Add upload styles**

Append to `app/globals.css`:

```css
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

.upload-panel {
  display: grid;
  gap: 12px;
}

.drop-zone {
  display: grid;
  min-height: 164px;
  place-items: center;
  gap: 10px;
  padding: 26px;
  text-align: center;
  cursor: pointer;
  border: 1px dashed rgba(245, 200, 117, 0.56);
  border-radius: 28px;
  background: rgba(255, 242, 207, 0.07);
  transition: transform 220ms ease, border-color 220ms ease, background 220ms ease;
}

.drop-zone:hover,
.drop-zone.is-dragging {
  transform: translateY(-2px);
  border-color: var(--amber-300);
  background: rgba(245, 200, 117, 0.12);
}

.drop-zone.is-disabled {
  cursor: wait;
  opacity: 0.68;
}

.drop-zone__eyebrow {
  color: var(--amber-300);
  font-size: 0.75rem;
  font-weight: 900;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}

.drop-zone strong {
  font-family: var(--font-display), serif;
  font-size: clamp(1.7rem, 4vw, 2.5rem);
  line-height: 1;
}

.drop-zone small {
  color: rgba(255, 242, 207, 0.64);
}

.upload-actions {
  display: flex;
  justify-content: flex-end;
}

.secondary-button {
  border: 1px solid rgba(255, 242, 207, 0.24);
  border-radius: 999px;
  padding: 10px 16px;
  color: var(--paper);
  background: rgba(255, 242, 207, 0.08);
  cursor: pointer;
  transition: transform 180ms ease, background 180ms ease;
}

.secondary-button:hover {
  transform: translateY(-1px);
  background: rgba(255, 242, 207, 0.14);
}

.secondary-button:active {
  transform: scale(0.98);
}

.form-error {
  margin: 0;
  color: var(--danger);
  line-height: 1.5;
}
```

- [ ] **Step 5: Run upload tests**

Run: `npm test -- tests/upload-panel.test.tsx`

Expected: PASS.

- [ ] **Step 6: Commit upload panel**

```bash
git add components/UploadPanel.tsx app/globals.css tests/upload-panel.test.tsx
git commit -m "feat: add image upload panel"
```

## Task 5: Build Image Compare Component

**Files:**
- Create: `components/ImageCompare.tsx`
- Modify: `app/globals.css`
- Create: `tests/image-compare.test.tsx`

- [ ] **Step 1: Write comparison tests**

`tests/image-compare.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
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

  it("lets users switch the reveal amount", async () => {
    render(<ImageCompare originalImageUrl={original} styledImageUrl={styled} status="complete" />);
    const range = screen.getByLabelText("切换原图和幻想胶片版比例");
    await userEvent.clear(range);
    await userEvent.type(range, "25");
    expect(range).toHaveValue("25");
  });
});
```

- [ ] **Step 2: Run comparison test to verify it fails**

Run: `npm test -- tests/image-compare.test.tsx`

Expected: FAIL because `components/ImageCompare.tsx` does not exist.

- [ ] **Step 3: Implement comparison component**

`components/ImageCompare.tsx`:

```tsx
"use client";

import { useState } from "react";
import type { FlowStatus } from "@/lib/types";

type ImageCompareProps = {
  originalImageUrl: string | null;
  styledImageUrl: string | null;
  status: FlowStatus;
};

export function ImageCompare({ originalImageUrl, styledImageUrl, status }: ImageCompareProps) {
  const [reveal, setReveal] = useState(50);
  const canCompare = Boolean(originalImageUrl && styledImageUrl && status === "complete");

  if (!originalImageUrl) {
    return (
      <div className="compare-frame compare-frame--empty">
        <div className="empty-reel" aria-hidden="true" />
        <h3>等待第一张照片</h3>
        <p>上传后，这里会出现可拖动的原图和幻想胶片版切换器。</p>
      </div>
    );
  }

  return (
    <div className="compare-wrap">
      <div className={`compare-frame ${status === "processing" ? "is-processing" : ""}`}>
        <img className="compare-image compare-image--original" src={originalImageUrl} alt="原图预览" />
        {styledImageUrl ? (
          <div className="compare-layer" style={{ clipPath: `inset(0 ${100 - reveal}% 0 0)` }}>
            <img className="compare-image compare-image--styled" src={styledImageUrl} alt="幻想胶片版预览" />
          </div>
        ) : null}
        {status === "processing" ? (
          <div className="processing-veil" aria-live="polite">
            <span className="reel-spinner" aria-hidden="true" />
            <strong>放映机正在显影</strong>
          </div>
        ) : null}
      </div>
      <div className="compare-controls">
        <span>原图</span>
        <input
          aria-label="切换原图和幻想胶片版比例"
          disabled={!canCompare}
          max="100"
          min="0"
          type="range"
          value={reveal}
          onChange={(event) => setReveal(Number(event.currentTarget.value))}
        />
        <span>幻想胶片版</span>
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Add comparison styles**

Append to `app/globals.css`:

```css
.compare-wrap {
  display: grid;
  gap: 14px;
}

.compare-frame {
  position: relative;
  min-height: 420px;
  overflow: hidden;
  border: 14px solid rgba(255, 242, 207, 0.12);
  border-radius: 32px;
  background: linear-gradient(145deg, rgba(16, 23, 15, 0.86), rgba(49, 65, 42, 0.56));
  box-shadow: inset 0 0 0 1px rgba(245, 200, 117, 0.22), 0 20px 70px rgba(0, 0, 0, 0.28);
}

.compare-frame--empty {
  display: grid;
  place-items: center;
  align-content: center;
  padding: 32px;
  text-align: center;
}

.compare-frame--empty h3 {
  margin: 18px 0 6px;
  font-family: var(--font-display), serif;
  font-size: clamp(2rem, 5vw, 3.5rem);
  letter-spacing: -0.05em;
}

.compare-frame--empty p {
  max-width: 34ch;
  margin: 0;
  color: rgba(255, 242, 207, 0.64);
  line-height: 1.7;
}

.empty-reel,
.reel-spinner {
  width: 74px;
  height: 74px;
  border: 2px solid rgba(245, 200, 117, 0.38);
  border-radius: 50%;
  background:
    radial-gradient(circle, transparent 0 16%, rgba(245, 200, 117, 0.7) 17% 20%, transparent 21%),
    conic-gradient(from 0deg, rgba(245, 200, 117, 0.12), rgba(245, 200, 117, 0.58), rgba(245, 200, 117, 0.12));
}

.compare-image,
.compare-layer {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.compare-image {
  object-fit: cover;
}

.compare-layer {
  overflow: hidden;
}

.processing-veil {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  align-content: center;
  gap: 16px;
  background: rgba(16, 23, 15, 0.62);
  text-align: center;
  backdrop-filter: blur(6px);
}

.reel-spinner {
  animation: reel-spin 1.2s linear infinite;
}

.compare-controls {
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  gap: 12px;
  color: rgba(255, 242, 207, 0.72);
  font-size: 0.92rem;
}

.compare-controls input {
  width: 100%;
  accent-color: var(--amber-300);
}

@keyframes reel-spin {
  to {
    transform: rotate(360deg);
  }
}

@media (max-width: 640px) {
  .compare-frame {
    min-height: 330px;
  }

  .compare-controls {
    grid-template-columns: 1fr;
  }
}
```

- [ ] **Step 5: Run comparison tests**

Run: `npm test -- tests/image-compare.test.tsx`

Expected: PASS.

- [ ] **Step 6: Commit comparison component**

```bash
git add components/ImageCompare.tsx app/globals.css tests/image-compare.test.tsx
git commit -m "feat: add before after image comparison"
```

## Task 6: Build Projector And Status Components

**Files:**
- Create: `components/FilmProjector.tsx`
- Create: `components/StatusRail.tsx`
- Modify: `app/globals.css`

- [ ] **Step 1: Create `FilmProjector`**

`components/FilmProjector.tsx`:

```tsx
export function FilmProjector() {
  return (
    <div className="projector-art" aria-hidden="true">
      <div className="projector-beam" />
      <div className="forest-line forest-line--back" />
      <div className="forest-line forest-line--front" />
      <div className="projector-box">
        <span className="projector-reel projector-reel--one" />
        <span className="projector-reel projector-reel--two" />
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Create `StatusRail`**

`components/StatusRail.tsx`:

```tsx
import type { FlowStatus } from "@/lib/types";

const steps: Array<{ status: FlowStatus; label: string; helper: string }> = [
  { status: "idle", label: "上传", helper: "等待照片" },
  { status: "processing", label: "显影", helper: "生成风格" },
  { status: "complete", label: "切换", helper: "对比结果" },
  { status: "error", label: "修复", helper: "重试流程" }
];

type StatusRailProps = {
  status: FlowStatus;
  message: string | null;
};

export function StatusRail({ status, message }: StatusRailProps) {
  return (
    <div className="status-rail" aria-live="polite">
      {steps.map((step) => (
        <div className={`status-step ${step.status === status ? "is-active" : ""}`} key={step.status}>
          <span className="status-dot" />
          <div>
            <strong>{step.label}</strong>
            <small>{step.helper}</small>
          </div>
        </div>
      ))}
      {message ? <p className="status-message">{message}</p> : null}
    </div>
  );
}
```

- [ ] **Step 3: Add projector and status styles**

Append to `app/globals.css`:

```css
.projector-art {
  position: relative;
  min-height: 260px;
  margin-top: 34px;
  overflow: hidden;
  border-radius: 28px;
  background: linear-gradient(180deg, rgba(255, 242, 207, 0.08), rgba(16, 23, 15, 0.36));
}

.projector-beam {
  position: absolute;
  right: -20%;
  bottom: 20%;
  width: 92%;
  height: 56%;
  transform: skewX(-18deg) rotate(-8deg);
  transform-origin: right bottom;
  background: linear-gradient(90deg, rgba(245, 200, 117, 0), rgba(245, 200, 117, 0.28), rgba(245, 200, 117, 0.04));
  filter: blur(2px);
  animation: beam-drift 7s ease-in-out infinite alternate;
}

.projector-box {
  position: absolute;
  left: 24px;
  bottom: 30px;
  width: 138px;
  height: 82px;
  border-radius: 22px 28px 18px 18px;
  background: linear-gradient(145deg, #2f2a1d, #151b12);
  border: 1px solid rgba(245, 200, 117, 0.24);
  box-shadow: 0 18px 40px rgba(0, 0, 0, 0.34);
}

.projector-reel {
  position: absolute;
  top: -34px;
  width: 62px;
  height: 62px;
  border-radius: 50%;
  border: 2px solid rgba(245, 200, 117, 0.3);
  background: conic-gradient(rgba(245, 200, 117, 0.16), rgba(245, 200, 117, 0.48), rgba(245, 200, 117, 0.16));
  animation: reel-spin 9s linear infinite;
}

.projector-reel--one {
  left: 6px;
}

.projector-reel--two {
  right: 8px;
  animation-direction: reverse;
}

.forest-line {
  position: absolute;
  right: 0;
  left: 0;
  bottom: 0;
  height: 42%;
  background: repeating-linear-gradient(120deg, transparent 0 18px, rgba(16, 23, 15, 0.76) 19px 32px);
  clip-path: polygon(0 48%, 6% 34%, 12% 52%, 18% 22%, 25% 55%, 31% 26%, 39% 58%, 47% 18%, 55% 56%, 64% 28%, 72% 56%, 81% 20%, 89% 50%, 100% 30%, 100% 100%, 0 100%);
}

.forest-line--back {
  opacity: 0.34;
  transform: translateY(-20px) scale(1.04);
}

.forest-line--front {
  opacity: 0.78;
}

.status-rail {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 10px;
}

.status-step {
  display: flex;
  gap: 10px;
  align-items: center;
  min-width: 0;
  padding: 12px;
  border: 1px solid rgba(255, 242, 207, 0.14);
  border-radius: 18px;
  color: rgba(255, 242, 207, 0.58);
  background: rgba(255, 242, 207, 0.06);
}

.status-step.is-active {
  color: var(--paper);
  border-color: rgba(245, 200, 117, 0.5);
  background: rgba(245, 200, 117, 0.12);
}

.status-dot {
  flex: 0 0 auto;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: currentColor;
  box-shadow: 0 0 18px currentColor;
}

.status-step strong,
.status-step small {
  display: block;
}

.status-step small {
  margin-top: 2px;
  font-size: 0.72rem;
  opacity: 0.72;
}

.status-message {
  grid-column: 1 / -1;
  margin: 0;
  color: rgba(255, 242, 207, 0.72);
}

@keyframes beam-drift {
  from {
    opacity: 0.46;
    transform: skewX(-18deg) rotate(-9deg) translateY(4px);
  }

  to {
    opacity: 0.78;
    transform: skewX(-18deg) rotate(-6deg) translateY(-6px);
  }
}

@media (max-width: 640px) {
  .status-rail {
    grid-template-columns: repeat(2, 1fr);
  }
}
```

- [ ] **Step 4: Run build to verify components compile**

Run: `npm run build`

Expected: PASS.

- [ ] **Step 5: Commit decorative components**

```bash
git add components/FilmProjector.tsx components/StatusRail.tsx app/globals.css
git commit -m "feat: add projector ambience and status rail"
```

## Task 7: Integrate Full Upload Flow

**Files:**
- Modify: `app/page.tsx`
- Modify: `app/globals.css`

- [ ] **Step 1: Replace placeholder page with full client flow**

`app/page.tsx`:

```tsx
"use client";

import { useReducer } from "react";
import { FilmProjector } from "@/components/FilmProjector";
import { ImageCompare } from "@/components/ImageCompare";
import { StatusRail } from "@/components/StatusRail";
import { UploadPanel } from "@/components/UploadPanel";
import { readFileAsDataUrl, requestStyleTransfer, validateImageFile } from "@/lib/image";
import { initialFlowState, reduceFlow } from "@/lib/state";

export default function Page() {
  const [state, dispatch] = useReducer(reduceFlow, initialFlowState);
  const isProcessing = state.status === "processing";

  async function handleFileSelected(file: File) {
    const validation = validateImageFile(file);
    if (!validation.ok) {
      dispatch({ type: "ERROR", message: validation.message });
      return;
    }

    try {
      const originalImageUrl = await readFileAsDataUrl(file);
      dispatch({ type: "PROCESS", originalImageUrl });
      const result = await requestStyleTransfer(originalImageUrl);
      dispatch({ type: "COMPLETE", styledImageUrl: result.styledImageUrl, message: result.message });
    } catch (error) {
      dispatch({
        type: "ERROR",
        message: error instanceof Error ? error.message : "幻想胶片版生成失败，请重试。"
      });
    }
  }

  return (
    <main className="app-shell">
      <div className="app-grid">
        <section className="panel hero-panel" aria-labelledby="hero-title">
          <div>
            <p className="hero-kicker">Forest Projector</p>
            <h1 className="hero-title" id="hero-title">森林放映机</h1>
            <p className="hero-copy">
              上传一张照片，先保留原始记忆，再生成一版暖光、胶片颗粒和手绘柔边的幻想电影感图像。
            </p>
          </div>
          <FilmProjector />
        </section>

        <section className="panel workspace-panel" aria-labelledby="workspace-title">
          <div className="workspace-heading">
            <h2 id="workspace-title">图片切换工作台</h2>
            <p>拖入图片，mock AI 接口会生成一张可对比的幻想胶片版；后续可替换成真实图像生成服务。</p>
          </div>

          <ImageCompare originalImageUrl={state.originalImageUrl} styledImageUrl={state.styledImageUrl} status={state.status} />

          <UploadPanel
            disabled={isProcessing}
            error={state.error}
            onFileSelected={handleFileSelected}
            onReset={() => dispatch({ type: "RESET" })}
          />

          <StatusRail status={state.status} message={state.message} />
        </section>
      </div>
    </main>
  );
}
```

- [ ] **Step 2: Adjust final layout rhythm**

Append to `app/globals.css`:

```css
.hero-panel .hero-copy {
  margin-top: 26px;
}

.workspace-panel .compare-wrap,
.workspace-panel .compare-frame {
  min-height: min(52vh, 520px);
}

@media (max-width: 920px) {
  .workspace-panel .compare-wrap,
  .workspace-panel .compare-frame {
    min-height: 360px;
  }
}
```

- [ ] **Step 3: Run full tests and build**

Run: `npm test && npm run build`

Expected: PASS.

- [ ] **Step 4: Run local dev server for manual QA**

Run: `npm run dev`

Expected: server prints a local URL such as `http://localhost:3000`.

Manual checks:
- Open the local URL.
- Upload a valid PNG/JPEG/WebP image under 8MB.
- Confirm processing veil appears.
- Confirm completed before/after slider appears.
- Confirm reset returns to empty state.
- Try an unsupported file and confirm the inline Chinese error appears.
- Resize to mobile width and confirm the layout stacks cleanly.

- [ ] **Step 5: Commit integrated flow**

```bash
git add app/page.tsx app/globals.css
git commit -m "feat: integrate style switcher flow"
```

## Task 8: Final Polish, Accessibility, And Release Checks

**Files:**
- Modify: `app/globals.css`
- Modify: `README.md`

- [ ] **Step 1: Add final README**

`README.md`:

```md
# Forest Projector Image Switcher

A Next.js + TypeScript image switching website. Upload a PNG, JPEG, or WebP image, send it to a mock style-transfer API, and compare the original against a warm hand-painted fantasy film version.

The visual direction is an original forest projector atmosphere: moss green, amber light, film grain, soft watercolor edges, and cinematic projection details. The app does not use protected characters, frames, logos, or external placeholder image services.

## Run Locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Scripts

```bash
npm test
npm run build
npm run lint
```

## Style Transfer API

`POST /api/style-transfer`

Request:

```json
{
  "imageDataUrl": "data:image/png;base64,..."
}
```

Response:

```json
{
  "styledImageUrl": "data:image/svg+xml;base64,...",
  "palette": ["#10170f", "#31412a", "#7f945f", "#d99a45", "#fff2cf"],
  "message": "幻想胶片版已生成。"
}
```

The current endpoint is a deterministic mock. Replace the internals of `app/api/style-transfer/route.ts` to connect a real image generation provider.
```

- [ ] **Step 2: Run placeholder URL scan**

Run: `rg -n "unsplash|picsum|placeholder|placehold|via\.placeholder|lorem\.space|dummyimage" . -g '!node_modules' -g '!.next'`

Expected: no output.

- [ ] **Step 3: Run accessibility and quality smoke checks**

Run: `npm test && npm run build`

Expected: PASS.

- [ ] **Step 4: Run lint if supported by installed Next version**

Run: `npm run lint`

Expected: PASS. If the current Next version no longer supports `next lint`, replace the script with `eslint .` and rerun `npm run lint`.

- [ ] **Step 5: Inspect git diff**

Run: `git status --short && git diff --stat HEAD`

Expected: only intended project files are modified or untracked.

- [ ] **Step 6: Commit final polish**

```bash
git add README.md app/globals.css package.json package-lock.json
git commit -m "docs: add project usage notes"
```

## Self-Review Notes

- Spec coverage: The plan covers Next.js App Router, upload flow, mock API seam, before/after switching, forest projector visuals, validation, loading, error, retry, mobile, reduced motion, tests, and no placeholder URLs.
- Placeholder scan: This plan intentionally mentions blocked placeholder URL domains only in the final scan command from the quality gate. There are no task placeholders such as incomplete requirements or undefined future work.
- Type consistency: `FlowStatus`, `FlowState`, `StyleTransferResponse`, `validateImageFile`, `readFileAsDataUrl`, `requestStyleTransfer`, `createMockStyledSvgDataUrl`, `initialFlowState`, and `reduceFlow` are introduced before their consuming tasks.
