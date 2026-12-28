"use client";

import { ArrowLeft, Flag, Volume2, VolumeX } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { ConfirmDialog, Dialog, FormError } from "@/components/ui/dialog";
import { MenuItem, RowMenu } from "@/components/ui/menu";
import { cn } from "@/lib/utils";

import { createGame } from "./client";
import { GameTable } from "./game-table";
import { CardFace, preloadCards, sortHand } from "./playing-card";
import { RoundResult, ScoreHistory, seatName } from "./score-table";
import type { Game } from "./types";
import { useGame } from "./use-game";
import { usePlayback } from "./use-playback";
import { useSounds } from "./use-sounds";

const LOBBY = "/games/call-break";
const CALLS = Array.from({ length: 13 }, (_, index) => index + 1);

export function GameScreen({ initialGame }: { initialGame: Game }) {
  const router = useRouter();
  const { game, move, pendingMove, error } = useGame(initialGame);
  const playback = usePlayback(game);
  const { soundOn, toggleSound } = useSounds({
    collecting: playback.collecting,
    won: game.status === "finished" && playback.settled,
  });
  const [dialog, setDialog] = useState<"scores" | "end" | null>(null);
  const [replay, setReplay] = useState<{ pending: boolean; error?: string }>({
    pending: false,
  });

  const { status, mySeat } = game;

  useEffect(preloadCards, []);

  const pending = pendingMove !== null;
  const isMyTurn = mySeat !== null && game.turn === mySeat;

  // Lay my card down at once instead of waiting for the server.
  const myCard = pendingMove?.type === "play" ? pendingMove.card : null;
  const trick =
    myCard !== null &&
    mySeat !== null &&
    !game.plays.some(({ card }) => card === myCard)
      ? [...playback.trick, { seat: mySeat, card: myCard }]
      : playback.trick;
  const canPlay =
    status === "playing" && isMyTurn && playback.settled && !pending;

  // Cards still on their way to the table must not give the result away.
  const roundIsShown =
    playback.settled && (status === "round-over" || status === "finished");
  const activeSeat =
    playback.takingSeat ??
    playback.nextSeat ??
    (myCard === null && (status === "calling" || status === "playing")
      ? game.turn
      : null);

  function getMessage(): string {
    if (activeSeat === null) {
      return "";
    }

    if (playback.takingSeat !== null) {
      return activeSeat === mySeat
        ? "You win the trick"
        : `${seatName(game, activeSeat)} wins the trick`;
    }

    if (activeSeat !== mySeat || !playback.settled) {
      return `${seatName(game, activeSeat)}${activeSeat === mySeat ? "r" : "'s"} turn`;
    }

    return status === "calling"
      ? "How many tricks will you win?"
      : "Your turn. Tap a card to play it.";
  }

  async function handleReplay() {
    setReplay({ pending: true });

    try {
      const next = await createGame(game.groupId, game.target);
      router.push(`${LOBBY}/${next.id}`);
    } catch (reason: unknown) {
      setReplay({
        pending: false,
        error: reason instanceof Error ? reason.message : undefined,
      });
    }
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="flex min-h-11 items-center justify-between gap-2">
        <Link
          href={LOBBY}
          className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          Call Break
        </Link>
        <div className="flex items-center gap-1">
          {game.rounds.length > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setDialog("scores")}
            >
              Scores
            </Button>
          )}
          {mySeat !== null && status !== "finished" && status !== "ended" && (
            <RowMenu label="Game options">
              <MenuItem onSelect={toggleSound}>
                {soundOn ? <VolumeX /> : <Volume2 />}
                {soundOn ? "Turn sound off" : "Turn sound on"}
              </MenuItem>
              <MenuItem
                onSelect={() => setDialog("end")}
                className="text-destructive"
              >
                <Flag />
                End game
              </MenuItem>
            </RowMenu>
          )}
        </div>
      </div>
      <h1 className="mb-3 flex flex-wrap items-baseline gap-x-2 text-lg font-semibold">
        {game.round === 0 ? "New game" : `Round ${game.round}`}
        <span className="text-sm font-normal text-muted-foreground">
          First to {game.target}
          {mySeat !== null &&
            game.rounds.length > 0 &&
            playback.settled &&
            ` · You have ${String(game.scores[mySeat]).replace("-", "−")}`}
        </span>
      </h1>

      {status === "ended" ? (
        <Panel title="This game was ended">
          <p className="mb-5 text-sm text-muted-foreground">
            Nobody won. You can start a new one any time.
          </p>
          <Button asChild className="w-full">
            <Link href={LOBBY}>Back to Call Break</Link>
          </Button>
        </Panel>
      ) : roundIsShown ? (
        <Panel title={getResultTitle(game)}>
          <RoundResult game={game} />
          <div className="mt-5">
            <FormError message={error ?? replay.error} />
            {status === "finished" ? (
              <Button
                className="w-full"
                disabled={replay.pending}
                onClick={() => void handleReplay()}
              >
                {replay.pending ? "Starting..." : "Play again"}
              </Button>
            ) : (
              mySeat !== null && (
                <Button
                  className="w-full"
                  disabled={pending}
                  onClick={() =>
                    void move({ type: "next-round", round: game.round })
                  }
                >
                  {pending ? "Dealing..." : "Next round"}
                </Button>
              )
            )}
          </div>
        </Panel>
      ) : (
        <>
          <GameTable
            game={game}
            trick={trick}
            tricksTaken={playback.tricksTaken}
            activeSeat={activeSeat}
            takingSeat={playback.takingSeat}
            collecting={playback.collecting}
          />

          <p
            role="status"
            className={cn(
              "flex min-h-10 items-center justify-center text-center text-sm",
              isMyTurn && playback.settled
                ? "font-semibold"
                : "text-muted-foreground",
            )}
          >
            {getMessage()}
          </p>
          <FormError message={error} />

          {status === "waiting" && (
            <WaitingRoom
              game={game}
              pending={pending}
              onStart={() => void move({ type: "start" })}
            />
          )}
          {mySeat === null && (
            <JoinPanel
              game={game}
              pending={pending}
              onJoin={() => void move({ type: "join" })}
            />
          )}
          {status === "calling" && isMyTurn && (
            <div className="mb-4 grid grid-cols-7 gap-1.5">
              {CALLS.map((tricks) => (
                <Button
                  key={tricks}
                  variant="outline"
                  disabled={pending}
                  onClick={() => void move({ type: "call", tricks })}
                  className="border-input bg-card px-0 text-base font-semibold"
                >
                  <span className="sr-only">Call </span>
                  {tricks}
                </Button>
              ))}
            </div>
          )}

          {/* Cards overlap like a held hand: 7 in a row, or all 13 on a wide
              screen. Each takes up one step, and the last shows in full. */}
          <div className="@container [--card:22cqw] [--step:12.95cqw] sm:[--card:13cqw] sm:[--step:7.2cqw]">
            <ul
              aria-label="Your cards"
              className="flex flex-wrap justify-center pr-[calc(var(--card)-var(--step))] pb-[calc(var(--card)*0.5)]"
            >
              {sortHand(game.hand)
                .filter((card) => card !== myCard)
                .map((card) => {
                  const legal = game.legalCards.includes(card);

                  return (
                    <li
                      key={card}
                      className="relative h-[calc(var(--card)*0.95)] w-(--step)"
                    >
                      <button
                        type="button"
                        disabled={!canPlay || !legal}
                        onClick={() => void move({ type: "play", card })}
                        className={cn(
                          "block w-(--card) rounded-[5%/3.6%] transition outline-none focus-visible:ring-3 focus-visible:ring-ring motion-safe:enabled:hover:-translate-y-3",
                          canPlay &&
                            (legal ? "-translate-y-1.5" : "brightness-[0.78]"),
                        )}
                      >
                        <CardFace card={card} />
                      </button>
                    </li>
                  );
                })}
            </ul>
          </div>
        </>
      )}

      <Dialog
        open={dialog === "scores"}
        onOpenChange={() => setDialog(null)}
        title="Scores"
        description={`The first to reach ${game.target} wins.`}
      >
        <ScoreHistory game={game} />
      </Dialog>
      <ConfirmDialog
        open={dialog === "end"}
        onOpenChange={() => setDialog(null)}
        title="End this game?"
        description="It ends for everyone and can't be picked up again."
        confirmLabel="End game"
        pending={pending}
        error={error}
        onConfirm={() => void move({ type: "end" }).then(() => setDialog(null))}
      />
    </div>
  );
}

