import { cn } from "@/lib/utils";

import { CARD_IMAGES } from "./cards";
import type { Card } from "./types";

const SUIT_NAMES: Record<string, string> = {
  S: "spades",
  H: "hearts",
  C: "clubs",
  D: "diamonds",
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
  return `${RANK_NAMES[card[0]] ?? card[0]} of ${SUIT_NAMES[card[1]]}`;
}

/** Groups the hand by suit, in alternating colours, highest first. */
export function sortHand(hand: Card[]): Card[] {
  const order = (card: Card) =>
    SUIT_ORDER.indexOf(card[1]) * 13 + RANK_ORDER.indexOf(card[0]);

  return [...hand].sort((a, b) => order(a) - order(b));
}

/** Fetches the whole deck early, so no card appears blank when it is played. */
export function preloadCards(): void {
  for (const { src } of Object.values(CARD_IMAGES)) {
    new Image().src = src;
  }
}

export function CardFace({
  card,
  className,
}: {
  card: Card;
  className?: string;
}) {
  return (
    // Small vector files gain nothing from the image optimiser.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={CARD_IMAGES[card].src}
      alt={cardName(card)}
      width={240}
      height={336}
      draggable={false}
      className={cn(
        "h-auto w-full rounded-[5%/3.6%] bg-white shadow-md ring-1 ring-black/25 select-none",
        className,
      )}
    />
  );
}
