import { cn } from "@/lib/utils";

import type { Card } from "./types";

const SUITS: Record<string, { symbol: string; name: string; red?: boolean }> = {
  S: { symbol: "♠", name: "spades" },
  H: { symbol: "♥", name: "hearts", red: true },
  C: { symbol: "♣", name: "clubs" },
  D: { symbol: "♦", name: "diamonds", red: true },
};
const RANK_NAMES: Record<string, string> = {
  A: "Ace",
  K: "King",
  Q: "Queen",
  J: "Jack",
  T: "10",
};

const RANK_ORDER = "AKQJT98765432";
const SUIT_ORDER = "SHCD";

export function cardName(card: Card): string {
  return `${RANK_NAMES[card[0]] ?? card[0]} of ${SUITS[card[1]].name}`;
}

/** Groups the hand by suit, in alternating colours, highest first. */
export function sortHand(hand: Card[]): Card[] {
  const order = (card: Card) =>
    SUIT_ORDER.indexOf(card[1]) * 13 + RANK_ORDER.indexOf(card[0]);

  return [...hand].sort((a, b) => order(a) - order(b));
}

export function CardFace({
  card,
  className,
}: {
  card: Card;
  className?: string;
}) {
  const suit = SUITS[card[1]];

  return (
    <span
      className={cn(
        "flex aspect-[5/7] flex-col items-center justify-center rounded-lg border border-input bg-card leading-none shadow-sm select-none",
        suit.red ? "text-[#c81e3a]" : "text-[#1f2430]",
        className,
      )}
    >
      <span aria-hidden="true" className="text-lg font-bold">
        {card[0] === "T" ? "10" : card[0]}
      </span>
      {/* The extra character stops phones swapping in an emoji. */}
      <span aria-hidden="true" className="mt-0.5 text-xl">
        {suit.symbol}
        {"\uFE0E"}
      </span>
      <span className="sr-only">{cardName(card)}</span>
    </span>
  );
}
