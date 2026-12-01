import { useState } from "react";
import { useLang } from "../../i18n";
import { Breakout } from "./Breakout";
import { Chess } from "./Chess";
import { Game2048 } from "./Game2048";
import { Minesweeper } from "./Minesweeper";
import { Snake } from "./Snake";
import "./games.css";

type GameId = "snake" | "minesweeper" | "2048" | "breakout" | "chess";

const GAMES: { id: GameId; name: { tr: string; en: string } }[] = [
  { id: "snake", name: { tr: "Yılan", en: "Snake" } },
  { id: "minesweeper", name: { tr: "Mayın Tarlası", en: "Minesweeper" } },
  { id: "2048", name: { tr: "2048", en: "2048" } },
  { id: "breakout", name: { tr: "Tuğla Kırma", en: "Breakout" } },
  { id: "chess", name: { tr: "Satranç", en: "Chess" } },
];

/** Oyunlar uygulaması: üstte oyun seçici, altta seçili oyun. */
export function GamesApp() {
  const lang = useLang();
  const [sel, setSel] = useState<GameId>("snake");
  const game = (() => {
    switch (sel) {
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
  })();
  return (
    <div className="games-app">
      <div className="games-tabs" role="tablist">
        {GAMES.map((g) => (
          <button
            key={g.id}
            type="button"
            role="tab"
            aria-selected={sel === g.id}
            className={sel === g.id ? "btn small games-tab is-on" : "btn small games-tab"}
            onClick={() => setSel(g.id)}
          >
            {g.name[lang]}
          </button>
        ))}
      </div>
      {game}
    </div>
  );
}
