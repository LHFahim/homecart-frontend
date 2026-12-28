"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { FormError } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

import { createGame, getLobby, sendMove } from "./client";
import type { Game, Lobby } from "./types";

const TARGETS = [10, 20, 30];
const DEFAULT_TARGET = 20;
const POLL_MS = 4000;

export function LobbyScreen({ initialLobby }: { initialLobby: Lobby }) {
  const [lobby, setLobby] = useState(initialLobby);

  // Shows a game soon after someone else starts it.
  useEffect(() => {
    let cancelled = false;

    async function refresh() {
      if (document.visibilityState !== "visible") {
        return;
      }

      const next = await getLobby().catch(() => null);

      if (next && !cancelled) {
        setLobby(next);
      }
    }

    // The page may be a copy kept from before the last game.
    void refresh();
    const timer = window.setInterval(refresh, POLL_MS);
    document.addEventListener("visibilitychange", refresh);

    return () => {
      cancelled = true;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);

  return (
    <div className="mx-auto max-w-2xl">
      <Link
        href="/households"
        className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Carts
      </Link>
      <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
        Call Break
      </h1>

      {lobby.groups.length === 0 && (
        <p className="mt-4 text-muted-foreground">
          Create a household first, then add the people you want to play with.
        </p>
      )}
      {lobby.groups.map((group) => (
        <section
          key={group.id}
          className="mt-6 rounded-2xl border bg-card p-5 shadow-sm sm:p-6"
        >
          <h2 className="font-semibold">{group.name}</h2>
          {group.game ? (
            <CurrentGame game={group.game} />
          ) : (
            <NewGame groupId={group.id} />
          )}
        </section>
      ))}

      <HowToPlay />
    </div>
  );
}

function CurrentGame({ game }: { game: Game }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const people = game.seats
    .filter((seat, index) => !seat.isComputer && index !== game.mySeat)
    .map(({ name }) => name);
  const canJoin =
    game.mySeat === null && game.seats.some((seat) => seat.isComputer);

  async function handleOpen() {
    setPending(true);
    setError(null);

    try {
      if (canJoin) {
        await sendMove(game.id, { type: "join" });
      }

      router.push(`/games/call-break/${game.id}`);
    } catch (reason: unknown) {
      setPending(false);
      setError(
        reason instanceof Error ? reason.message : "Something went wrong.",
      );
    }
  }

  return (
    <>
      <p className="mt-1 mb-4 text-sm text-muted-foreground">
        {people.length > 0 ? `Game with ${people.join(" and ")}` : "Your game"}
        {game.round > 0 ? `, round ${game.round}` : ", not started yet"}. First
        to {game.target}.
      </p>
      <FormError message={error} />
      <Button
        className="w-full"
        disabled={pending}
        onClick={() => void handleOpen()}
      >
        {pending
          ? "Opening..."
          : canJoin
            ? "Join game"
            : game.mySeat === null
              ? "Watch game"
              : "Continue game"}
      </Button>
    </>
  );
}

function NewGame({ groupId }: { groupId: string }) {
  const router = useRouter();
  const [target, setTarget] = useState(DEFAULT_TARGET);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleCreate() {
    setPending(true);
    setError(null);

    try {
      const game = await createGame(groupId, target);
      router.push(`/games/call-break/${game.id}`);
    } catch (reason: unknown) {
      setPending(false);
      setError(
        reason instanceof Error ? reason.message : "Something went wrong.",
      );
    }
  }

  return (
    <>
      <fieldset className="mt-4 mb-5">
        <legend className="mb-2 text-sm font-medium">Play to</legend>
        <div className="grid grid-cols-3 gap-2">
          {TARGETS.map((value) => (
            <label
              key={value}
              className={cn(
                "flex h-12 cursor-pointer items-center justify-center rounded-lg border text-base font-semibold has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
                value === target
                  ? "border-brand-strong bg-brand-soft text-brand-strong"
                  : "border-input hover:bg-muted",
              )}
            >
              <input
                type="radio"
                name={`target-${groupId}`}
                value={value}
                checked={value === target}
                onChange={() => setTarget(value)}
                className="sr-only"
              />
              {value}
              <span className="sr-only"> points</span>
            </label>
          ))}
        </div>
      </fieldset>
      <FormError message={error} />
      <Button
        className="w-full"
        disabled={pending}
        onClick={() => void handleCreate()}
      >
        {pending ? "Starting..." : "New game"}
      </Button>
    </>
  );
}

function HowToPlay() {
  return (
    <details className="mt-6 rounded-2xl border bg-card px-5 shadow-sm sm:px-6">
      <summary className="flex min-h-14 cursor-pointer items-center font-semibold">
        How to play
      </summary>
      <ul className="list-disc space-y-2 pb-5 pl-5 text-sm text-muted-foreground">
        <li>
          Everyone gets 13 cards, then calls how many tricks they will win. The
          lowest call is 1.
        </li>
        <li>
          Follow the suit that was led if you have it. You can play any card of
          that suit, high or low.
        </li>
        <li>
          If you don&apos;t have that suit, you must play a spade if it would
          win. Otherwise play anything.
        </li>
        <li>Spades beat every other suit. The highest card wins the trick.</li>
        <li>
          Win at least as many tricks as you called and you score your call.
          Extra tricks earn nothing. Win fewer and you lose your call.
        </li>
        <li>
          The first to reach the target wins. If two people pass it together,
          the higher score wins. A tie goes to another round.
        </li>
      </ul>
    </details>
  );
}
