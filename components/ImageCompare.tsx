/* eslint-disable @next/next/no-img-element */
"use client";

import { type CSSProperties, useState } from "react";
import type { FlowStatus } from "@/lib/types";

type ImageCompareProps = {
  originalImageUrl: string | null;
  styledImageUrl: string | null;
  status: FlowStatus;
};

export function ImageCompare({ originalImageUrl, styledImageUrl, status }: ImageCompareProps) {
  const [aspectRatio, setAspectRatio] = useState<number | null>(null);
  const imageKey = `${originalImageUrl ?? ""}|${styledImageUrl ?? ""}`;
  const [viewState, setViewState] = useState({ imageKey, showStyled: false, transitionId: 0 });
  const canCompare = Boolean(originalImageUrl && styledImageUrl && status === "complete");
  const activeViewState = viewState.imageKey === imageKey ? viewState : { imageKey, showStyled: false, transitionId: 0 };
  const { showStyled, transitionId } = activeViewState;

  function handleToggle() {
    if (!canCompare) {
      return;
    }

    setViewState((current) => {
      const base = current.imageKey === imageKey ? current : { imageKey, showStyled: false, transitionId: 0 };

      return {
        imageKey,
        showStyled: !base.showStyled,
        transitionId: base.transitionId + 1
      };
    });
  }

  const frameStyle = {
    "--compare-aspect-ratio": aspectRatio ? String(aspectRatio) : undefined,
  } as CSSProperties;

  if (!originalImageUrl) {
    return (
      <div className="compare-frame compare-frame--empty">
        <div className="empty-reel" aria-hidden="true" />
        <h3>等待第一张照片</h3>
        <p>上传后，这里会出现可点击切换的原图和幻想胶片版预览。</p>
      </div>
    );
  }

  return (
    <div className="compare-wrap">
      <button
        aria-label="点击切换原图和幻想胶片版"
        aria-pressed={showStyled}
        className={`compare-frame ${canCompare ? "is-clickable" : ""} ${showStyled ? "is-showing-styled" : "is-showing-original"} ${status === "processing" ? "is-processing" : ""}`}
        data-mode={showStyled ? "styled" : "original"}
        data-transition-id={transitionId}
        disabled={!canCompare}
        onClick={handleToggle}
        style={frameStyle}
        type="button"
      >
        <img
          className="compare-image compare-image--original"
          src={originalImageUrl}
          alt="原图预览"
          draggable={false}
          onLoad={(event) => {
            const { naturalHeight, naturalWidth } = event.currentTarget;
            if (naturalWidth > 0 && naturalHeight > 0) {
              setAspectRatio(naturalWidth / naturalHeight);
            }
          }}
        />
        {styledImageUrl ? (
          <div className="compare-layer">
            <img
              className="compare-image compare-image--styled"
              src={styledImageUrl}
              alt="幻想胶片版预览"
              draggable={false}
            />
          </div>
        ) : null}
        {canCompare ? (
          <>
            <span key={`stars-${transitionId}`} className="star-trail-field" aria-hidden="true">
              <span className="tail-star tail-star--one" />
              <span className="tail-star tail-star--two" />
              <span className="tail-star tail-star--three" />
              <span className="tail-star tail-star--four" />
              <span className="tail-star tail-star--five" />
            </span>
            <span key={`flash-${transitionId}`} className="compare-flash" aria-hidden="true" />
            <span className="compare-mode-badge">当前：{showStyled ? "幻想胶片版" : "原图"}</span>
          </>
        ) : null}
        {status === "processing" ? (
          <div className="processing-veil" aria-live="polite">
            <span className="reel-spinner" aria-hidden="true" />
            <strong>放映机正在显影</strong>
          </div>
        ) : null}
      </button>
      <div className="compare-controls">
        <span>原图</span>
        <p>{canCompare ? "点击图片即可在原图和幻想胶片版之间切换。" : "生成完成后，点击图片切换原图和效果图。"}</p>
        <span>幻想胶片版</span>
      </div>
      {canCompare && styledImageUrl ? (
        <div className="compare-actions">
          <a className="compare-download" href={styledImageUrl} download="forest-projector-styled.svg">
            下载幻想胶片版
          </a>
        </div>
      ) : null}
    </div>
  );
}
