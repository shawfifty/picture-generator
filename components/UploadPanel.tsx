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
