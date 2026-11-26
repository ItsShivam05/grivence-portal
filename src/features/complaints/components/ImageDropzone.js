"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { ACCEPTED_IMAGE_TYPES, MAX_IMAGE_BYTES } from "@/lib/constants";

const formatSize = (bytes) => (bytes > 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.round(bytes / 1024)} KB`);

// Drag-and-drop (or click) image picker with instant validation and preview.
export default function ImageDropzone({ file, onChange, error }) {
  const inputRef = useRef(null); // uncontrolled file input
  const [dragging, setDragging] = useState(false);
  const [localError, setLocalError] = useState(null);

  // Derive the preview URL from the file; the effect cleanup frees the memory.
  const preview = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  function pick(selected) {
    if (!selected) return;
    if (!ACCEPTED_IMAGE_TYPES.includes(selected.type)) return setLocalError("Only JPEG, PNG or WebP images are allowed");
    if (selected.size > MAX_IMAGE_BYTES) return setLocalError(`Image is ${formatSize(selected.size)} – the limit is 5 MB`);
    setLocalError(null);
    onChange(selected);
  }

  function clear() {
    onChange(null);
    if (inputRef.current) inputRef.current.value = "";
  }

  const message = localError ?? error?.[0];

  return (
    <div>
      <span id="image-label" className="block text-sm font-medium text-slate-700">Photo evidence</span>
      <input ref={inputRef} id="image" name="image" type="file" accept={ACCEPTED_IMAGE_TYPES.join(",")}
        className="sr-only" aria-labelledby="image-label" aria-describedby="image-help"
        onChange={(e) => pick(e.target.files?.[0])} />

      {file ? (
        <div className="mt-1 flex animate-fade-in items-center gap-4 rounded-lg border border-slate-200 bg-slate-50 p-3">
          <Image src={preview} alt="Selected photo preview" width={112} height={112} unoptimized
            className="h-28 w-28 rounded-md object-cover" />
          <div className="min-w-0 flex-1 text-sm">
            <p className="truncate font-medium text-slate-800">{file.name}</p>
            <p className="text-slate-500">{formatSize(file.size)}</p>
            <div className="mt-2 flex gap-2">
              <button type="button" onClick={() => inputRef.current?.click()} className="rounded-md border border-slate-300 bg-white px-3 py-1 text-xs hover:bg-slate-100">
                Change
              </button>
              <button type="button" onClick={clear} className="rounded-md px-3 py-1 text-xs text-red-600 hover:bg-red-50">
                Remove
              </button>
            </div>
          </div>
        </div>
      ) : (
        <label
          htmlFor="image"
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => { e.preventDefault(); setDragging(false); pick(e.dataTransfer.files?.[0]); }}
          className={`mt-1 flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed px-6 py-8 text-center transition-colors
            ${dragging ? "border-blue-600 bg-blue-50" : message ? "border-red-400 bg-red-50/40" : "border-slate-300 hover:border-blue-400 hover:bg-slate-50"}`}
        >
          <span aria-hidden="true" className={`text-3xl transition-transform ${dragging ? "scale-125" : ""}`}>📷</span>
          <span className="mt-2 text-sm font-medium text-slate-700">
            {dragging ? "Drop the photo here" : <>Drag & drop a photo, or <span className="text-blue-700 underline">browse</span></>}
          </span>
        </label>
      )}

      <p id="image-help" className="mt-1 text-xs text-slate-500">JPEG, PNG or WebP up to 5 MB. Original camera photos are verified faster.</p>
      {message && <p role="alert" className="mt-1 animate-fade-in text-xs text-red-600">{message}</p>}
    </div>
  );
}
