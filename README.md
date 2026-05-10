# Forest Projector Image Switcher

A Next.js + TypeScript image switching website. Upload a PNG, JPEG, or WebP image, or start with the built-in demo image, send it to a mock style-transfer API, and compare the original against a warm hand-painted fantasy film version.

The visual direction is an original forest projector atmosphere: moss green, amber light, film grain, soft watercolor edges, and cinematic projection details. The app does not use protected characters, frames, logos, or external placeholder image services.

## Run Locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Features

- Drag-and-drop upload with PNG, JPEG, and WebP validation.
- One-click built-in forest demo image stored locally at `public/assets/demo-forest.png`.
- Mock `/api/style-transfer` endpoint that returns a deterministic stylized SVG data URL.
- Before/after comparison slider with a downloadable styled result.
- Visible flow status, live screen-reader announcements, and generated palette swatches.

## Scripts

```bash
npm test
npm run build
npm run lint
```

## Style Transfer API

`POST /api/style-transfer`

By default the endpoint uses the local deterministic mock. To enable the real AI provider, create `.env.local` from `.env.example` and set a DashScope key:

```bash
cp .env.example .env.local
```

```env
AI_PROVIDER=dashscope
DASHSCOPE_API_KEY=sk-your-dashscope-key
DASHSCOPE_IMAGE_MODEL=qwen-image-2.0-pro
# Leave DASHSCOPE_IMAGE_SIZE unset to preserve the input image ratio.
# DASHSCOPE_IMAGE_SIZE=768*1024
DASHSCOPE_PROMPT_EXTEND=false
```

Set `AI_PROVIDER=mock` to force the local mock again.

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
