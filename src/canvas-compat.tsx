/*
 * Small stand-ins for the three "grok/canvas" building blocks the EBLL mockup
 * used (Image, Floating, useGrokTheme), so the mockup code runs unchanged as a
 * normal React site. They copy the mockup kit's markup and sizing so the site
 * looks the same as the board-reviewed mockup.
 */
import type { CSSProperties, ReactNode } from "react";

type Size = number | string | undefined;

function aspectRatio(ratio: Size): string | undefined {
  if (typeof ratio === "number") return ratio > 0 ? ratio + " / 1" : undefined;
  if (typeof ratio !== "string") return undefined;
  const m = /^\s*(\d+(?:\.\d+)?)\s*(?:[/:]\s*(\d+(?:\.\d+)?))?\s*$/.exec(ratio);
  if (!m) return undefined;
  const a = Number(m[1]);
  const b = m[2] === undefined ? 1 : Number(m[2]);
  return a > 0 && b > 0 ? a + " / " + b : undefined;
}

export function Image({ src, alt, width, height, ratio, fit }: { src: string; alt: string; width?: Size; height?: number; ratio?: Size; fit?: "cover" | "contain" }) {
  const ar = height === undefined ? aspectRatio(ratio) : undefined;
  const fixed = height !== undefined || ar !== undefined;
  const figure: CSSProperties = { margin: 0, display: "flex", flexDirection: "column", gap: 8, width: width ?? "100%", maxWidth: "100%" };
  const frame: CSSProperties = {
    position: "relative",
    boxSizing: "border-box",
    width: "100%",
    maxWidth: "100%",
    overflow: "hidden",
    borderRadius: 8,
    ...(height !== undefined ? { height } : ar !== undefined ? { aspectRatio: ar } : {}),
  };
  const img: CSSProperties = {
    display: "block",
    width: "100%",
    maxWidth: "100%",
    height: fixed ? "100%" : "auto",
    objectFit: fit ?? "contain",
    position: fixed ? "relative" : undefined,
  };
  return (
    <figure style={figure}>
      <div style={frame}>
        <img src={src} alt={alt} decoding="async" style={img} />
      </div>
    </figure>
  );
}

/** Fixed overlay pinned to the bottom-right corner (used by the Ask EBLL button). */
export function Floating({ children }: { edge?: "top" | "bottom"; align?: "start" | "center" | "end"; children: ReactNode }) {
  return (
    <div
      data-floating="bottom"
      style={{ position: "fixed", bottom: 16, insetInlineEnd: 16, zIndex: 1, display: "flex", alignItems: "center", gap: 8, maxWidth: "calc(100vw - 32px)", boxSizing: "border-box" }}
    >
      {children}
    </div>
  );
}

/** The mockup read the host font from the canvas theme; the site uses its own font stack. */
export function useGrokTheme(): { font: { family: string } } {
  return { font: { family: "system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif" } };
}
