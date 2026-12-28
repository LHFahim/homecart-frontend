import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { GameScreen } from "@/features/call-break/game-screen";
import { callBreakRequest } from "@/features/call-break/server";
import type { Game } from "@/features/call-break/types";

export const metadata: Metadata = { title: "Call Break" };

export default async function CallBreakGamePage({
  params,
}: {
  params: Promise<{ gameId: string }>;
}) {
  const { gameId } = await params;
  const response = await callBreakRequest(
    `games/${encodeURIComponent(gameId)}`,
  );

  // Such as an old notification for a household the person has left.
  if (response.status === 404) {
    redirect("/games/call-break");
  }

  if (!response.ok) {
    throw new Error("Unable to load the game.");
  }

  const game = (await response.json()) as Game;

  return <GameScreen key={game.id} initialGame={game} />;
}
