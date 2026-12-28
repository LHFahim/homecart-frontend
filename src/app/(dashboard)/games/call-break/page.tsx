import type { Metadata } from "next";

import { LobbyScreen } from "@/features/call-break/lobby-screen";
import { callBreakRequest } from "@/features/call-break/server";
import type { Lobby } from "@/features/call-break/types";

export const metadata: Metadata = { title: "Call Break" };

export default async function CallBreakPage() {
  const response = await callBreakRequest("lobby");

  if (!response.ok) {
    throw new Error("Unable to load Call Break.");
  }

  return <LobbyScreen initialLobby={(await response.json()) as Lobby} />;
}
