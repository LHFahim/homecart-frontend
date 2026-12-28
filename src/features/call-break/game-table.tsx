import { cn } from "@/lib/utils";

import { CardFace } from "./playing-card";
import { seatName } from "./score-table";
import type { Game, Play } from "./types";
import { COLLECT_MS } from "./use-playback";

/** Play goes anticlockwise, so the next player sits on the right. */
const SEAT_POSITIONS = [
  "bottom-2.5 left-1/2 -translate-x-1/2",
  "right-2.5 top-1/2 -translate-y-1/2",
  "top-2.5 left-1/2 -translate-x-1/2",
  "left-2.5 top-1/2 -translate-y-1/2",
];
const CARD_POSITIONS = [
  "translate-y-[60%] [@media(max-height:700px)]:translate-y-[45%] z-10",
  "translate-x-[60%] min-[400px]:translate-x-[85%]",
  "-translate-y-[60%] [@media(max-height:700px)]:-translate-y-[45%]",
  "-translate-x-[60%] min-[400px]:-translate-x-[85%]",
];
const CARD_ENTRANCES = [
  "slide-in-from-bottom-10",
  "slide-in-from-right-10",
  "slide-in-from-top-10",
  "slide-in-from-left-10",
];

/** Where a won trick slides to, as a share of the table's size. */
const COLLECT_TARGETS = ["0 40cqh", "40cqw 0", "0 -40cqh", "-40cqw 0"];

interface GameTableProps {
  game: Game;
  trick: Play[];
  tricksTaken: number;
  activeSeat: number | null;
  takingSeat: number | null;
  collecting: boolean;
}

export function GameTable({
  game,
  trick,
  tricksTaken,
  activeSeat,
  takingSeat,
  collecting,
}: GameTableProps) {
  const base = game.mySeat ?? 0;
  const positionOf = (seat: number) => (seat - base + 4) % 4;
  const winners = game.trickWinners.slice(0, tricksTaken);

  return (
    <div
      className={cn(
        "relative [container-type:size] rounded-3xl border border-primary/50 bg-brand-soft",
        // No cards are on the table yet, so leave room for the call buttons.
        game.status === "calling"
          ? "h-52"
          : "h-80 sm:h-96 [@media(max-height:700px)]:h-68",
      )}
    >
      {game.seats.map((seat, index) => {
        const call = game.calls[index];
        const won = winners.filter((winner) => winner === index).length;
        const name = seatName(game, index);

        return (
          <div
            key={index}
            className={cn(
              "absolute w-23 rounded-xl border-2 bg-card px-1.5 py-1.5 text-center shadow-sm transition-colors max-[359px]:w-20 sm:w-32",
              SEAT_POSITIONS[positionOf(index)],
              activeSeat === index ? "border-brand-strong" : "border-card",
            )}
          >
            <p className="truncate text-sm font-semibold" title={seat.name}>
              {name}
            </p>
            <p className="text-sm text-muted-foreground tabular-nums">
              {game.round === 0 ? (
                seat.isComputer ? (
                  "Free seat"
                ) : (
                  "Ready"
                )
              ) : call === null ? (
                <>
                  <span aria-hidden="true">–</span>
                  <span className="sr-only">No call yet</span>
                </>
              ) : (
                <>
                  <span className="sr-only">Tricks won and called: </span>
                  {/* The new key replays the pop each time a trick is won. */}
                  <span
                    key={won}
                    className={cn(
                      "inline-block font-semibold",
                      won > 0 &&
                        "duration-300 motion-safe:animate-in motion-safe:zoom-in-200",
                      won >= call ? "text-success" : "text-foreground",
                    )}
                  >
                    {won}
                  </span>
                  /{call}
                </>
              )}
            </p>
          </div>
        );
      })}

      <div className="absolute inset-0 m-auto grid w-14 place-items-center max-[359px]:w-11 min-[400px]:w-16 sm:w-18">
        {trick.map(({ seat, card }) => (
          <div
            key={card}
            className={cn(
              "col-start-1 row-start-1 motion-reduce:transition-none!",
              CARD_POSITIONS[positionOf(seat)],
              collecting && "z-20 opacity-0",
            )}
            style={
              collecting && takingSeat !== null
                ? {
                    translate: COLLECT_TARGETS[positionOf(takingSeat)],
                    scale: 0.35,
                    // Stay solid on the way, then fade on arrival.
                    transition: `translate ${COLLECT_MS}ms ease-in, scale ${COLLECT_MS}ms ease-in, opacity 150ms ${COLLECT_MS - 150}ms`,
                  }
                : undefined
            }
          >
            <div
              className={cn(
                "motion-safe:animate-in motion-safe:duration-200 motion-safe:fade-in-0",
                CARD_ENTRANCES[positionOf(seat)],
              )}
            >
              <CardFace
                card={card}
                className={cn(
                  takingSeat === seat && "ring-3 ring-brand-strong",
                )}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
