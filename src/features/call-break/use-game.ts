"use client";

import { useCallback, useEffect, useState } from "react";

import { getGame, sendMove, type Move } from "./client";
import type { Game } from "./types";

const POLL_MS = 1500;

/** Keeps the game up to date with the other players' moves. */
export function useGame(initialGame: Game) {
  const [game, setGame] = useState(initialGame);
  const [pendingMove, setPendingMove] = useState<Move | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { id, status } = game;
  const isOver = status === "finished" || status === "ended";

  // Answers can arrive out of order, so never go back to an older version.
  const update = useCallback((next: Game) => {
    setGame((current) => (next.version >= current.version ? next : current));
  }, []);

  useEffect(() => {
    if (isOver) {
      return;
    }

    let cancelled = false;
    let inFlight = false;

    async function refresh() {
      if (inFlight || document.visibilityState !== "visible") {
        return;
      }

      inFlight = true;

      try {
        const next = await getGame(id);

        if (!cancelled) {
          update(next);
        }
      } catch {
        // Offline or the server is waking up: the next check tries again.
      } finally {
        inFlight = false;
      }
    }

    const timer = window.setInterval(refresh, POLL_MS);
    document.addEventListener("visibilitychange", refresh);

    return () => {
      cancelled = true;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [id, isOver, update]);

  const move = useCallback(
    async (next: Move) => {
      setError(null);
      setPendingMove(next);

      try {
        update(await sendMove(id, next));
      } catch (reason: unknown) {
        setError(
          reason instanceof Error ? reason.message : "Something went wrong.",
        );
      } finally {
        setPendingMove(null);
      }
    },
    [id, update],
  );

  return { game, move, pendingMove, error };
}
