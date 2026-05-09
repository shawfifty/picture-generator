"use client";

import { useReducer, useRef, useState } from "react";
import { FilmProjector } from "@/components/FilmProjector";
import { ImageCompare } from "@/components/ImageCompare";
import { StatusRail } from "@/components/StatusRail";
import { UploadPanel } from "@/components/UploadPanel";
import { readFileAsDataUrl, requestStyleTransfer, validateImageFile } from "@/lib/image";
import { initialFlowState, reduceFlow } from "@/lib/state";

export default function Page() {
  const [state, dispatch] = useReducer(reduceFlow, initialFlowState);
  const [isBusy, setIsBusy] = useState(false);
  const requestGenerationRef = useRef(0);
  const busyRef = useRef(false);
  const isProcessing = isBusy || state.status === "processing";

  async function handleFileSelected(file: File) {
    if (busyRef.current) {
      return;
    }

    const validation = validateImageFile(file);
    if (!validation.ok) {
      dispatch({ type: "ERROR", message: validation.message });
      return;
    }

    const requestGeneration = requestGenerationRef.current + 1;
    requestGenerationRef.current = requestGeneration;
    busyRef.current = true;
    setIsBusy(true);

    try {
      const originalImageUrl = await readFileAsDataUrl(file);
      if (requestGenerationRef.current !== requestGeneration) {
        return;
      }
      dispatch({ type: "PROCESS", originalImageUrl });

      const result = await requestStyleTransfer(originalImageUrl);
      if (requestGenerationRef.current !== requestGeneration) {
        return;
      }
      dispatch({ type: "COMPLETE", styledImageUrl: result.styledImageUrl, message: result.message });
    } catch (error) {
      if (requestGenerationRef.current !== requestGeneration) {
        return;
      }
      dispatch({
        type: "ERROR",
        message: error instanceof Error ? error.message : "幻想胶片版生成失败，请重试。"
      });
    } finally {
      if (requestGenerationRef.current === requestGeneration) {
        busyRef.current = false;
        setIsBusy(false);
      }
    }
  }

  function handleReset() {
    requestGenerationRef.current += 1;
    busyRef.current = false;
    setIsBusy(false);
    dispatch({ type: "RESET" });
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
            onReset={handleReset}
          />

          <StatusRail status={state.status} message={state.message} />
        </section>
      </div>
    </main>
  );
}
