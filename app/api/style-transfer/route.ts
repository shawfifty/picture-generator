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
