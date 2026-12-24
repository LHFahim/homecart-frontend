import { auth } from "@/auth";
import { getCartItems } from "@/lib/cart-items-api";

// Polled by the cart screen. A route handler is used rather than a server
// action because actions run one at a time and would hold up the user's edits.
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ cartId: string }> },
) {
  const session = await auth();

  if (!session?.user) {
    return Response.json({ error: "Please sign in again." }, { status: 401 });
  }

  const { cartId } = await params;

  if (!/^[a-f\d]{24}$/i.test(cartId)) {
    return Response.json({ error: "Invalid cart." }, { status: 400 });
  }

  try {
    return Response.json({ items: await getCartItems(cartId) });
  } catch {
    return Response.json({ error: "Unable to load items." }, { status: 502 });
  }
}
