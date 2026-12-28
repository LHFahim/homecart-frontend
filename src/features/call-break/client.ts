import type { Game, Lobby } from "./types";

async function request<T>(path: string, body?: object): Promise<T> {
  const response = await fetch(`/api/call-break/${path}`, {
    method: body ? "POST" : "GET",
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
  }).catch(() => {
    throw new Error("You seem to be offline. Please try again.");
  });
  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      typeof payload?.message === "string"
        ? payload.message
        : "Something went wrong. Please try again.",
    );
  }

  return payload as T;
}

export const getLobby = () => request<Lobby>("lobby");

export const createGame = (groupId: string, target: number) =>
  request<Game>("games", { groupId, target });

export const getGame = (id: string) => request<Game>(`games/${id}`);

export type Move =
  | { type: "join" | "start" | "end" }
  | { type: "call"; tricks: number }
  | { type: "play"; card: string }
  | { type: "next-round"; round: number };

export const sendMove = (id: string, { type, ...body }: Move) =>
  request<Game>(`games/${id}/${type}`, body);
