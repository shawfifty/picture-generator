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
