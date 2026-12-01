import type * as React from "react";

import { useEffect, useRef, useState } from "react";
import type { Lang } from "./shared";
import { useBest } from "./shared";

const W = 320;
const H = 240;
const PW = 56;
const PH = 7;
const PY = H - 18;
const R = 4;
const COLS = 8;
const ROWS = 5;
const BW = 34;
const BH = 10;
const GAP = 4;
const TOP = 26;
const LEFT = (W - (COLS * (BW + GAP) - GAP)) / 2;

type Status = "idle" | "playing" | "won" | "lost";
type Sim = {
  status: Status;
  px: number;
  bx: number;
  by: number;
  vx: number;
  vy: number;
  bricks: boolean[];
  lives: number;
  score: number;
  left: boolean;
  right: boolean;
};

const SPEED = 3.2;
const BRICK_COLORS =["#c0503a", "#d9914a", "#c9b44a", "#5f9a6a", "#4f7fb0"];

function fresh(): Sim {
  return {
    status: "idle",
    px: W / 2 - PW / 2,
    bx: W / 2,
    by: PY - R - 1,
    vx: 2,
    vy: -2.4,
    bricks: Array<boolean>(ROWS * COLS).fill(true),
    lives: 3,
    score: 0,
    left: false,
    right: false,
  };
}

function brickRect(i: number) {
  const c = i % COLS;
  const r = Math.floor(i / COLS);
  return { x: LEFT + c * (BW + GAP), y: TOP + r * (BH + GAP), w: BW, h: BH, r };
}

export function Breakout({ lang }: { lang: Lang }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const sim = useRef<Sim>(fresh());
  const [status, setStatus] = useState<Status>("idle");
  const [score, setScore] = useState(0);
  const [best, saveBest] = useBest("breakout");
  const tr = lang === "tr";

  useEffect(() => {
    const c = canvas.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx) return;
    let raf = 0;

    const endWith = (s: Sim, st: Status) => {
      s.status = st;
      setStatus(st);
      saveBest(s.score);
    };

    const step = () => {
      const s = sim.current;
      if (s.status === "playing") {
        if (s.left) s.px = Math.max(0, s.px - 4);
        if (s.right) s.px = Math.min(W - PW, s.px + 4);
        s.bx += s.vx;
        s.by += s.vy;

        if (s.bx < R) {
          s.bx = R;
          s.vx = Math.abs(s.vx);
        } else if (s.bx > W - R) {
          s.bx = W - R;
          s.vx = -Math.abs(s.vx);
        }
        if (s.by < R) {
          s.by = R;
          s.vy = Math.abs(s.vy);
        }

        // paddle: deflect based on where the ball hit it
        if (s.vy > 0 && s.by + R >= PY && s.by + R <= PY + PH + 4 && s.bx >= s.px - R && s.bx <= s.px + PW + R) {
          const t = Math.max(-1, Math.min(1, (s.bx - (s.px + PW / 2)) / (PW / 2)));
          s.vx = t * 2.2;
          s.vy = -Math.sqrt(SPEED * SPEED - s.vx * s.vx); // keep constant speed
          s.by = PY - R;
        }

        // bricks
        for (let i = 0; i < s.bricks.length; i++) {
          if (!s.bricks[i]) continue;
          const b = brickRect(i);
          if (s.bx + R >= b.x && s.bx - R <= b.x + b.w && s.by + R >= b.y && s.by - R <= b.y + b.h) {
            s.bricks[i] = false;
            s.score += 10;
            setScore(s.score);
            const overlapX = Math.min(s.bx + R - b.x, b.x + b.w - (s.bx - R));
            const overlapY = Math.min(s.by + R - b.y, b.y + b.h - (s.by - R));
            if (overlapX < overlapY) s.vx = -s.vx;
            else s.vy = -s.vy;
            if (s.bricks.every((v) => !v)) endWith(s, "won");
            break;
          }
        }

        // missed the ball
        if (s.by > H + R) {
          s.lives -= 1;
          if (s.lives <= 0) endWith(s, "lost");
          else {
            s.bx = s.px + PW / 2;
            s.by = PY - R - 1;
            s.vx = 2;
            s.vy = -2.4;
            s.status = "idle";
            setStatus("idle");
          }
        }
      }

      // draw
      ctx.fillStyle = "#f4efe6";
      ctx.fillRect(0, 0, W, H);
      s.bricks.forEach((alive, i) => {
        if (!alive) return;
        const b = brickRect(i);
        ctx.fillStyle = BRICK_COLORS[b.r % BRICK_COLORS.length];
        ctx.fillRect(b.x, b.y, b.w, b.h);
      });
      ctx.fillStyle = "#2b2b2b";
      ctx.fillRect(s.px, PY, PW, PH);
      ctx.beginPath();
      ctx.arc(s.bx, s.by, R, 0, Math.PI * 2);
      ctx.fillStyle = "#2b2b2b";
      ctx.fill();
      ctx.fillStyle = "#2b2b2b";
      ctx.font = "11px sans-serif";
      ctx.fillText(`${tr ? "Can" : "Lives"}: ${s.lives}`, 6, 14);
      ctx.textAlign = "right";
      ctx.fillText(`${tr ? "Skor" : "Score"}: ${s.score}`, W - 6, 14);
      ctx.textAlign = "left";

      raf = requestAnimationFrame(step);
    };

    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [tr, saveBest]);

  const start = () => {
    const s = sim.current;
    if (s.status === "playing") return;
    if (s.status === "won" || s.status === "lost") {
      sim.current = fresh();
      setScore(0);
    }
    sim.current.status = "playing";
    setStatus("playing");
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowLeft") sim.current.left = true;
    else if (e.key === "ArrowRight") sim.current.right = true;
    else if (e.key === " " || e.key === "Enter") start();
    else return;
    e.preventDefault();
  };
  const onKeyUp = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowLeft") sim.current.left = false;
    if (e.key === "ArrowRight") sim.current.right = false;
  };

  const onMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) * W) / rect.width;
    sim.current.px = Math.max(0, Math.min(W - PW, x - PW / 2));
  };

  const message =
    status === "won" ? (tr ? "Kazandın! Tekrar için tıkla." : "You won! Click to play again.")
    : status === "lost" ? (tr ? "Oyun bitti. Tekrar için tıkla." : "Game over. Click to play again.")
    : status === "idle" ? (tr ? "Başlamak için boşluk tuşuna bas veya tıkla." : "Press space or click to start.")
    : tr ? "Fare ya da ok tuşları ile kürekle." : "Move with the mouse or arrow keys.";

  return (
    <div className="gm" tabIndex={0} onKeyDown={onKeyDown} onKeyUp={onKeyUp} role="application" aria-label={tr ? "Tuğla kırma" : "Breakout"}>
      <div className="gm-bar">
        <span>{tr ? "Skor" : "Score"}: {score}</span>
        <span>{tr ? "En iyi" : "Best"}: {best}</span>
      </div>
      <canvas
        ref={canvas}
        width={W}
        height={H}
        className="gm-canvas"
        onPointerMove={onMove}
        onPointerDown={start}
        aria-hidden="true"
      />
      <div className="gm-msg">{message}</div>
    </div>
  );
}
