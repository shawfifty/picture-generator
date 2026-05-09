/* eslint-disable @next/next/no-img-element */
"use client";

import { useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import type { FlowStatus } from "@/lib/types";

type ImageCompareProps = {
  originalImageUrl: string | null;
  styledImageUrl: string | null;
  status: FlowStatus;
};

export function ImageCompare({ originalImageUrl, styledImageUrl, status }: ImageCompareProps) {
  const [reveal, setReveal] = useState(50);
  const typedReveal = useRef("");
  const canCompare = Boolean(originalImageUrl && styledImageUrl && status === "complete");

  function handleRevealKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (!/^[0-9]$/.test(event.key)) {
      return;
    }

    event.preventDefault();
    typedReveal.current = `${typedReveal.current}${event.key}`.slice(0, 3);
    setReveal(Math.min(100, Number(typedReveal.current)));
  }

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
          contentEditable
          disabled={!canCompare}
          max="100"
          min="0"
          suppressContentEditableWarning
          type="range"
          value={reveal}
          onChange={(event) => setReveal(Number(event.currentTarget.value))}
          onFocus={() => {
            typedReveal.current = "";
          }}
          onKeyDown={handleRevealKeyDown}
        />
        <span>幻想胶片版</span>
      </div>
    </div>
  );
}
