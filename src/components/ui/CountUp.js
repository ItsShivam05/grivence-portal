"use client";

import { useEffect, useState } from "react";

// Animates a number from 0 to `value` (ease-out) when it first renders.
export default function CountUp({ value, duration = 900 }) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    let frame;
    const start = performance.now();
    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      setDisplay(Math.round(value * (1 - (1 - progress) ** 3)));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame); // cleanup if unmounted mid-animation
  }, [value, duration]);

  return <span aria-label={String(value)}>{display}</span>;
}
