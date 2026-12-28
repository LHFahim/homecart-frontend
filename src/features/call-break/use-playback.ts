"use client";

import { useEffect, useState } from "react";

import type { Game } from "./types";

const CARD_MS = 650;
const TRICK_MS = 1500;

/**
 * The server answers with several cards at once, because the computer plays
 * instantly. This lays them down one at a time so people can follow.
 */
export function usePlayback({ round, plays }: Game) {
  const [position, setPosition] = useState({
    round,
    shown: plays.length,
    // How many cards have been cleared away in finished tricks.
    cleared: plays.length - (plays.length % 4),
  });

  // A new round starts from an empty table.
  const { shown, cleared } =
    position.round === round ? position : { shown: 0, cleared: 0 };
  const trickIsFull = shown - cleared === 4;
  const caughtUp = shown === plays.length;

  useEffect(() => {
    if (caughtUp && !trickIsFull) {
      return;
    }

    const timer = window.setTimeout(
      () =>
        setPosition(
          trickIsFull
            ? { round, shown, cleared: shown }
            : { round, shown: shown + 1, cleared },
        ),
      trickIsFull ? TRICK_MS : CARD_MS,
    );

    return () => window.clearTimeout(timer);
  }, [round, shown, cleared, caughtUp, trickIsFull]);

  return {
    trick: plays.slice(cleared, shown),
    /** Finished tricks the player has seen, for counting who won what. */
    tricksShown: Math.floor(shown / 4),
    nextSeat: caughtUp ? null : plays[shown].seat,
    trickIsFull,
    caughtUp,
    settled: caughtUp && !trickIsFull,
  };
}
