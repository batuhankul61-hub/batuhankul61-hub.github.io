import type * as React from "react";

import { useEffect, useRef, useState } from "react";
import type { Lang } from "./shared";
import { useBest } from "./shared";

const N = 16;
type P = { x: number; y: number };
type S = { snake: P[]; dir: P; food: P; score: number; over: boolean };

const KEYS: Record<string, P> = {
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
};

function freeCell(snake: P[]): P {
  for (;;) {
    const p = { x: Math.floor(Math.random() * N), y: Math.floor(Math.random() * N) };
    if (!snake.some((s) => s.x === p.x && s.y === p.y)) return p;
  }
}

function start(): S {
  const snake = [
    { x: 7, y: 8 },
    { x: 6, y: 8 },
    { x: 5, y: 8 },
  ];
  return { snake, dir: { x: 1, y: 0 }, food: freeCell(snake), score: 0, over: false };
}

export function Snake({ lang }: { lang: Lang }) {
  const [g, setG] = useState<S>(start);
  const [running, setRunning] = useState(false);
  const [best, saveBest] = useBest("snake");
  const gRef = useRef(g);
  gRef.current = g;
  const queued = useRef<P | null>(null);

  useEffect(() => {
    if (!running || g.over) return;
    const id = setInterval(() => {
      setG((s) => {
        if (s.over) return s;
        const d = queued.current ?? s.dir;
        queued.current = null;
        const head = { x: s.snake[0].x + d.x, y: s.snake[0].y + d.y };
        const wall = head.x < 0 || head.y < 0 || head.x >= N || head.y >= N;
        const self = s.snake.some((p) => p.x === head.x && p.y === head.y);
        if (wall || self) return { ...s, dir: d, over: true };
        const ate = head.x === s.food.x && head.y === s.food.y;
        const snake = [head, ...(ate ? s.snake : s.snake.slice(0, -1))];
        return { snake, dir: d, food: ate ? freeCell(snake) : s.food, score: s.score + (ate ? 1 : 0), over: false };
      });
    }, 120);
    return () => clearInterval(id);
  }, [running, g.over]);

  useEffect(() => {
    if (g.over) saveBest(g.score);
  }, [g.over, g.score, saveBest]);

  const onKey = (e: React.KeyboardEvent) => {
    const d = KEYS[e.key];
    if (!d) return;
    e.preventDefault();
    if (!running && !gRef.current.over) setRunning(true);
    const cur = queued.current ?? gRef.current.dir;
    if (cur.x + d.x === 0 && cur.y + d.y === 0) return; // no instant reversal
    queued.current = d;
  };

  const restart = () => {
    queued.current = null;
    setG(start());
    setRunning(false);
  };

  const cells: React.ReactNode[] = [];
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const i = g.snake.findIndex((p) => p.x === x && p.y === y);
      const isFood = g.food.x === x && g.food.y === y;
      const cls = ["gm-cell", i === 0 ? "is-head" : i > 0 ? "is-snake" : "", isFood ? "is-food" : ""].join(" ");
      cells.push(<div key={`${x}-${y}`} className={cls} />);
    }
  }

  const tr = lang === "tr";
  return (
    <div className="gm" tabIndex={0} onKeyDown={onKey} role="application" aria-label={tr ? "Yılan oyunu" : "Snake game"}>
      <div className="gm-bar">
        <span>{tr ? "Skor" : "Score"}: {g.score}</span>
        <span>{tr ? "En iyi" : "Best"}: {best}</span>
      </div>
      <div className="gm-snake" style={{ gridTemplateColumns: `repeat(${N}, 1fr)` }}>
        {cells}
      </div>
      <div className="gm-msg">
        {g.over
          ? tr ? "Oyun bitti." : "Game over."
          : running
            ? tr ? "Ok tuşları ile yönlen." : "Steer with the arrow keys."
            : tr ? "Başlamak için bir ok tuşuna bas." : "Press an arrow key to start."}
      </div>
      <button type="button" className="gm-btn" onClick={restart}>
        {g.over ? (tr ? "Tekrar oyna" : "Play again") : tr ? "Yeniden başlat" : "Restart"}
      </button>
    </div>
  );
}
