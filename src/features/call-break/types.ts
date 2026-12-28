/** A rank then a suit, such as "AS" or "TH" (T is ten). */
export type Card = string;

export type GameStatus =
  | "waiting"
  | "calling"
  | "playing"
  | "round-over"
  | "finished"
  | "ended";

export interface Play {
  seat: number;
  card: Card;
}

export interface Round {
  calls: number[];
  won: number[];
  points: number[];
}

/** The game as this player may see it. Seats are numbered in playing order. */
export interface Game {
  id: string;
  groupId: string;
  version: number;
  status: GameStatus;
  target: number;
  seats: { name: string; isComputer: boolean; cardsLeft: number }[];
  mySeat: number | null;
  round: number;
  starter: number;
  turn: number;
  hand: Card[];
  legalCards: Card[];
  calls: (number | null)[];
  plays: Play[];
  trickWinners: number[];
  scores: number[];
  rounds: Round[];
  winner: number | null;
}

export interface Lobby {
  groups: { id: string; name: string; game: Game | null }[];
}
