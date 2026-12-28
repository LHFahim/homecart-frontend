import { callBreakRequest } from "@/features/call-break/server";

const ALLOWED_PATH =
  /^(lobby|games|games\/[a-f\d]{24}(\/(join|start|call|play|next-round|end))?)$/;

// Passes the game screen's requests on, so the sign-in token stays on the
// server.
async function forward(
  request: Request,
  { params }: { params: Promise<{ path: string[] }> },
) {
  const path = (await params).path.join("/");

  if (!ALLOWED_PATH.test(path)) {
    return Response.json({ message: "Not found" }, { status: 404 });
  }

  try {
    const response = await callBreakRequest(
      path,
      request.method === "POST"
        ? { method: "POST", body: (await request.text()) || "{}" }
        : undefined,
    );

    return Response.json(await response.json(), { status: response.status });
  } catch {
    return Response.json(
      { message: "Can't reach the game right now. Please try again." },
      { status: 502 },
    );
  }
}

export { forward as GET, forward as POST };
