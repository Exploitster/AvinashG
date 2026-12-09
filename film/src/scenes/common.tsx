import React from "react";
import { prog } from "../lib/clock";
import { Chapter } from "../lib/types";

export type SceneProps = { t: number; c: Chapter };

/** A shot inside a chapter: fades in at `from`, gone at `to`. Later shots draw on top. */
export function Shot({ t, from, to = 1e9, fade = 0.45, children }: { t: number; from: number; to?: number; fade?: number; children: React.ReactNode }) {
  if (t < from - 0.001 || t > to) return null;
  const o = from <= 0 ? 1 : prog(t, from, fade, (x) => x);
  return <g opacity={o}>{children}</g>;
}

/** Walk phase for a figure that has covered `dx` px at scale `s`. */
export const stride = (dx: number, s = 1) => (dx / (166 * s)) * Math.PI;

/** A trekking pack lying on the ground (the same pack the figure wears). */
export function Pack({ x, y, s = 1, r = 0 }: { x: number; y: number; s?: number; r?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
      <rect x={-35} y={-150} width={70} height={150} rx={22} fill="#c8562e" />
      <rect x={-31} y={-72} width={62} height={44} rx={12} fill="#a9431f" />
      <rect x={-40} y={-178} width={80} height={30} rx={15} fill="#3d6b52" />
      <path d="M -20 -140 Q -46 -90 -22 -40" stroke="#7a2e14" strokeWidth={8} fill="none" />
    </g>
  );
}
