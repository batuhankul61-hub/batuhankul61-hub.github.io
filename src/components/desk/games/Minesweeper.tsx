"use client";

import { useState } from "react";
import type { Lang } from "@/content/site";

const W = 9;
const H = 9;
const MINES = 10;

type Cell = { mine: boolean; open: boolean; flag: boolean; n: number };

function neighbors(i: number): number[] {
  const x = i % W;
  const y = Math.floor(i / W);
  const out: number[] = [];
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue;
      const nx = x + dx;
      const ny = y + dy;
      if (nx >= 0 && ny >= 0 && nx < W && ny < H) out.push(ny * W + nx);
    }
  }
  return out;
}

/** First click is always safe: mines are placed after it, avoiding that cell. */
function build(safe: number): Cell[] {
  const cells: Cell[] = Array.from({ length: W * H }, () => ({ mine: false, open: false, flag: false, n: 0 }));
  let placed = 0;
  while (placed < MINES) {
    const i = Math.floor(Math.random() * W * H);
    if (i === safe || cells[i].mine) continue;
    cells[i].mine = true;
    placed++;
  }
  cells.forEach((c, i) => {
    c.n = neighbors(i).filter((j) => cells[j].mine).length;
  });
  return cells;
}

function flood(cells: Cell[], start: number) {
  const stack = [start];
  while (stack.length) {
    const i = stack.pop()!;
    const c = cells[i];
    if (c.open || c.flag) continue;
    c.open = true;
    if (c.n === 0 && !c.mine) stack.push(...neighbors(i));
  }
}

export function Minesweeper({ lang }: { lang: Lang }) {
  const [cells, setCells] = useState<Cell[] | null>(null);
  const tr = lang === "tr";

  const lost = !!cells && cells.some((c) => c.mine && c.open);
  const won = !!cells && !lost && cells.every((c) => c.mine || c.open);
  const flags = cells ? cells.filter((c) => c.flag).length : 0;

  const reveal = (i: number) => {
    if (lost || won) return;
    setCells((prev) => {
      const next = (prev ?? build(i)).map((c) => ({ ...c }));
      if (next[i].open || next[i].flag) return next;
      if (next[i].mine) {
        next.forEach((c) => {
          if (c.mine) c.open = true;
        });
        return next;
      }
      flood(next, i);
      return next;
    });
  };

  const toggleFlag = (i: number) => {
    if (lost || won || !cells || cells[i].open) return;
    setCells(cells.map((c, j) => (j === i ? { ...c, flag: !c.flag } : c)));
  };

  const reset = () => setCells(null);

  const status = won ? (tr ? "Kazandın!" : "You won!") : lost ? (tr ? "Mayına bastın." : "You hit a mine.") : tr ? "Sol tık: aç · Sağ tık: bayrak" : "Left click: open · Right click: flag";

  return (
    <div className="gm">
      <div className="gm-bar">
        <span>{tr ? "Mayın" : "Mines"}: {MINES - flags}</span>
        <span>{status}</span>
      </div>
      <div className="gm-mine" style={{ gridTemplateColumns: `repeat(${W}, 1fr)` }}>
        {Array.from({ length: W * H }, (_, i) => {
          const c = cells?.[i];
          const open = !!c?.open;
          const label = !c ? "" : open ? (c.mine ? "✹" : c.n > 0 ? String(c.n) : "") : c.flag ? "⚑" : "";
          const cls = ["gm-cell", open ? "is-open" : "", open && c?.mine ? "is-mine" : "", open && c && c.n > 0 && !c.mine ? `n${c.n}` : ""].join(" ");
          return (
            <button
              key={i}
              type="button"
              className={cls}
              onClick={() => reveal(i)}
              onContextMenu={(e) => {
                e.preventDefault();
                toggleFlag(i);
              }}
              aria-label={`${Math.floor(i / W) + 1}-${(i % W) + 1}`}
            >
              {label}
            </button>
          );
        })}
      </div>
      <button type="button" className="gm-btn" onClick={reset}>
        {tr ? "Yeni oyun" : "New game"}
      </button>
    </div>
  );
}
