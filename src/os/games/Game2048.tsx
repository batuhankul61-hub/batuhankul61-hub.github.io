import type * as React from "react";

import { type PointerEvent as RPointerEvent, useState } from "react";
import type { Lang } from "./shared";
import { useBest } from "./shared";

const SIZE = 4;
type Board = number[][];
type Dir = "L" | "R" | "U" | "D";

const empty = (): Board => Array.from({ length: SIZE }, () => Array<number>(SIZE).fill(0));
const rev = (b: Board) => b.map((r) => [...r].reverse());
const transpose = (b: Board) => b[0].map((_, c) => b.map((r) => r[c]));

function slideLeft(b: Board): { board: Board; gained: number } {
  let gained = 0;
  const board = b.map((row) => {
    const vals = row.filter((v) => v);
    const out: number[] = [];
    for (let i = 0; i < vals.length; i++) {
      if (vals[i] === vals[i + 1]) {
        out.push(vals[i] * 2);
        gained += vals[i] * 2;
        i++;
      } else {
        out.push(vals[i]);
      }
    }
    while (out.length < SIZE) out.push(0);
    return out;
  });
  return { board, gained };
}

const ops: Record<Dir, { pre: (b: Board) => Board; post: (b: Board) => Board }> = {
  L: { pre: (b) => b, post: (b) => b },
  R: { pre: rev, post: rev },
  U: { pre: transpose, post: transpose },
  D: { pre: (b) => rev(transpose(b)), post: (b) => transpose(rev(b)) },
};

function shift(b: Board, dir: Dir): { board: Board; gained: number; moved: boolean } {
  const r = slideLeft(ops[dir].pre(b));
  const board = ops[dir].post(r.board);
  const moved = board.some((row, y) => row.some((v, x) => v !== b[y][x]));
  return { board, gained: r.gained, moved };
}

function spawn(b: Board): Board {
  const free: [number, number][] = [];
  b.forEach((row, y) => row.forEach((v, x) => v === 0 && free.push([x, y])));
  if (!free.length) return b;
  const [x, y] = free[Math.floor(Math.random() * free.length)];
  const next = b.map((r) => [...r]);
  next[y][x] = Math.random() < 0.9 ? 2 : 4;
  return next;
}

function newGame(): Board {
  return spawn(spawn(empty()));
}

const KEY_DIR: Record<string, Dir> = { ArrowLeft: "L", ArrowRight: "R", ArrowUp: "U", ArrowDown: "D" };

export function Game2048({ lang }: { lang: Lang }) {
  const [board, setBoard] = useState<Board>(newGame);
  const [score, setScore] = useState(0);
  const [best, saveBest] = useBest("2048");
  const [swipe, setSwipe] = useState<{ x: number; y: number } | null>(null);
  const tr = lang === "tr";

  const canMove = (b: Board) => (["L", "R", "U", "D"] as Dir[]).some((d) => shift(b, d).moved);
  const over = !canMove(board);
  const won = board.some((row) => row.includes(2048));

  const play = (dir: Dir) => {
    if (over) return;
    const r = shift(board, dir);
    if (!r.moved) return;
    const nextScore = score + r.gained;
    setScore(nextScore);
    saveBest(nextScore);
    setBoard(spawn(r.board));
  };

  const onKey = (e: React.KeyboardEvent) => {
    const d = KEY_DIR[e.key];
    if (!d) return;
    e.preventDefault();
    play(d);
  };

  const onDown = (e: RPointerEvent<HTMLDivElement>) => setSwipe({ x: e.clientX, y: e.clientY });
  const onUp = (e: RPointerEvent<HTMLDivElement>) => {
    if (!swipe) return;
    const dx = e.clientX - swipe.x;
    const dy = e.clientY - swipe.y;
    setSwipe(null);
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
    play(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "R" : "L") : dy > 0 ? "D" : "U");
  };

  const restart = () => {
    setBoard(newGame());
    setScore(0);
  };

  return (
    <div className="gm" tabIndex={0} onKeyDown={onKey} role="application" aria-label="2048">
      <div className="gm-bar">
        <span>{tr ? "Skor" : "Score"}: {score}</span>
        <span>{tr ? "En iyi" : "Best"}: {best}</span>
      </div>
      <div className="gm-grid2048" onPointerDown={onDown} onPointerUp={onUp} onPointerCancel={() => setSwipe(null)}>
        {board.flat().map((v, i) => (
          <div key={i} className={`gm-tile t${v}`}>
            {v || ""}
          </div>
        ))}
      </div>
      <div className="gm-msg">
        {won
          ? tr ? "2048! Devam edebilirsin." : "2048! You can keep going."
          : over
            ? tr ? "Hamle kalmadı." : "No moves left."
            : tr ? "Ok tuşları veya kaydırma ile oyna." : "Play with arrow keys or swipe."}
      </div>
      <button type="button" className="gm-btn" onClick={restart}>
        {tr ? "Yeniden başlat" : "Restart"}
      </button>
    </div>
  );
}
