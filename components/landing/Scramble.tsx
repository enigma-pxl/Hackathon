"use client";

import { useEffect, useState } from "react";

const GLYPHS = "§¶†‡©®™✓⚖№∆#&%";

function scrambled(text: string, frame: number, settled: number) {
  let s = "";
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    s += ch === " " || i < settled ? ch : GLYPHS[(i * 7 + frame) % GLYPHS.length];
  }
  return s;
}

/**
 * Text that "decodes" from legal glyphs into the real letters, left to right.
 * Re-runs whenever `text` changes (e.g. switching EN ↔ LT). Screen readers get the plain text.
 */
export function Scramble({ text, className = "", delay = 0, speed = 28 }: { text: string; className?: string; delay?: number; speed?: number }) {
  const [out, setOut] = useState(() => scrambled(text, 0, 0));

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setOut(text);
      return;
    }
    let frame = 0;
    let id: ReturnType<typeof setInterval> | undefined;
    const start = setTimeout(() => {
      id = setInterval(() => {
        frame++;
        const settled = Math.floor(frame / 2);
        setOut(scrambled(text, frame, settled));
        if (settled >= text.length) clearInterval(id);
      }, speed);
    }, delay);
    return () => {
      clearTimeout(start);
      if (id) clearInterval(id);
    };
  }, [text, delay, speed]);

  return (
    <span className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden>{out}</span>
    </span>
  );
}
