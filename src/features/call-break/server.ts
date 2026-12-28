import { getSession } from "@/lib/session";

/** Calls the game's server API as the signed-in person. */
export async function callBreakRequest(
  path: string,
  init?: { method: string; body?: string },
): Promise<Response> {
  const baseUrl = process.env.AUTH_API_BASE_URL;
  const token = (await getSession())?.accessToken;

  if (!baseUrl || !token) {
    return Response.json({ message: "Please sign in again." }, { status: 401 });
  }

  return fetch(`${baseUrl.replace(/\/$/, "")}/call-break/${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    cache: "no-store",
  });
}