function getResultTitle(game: Game): string {
  if (game.status !== "finished" || game.winner === null) {
    return `Round ${game.round} is over`;
  }

  return game.winner === game.mySeat
    ? "You won the game!"
    : `${game.seats[game.winner].name} won the game`;
}

function Panel({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border bg-card p-5 shadow-sm sm:p-6">
      <h2 className="mb-3 text-xl font-semibold">{title}</h2>
      {children}
    </section>
  );
}

function WaitingRoom({
  game,
  pending,
  onStart,
}: {
  game: Game;
  pending: boolean;
  onStart: () => void;
}) {
  if (game.mySeat === null) {
    return null;
  }

  const others = game.seats.filter(
    (seat, index) => !seat.isComputer && index !== game.mySeat,
  );

  return (
    <div className="text-center">
      <p className="mb-4 text-sm text-muted-foreground">
        {others.length > 0
          ? `${others.map(({ name }) => name).join(" and ")} joined. The computer plays the free seats.`
          : "Waiting for someone to join. They'll find this game under Call Break in their account menu."}
      </p>
      <Button
        className="w-full sm:w-auto sm:px-10"
        variant={others.length > 0 ? "default" : "outline"}
        disabled={pending}
        onClick={onStart}
      >
        {pending
          ? "Starting..."
          : others.length > 0
            ? "Start game"
            : "Start with computer players"}
      </Button>
    </div>
  );
}

function JoinPanel({
  game,
  pending,
  onJoin,
}: {
  game: Game;
  pending: boolean;
  onJoin: () => void;
}) {
  const hasFreeSeat = game.seats.some((seat) => seat.isComputer);

  return hasFreeSeat ? (
    <div className="text-center">
      <Button
        className="w-full sm:w-auto sm:px-10"
        disabled={pending}
        onClick={onJoin}
      >
        {pending ? "Joining..." : "Join game"}
      </Button>
      {game.status !== "waiting" && (
        <p className="mt-3 text-sm text-muted-foreground">
          You&apos;ll take over a computer player&apos;s cards and score.
        </p>
      )}
    </div>
  ) : (
    <p className="text-center text-sm text-muted-foreground">
      All four seats are taken. You can watch.
    </p>
  );
}
