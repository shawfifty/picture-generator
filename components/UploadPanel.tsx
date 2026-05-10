"use client";

import { useId, useRef, useState } from "react";

type UploadPanelProps = {
  disabled: boolean;
  error: string | null;
  onFileSelected: (file: File) => void;
  onReset: () => void;
  onUseSample?: () => void;
};

export function UploadPanel({ disabled, error, onFileSelected, onReset, onUseSample }: UploadPanelProps) {
  const baseId = useId();
  const inputId = `${baseId}-input`;
  const helperId = `${baseId}-helper`;
  const errorId = `${baseId}-error`;
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const describedBy = error ? `${helperId} ${errorId}` : helperId;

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
      <input
        ref={inputRef}
        id={inputId}
        aria-describedby={describedBy}
        aria-invalid={Boolean(error)}
        aria-label="选择图片"
        className="sr-only"
        type="file"
        accept="image/png,image/jpeg,image/webp"
        disabled={disabled}
        onChange={(event) => {
          if (!disabled) {
            handleFiles(event.currentTarget.files);
          }
        }}
      />
      <label
        className={`drop-zone ${isDragging ? "is-dragging" : ""} ${disabled ? "is-disabled" : ""}`}
        htmlFor={inputId}
        onDragEnter={(event) => {
          event.preventDefault();
          if (disabled) {
            return;
          }
          setIsDragging(true);
        }}
        onDragOver={(event) => {
          event.preventDefault();
          if (disabled) {
            return;
          }
        }}
        onDragLeave={(event) => {
          event.preventDefault();
          if (disabled) {
            return;
          }
          const relatedTarget = event.relatedTarget;
          if (relatedTarget instanceof Node && event.currentTarget.contains(relatedTarget)) {
            return;
          }
          setIsDragging(false);
        }}
        onDrop={(event) => {
          event.preventDefault();
          if (disabled) {
            return;
          }
          setIsDragging(false);
          handleFiles(event.dataTransfer.files);
        }}
      >
        <span className="drop-zone__eyebrow">Drop image into the projector</span>
        <strong>拖入图片，或点击选择</strong>
        <small id={helperId}>支持 PNG、JPEG、WebP，最大 8MB。</small>
      </label>
      <div className="upload-actions">
        {onUseSample ? (
          <button
            className="upload-panel__sample"
            type="button"
            disabled={disabled}
            onClick={onUseSample}
          >
            使用示例图片
          </button>
        ) : null}
        <button className="upload-panel__reset" type="button" onClick={onReset}>
          重新开始
        </button>
      </div>
      {error ? <p className="form-error" id={errorId} role="alert">{error}</p> : null}
    </div>
  );
}
