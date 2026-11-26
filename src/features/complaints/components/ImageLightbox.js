"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";

// Click the photo to view it full-screen; Esc / click outside / ✕ closes it.
export default function ImageLightbox({ src, alt }) {
  const [open, setOpen] = useState(false);
  const closeRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden"; // stop background scrolling
    closeRef.current?.focus(); // move focus into the dialog
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} aria-label="Enlarge photo"
        className="group relative block w-full overflow-hidden rounded-lg border bg-slate-100">
        <Image src={src} alt={alt} width={900} height={600} sizes="(min-width: 1024px) 66vw, 100vw"
          className="max-h-[480px] w-full object-contain transition-transform duration-300 group-hover:scale-[1.02]"
          fetchPriority="high" loading="eager" />
        <span className="absolute bottom-3 right-3 rounded-md bg-black/60 px-2 py-1 text-xs text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
          🔍 Click to enlarge
        </span>
      </button>

      {open && (
        <div role="dialog" aria-modal="true" aria-label="Photo viewer" onClick={() => setOpen(false)}
          className="fixed inset-0 z-50 flex animate-fade-in items-center justify-center bg-black/85 p-4">
          <button ref={closeRef} onClick={() => setOpen(false)} aria-label="Close photo viewer"
            className="absolute right-4 top-4 rounded-full bg-white/10 px-3 py-1.5 text-white hover:bg-white/20">
            ✕
          </button>
          <Image src={src} alt={alt} width={1600} height={1200} sizes="100vw" onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-auto max-w-full rounded-md object-contain" />
        </div>
      )}
    </>
  );
}
