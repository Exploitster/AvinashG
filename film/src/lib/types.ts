export type Word = { w: string; s: number; e: number };
export type Line = { id: string; text: string; start: number; dur: number; words: Word[] };
export type Chapter = { id: string; title: string; head: string; sub: string; org: string; when: string; start: number; end: number; lines: Line[] };
