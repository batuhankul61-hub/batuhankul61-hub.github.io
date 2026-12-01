
import { useCallback, useEffect, useState } from "react";

const KEY = (id: string) => `game-best:${id}`;

/** Best score per game, persisted in localStorage. Only raises, never lowers. */
export function useBest(id: string) {
  const [best, setBest] = useState(0);

  useEffect(() => {
    const v = Number(window.localStorage.getItem(KEY(id)));
    if (Number.isFinite(v) && v > 0) setBest(v);
  }, [id]);

  const save = useCallback(
    (score: number) => {
      setBest((prev) => {
        if (score <= prev) return prev;
        window.localStorage.setItem(KEY(id), String(score));
        return score;
      });
    },
    [id],
  );

  return [best, save] as const;
}

/** UI language: the OS passes "tr" or "en". */
export type Lang = "tr" | "en";
