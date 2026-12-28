"use client";

import { useEffect, useState } from "react";

import type { Game } from "./types";

const CARD_MS = 650;
/** How long a full trick stays put before the winner takes it. */
const HOLD_MS = 900;
export const COLLECT_MS = 550;

/**
 * The server answers with several cards at once, because the computer plays
 * instantly. This lays them down one at a time so people can follow, then
 * slides each finished trick to its winner.
 */
export function usePlayback({ round, plays, mySeat, trickWinners }: Game) {
  const [position, setPosition] = useState({
    round,
    shown: plays.length,
    // How many cards have been cleared away in finished tricks.
    cleared: plays.length - (plays.length % 4),
    collecting: false,
  });

  // A new round starts from an empty table.
  const { cleared, collecting, ...saved } =
    position.round === round
      ? position
      : { shown: 0, cleared: 0, collecting: false };

  // My own card is already on the table by the time the server confirms it.
  const isMyCardNext =
    saved.shown - cleared < 4 && plays[saved.shown]?.seat === mySeat;
  const shown = saved.shown + (isMyCardNext ? 1 : 0);
  const trickIsFull = shown - cleared === 4;
  const caughtUp = shown === plays.length;

  useEffect(() => {
    if (caughtUp && !trickIsFull) {
      return;
    }

    const next = trickIsFull
      ? collecting
        ? { round, shown, cleared: shown, collecting: false }
        : { round, shown, cleared, collecting: true }
      : { round, shown: shown + 1, cleared, collecting: false };
    const timer = window.setTimeout(
      () => setPosition(next),
      trickIsFull ? (collecting ? COLLECT_MS : HOLD_MS) : CARD_MS,
    );

    return () => window.clearTimeout(timer);
  }, [round, shown, cleared, collecting, caughtUp, trickIsFull]);

  const tricksTaken = cleared / 4;

  return {
    trick: plays.slice(cleared, shown),
    /** Finished tricks the player has seen, for counting who won what. */
    tricksTaken,
    nextSeat: caughtUp ? null : plays[shown].seat,
    /** Who is taking the finished trick on the table. */
    takingSeat: trickIsFull ? trickWinners[tricksTaken] : null,
    collecting,
    settled: caughtUp && !trickIsFull,
  };
}
