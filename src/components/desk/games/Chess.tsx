"use client";

import { Chess as ChessGame, type Square } from "chess.js";
import { useMemo, useState } from "react";
import type { Lang } from "@/content/site";

const GLYPH: Record<string, string> = { k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟" };
const FILES = "abcdefgh";

/** Two-player on one screen (hotseat). Rules come from chess.js. */
export function Chess({ lang }: { lang: Lang }) {
  const [fen, setFen] = useState(() => new ChessGame().fen());
  const [sel, setSel] = useState<Square | null>(null);
  const tr = lang === "tr";

  const game = useMemo(() => new ChessGame(fen), [fen]);
  const board = game.board();
  const turn = game.turn();
  const targets = sel ? new Set(game.moves({ square: sel, verbose: true }).map((m) => m.to)) : new Set<string>();
  const history = game.history();
  const last = history.length ? history[history.length - 1] : "";

  const squareName = (r: number, f: number) => `${FILES[f]}${8 - r}` as Square;

  const click = (sq: Square) => {
    const piece = game.get(sq);
    if (sel && targets.has(sq)) {
      const next = new ChessGame(fen);
      next.move({ from: sel, to: sq, promotion: "q" });
      setFen(next.fen());
      setSel(null);
      return;
    }
    if (piece && piece.color === turn) setSel(sq);
    else setSel(null);
  };

  const status = game.isCheckmate()
    ? tr ? `Mat! ${turn === "w" ? "Siyah" : "Beyaz"} kazandı.` : `Checkmate! ${turn === "w" ? "Black" : "White"} wins.`
    : game.isStalemate() || game.isDraw()
      ? tr ? "Berabere." : "Draw."
      : game.isCheck()
        ? tr ? "Şah!" : "Check!"
        : tr ? `Sıra: ${turn === "w" ? "Beyaz" : "Siyah"}` : `${turn === "w" ? "White" : "Black"} to move`;

  return (
    <div className="gm">
      <div className="gm-bar">
        <span>{status}</span>
        <span>{last}</span>
      </div>
      <div className="gm-chess" role="grid" aria-label={tr ? "Satranç tahtası" : "Chess board"}>
        {board.map((row, r) =>
          row.map((p, f) => {
            const sq = squareName(r, f);
            const dark = (r + f) % 2 === 1;
            const cls = [
              "gm-sq",
              dark ? "is-dark" : "is-light",
              sel === sq ? "is-sel" : "",
              targets.has(sq) ? "is-target" : "",
            ].join(" ");
            return (
              <button key={sq} type="button" className={cls} onClick={() => click(sq)} aria-label={sq}>
                {p && <span className={p.color === "w" ? "gm-piece is-w" : "gm-piece is-b"}>{GLYPH[p.type]}</span>}
              </button>
            );
          }),
        )}
      </div>
      <button
        type="button"
        className="gm-btn"
        onClick={() => {
          setFen(new ChessGame().fen());
          setSel(null);
        }}
      >
        {tr ? "Yeni oyun" : "New game"}
      </button>
    </div>
  );
}
