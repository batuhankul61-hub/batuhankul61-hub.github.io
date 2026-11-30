"use client";

import type { Lang } from "@/content/site";
import { Breakout } from "./Breakout";
import { Chess } from "./Chess";
import { Game2048 } from "./Game2048";
import { Minesweeper } from "./Minesweeper";
import { Snake } from "./Snake";
import "./games.css";

export type GameId = "snake" | "minesweeper" | "2048" | "breakout" | "chess";

export const GAMES: { id: GameId; name: Record<Lang, string>; mark: string; hue: number }[] = [
  { id: "snake", name: { tr: "Yılan", en: "Snake" }, mark: "S", hue: 141 },
  { id: "minesweeper", name: { tr: "Mayın Tarlası", en: "Minesweeper" }, mark: "M", hue: 210 },
  { id: "2048", name: { tr: "2048", en: "2048" }, mark: "2", hue: 36 },
  { id: "breakout", name: { tr: "Tuğla Kırma", en: "Breakout" }, mark: "B", hue: 4 },
  { id: "chess", name: { tr: "Satranç", en: "Chess" }, mark: "♞", hue: 265 },
];

export const GAMES_FOLDER: Record<Lang, string> = { tr: "Oyunlar", en: "Games" };

export function gameName(id: string, lang: Lang): string {
  return GAMES.find((g) => g.id === id)?.name[lang] ?? "";
}

export function GameBody({ id, lang }: { id: GameId; lang: Lang }) {
  switch (id) {
    case "snake":
      return <Snake lang={lang} />;
    case "minesweeper":
      return <Minesweeper lang={lang} />;
    case "2048":
      return <Game2048 lang={lang} />;
    case "breakout":
      return <Breakout lang={lang} />;
    case "chess":
      return <Chess lang={lang} />;
  }
}
