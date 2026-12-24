import { CartItemsPanel } from "@/components/cart-items-panel";
import { getCartItems } from "@/lib/cart-items-api";
import { getCartById } from "@/lib/carts-api";
import { getHouseholdById } from "@/lib/households-api";

interface CartItemsPageProps {
  params: Promise<{
    householdId: string;
    cartId: string;
  }>;
}

export default async function CartItemsPage({ params }: CartItemsPageProps) {
  const { householdId, cartId } = await params;

  const [cart, items, household] = await Promise.allSettled([
    getCartById(cartId),
    getCartItems(cartId),
    getHouseholdById(householdId),
  ]);
  const failed = [cart, items].find((result) => result.status === "rejected");

  // The cart is still usable without the household details.
  const householdDetails =
    household.status === "fulfilled" ? household.value : null;

  return (
    <CartItemsPanel
      cartId={cartId}
      householdId={householdId}
      householdName={householdDetails?.name || "Carts"}
      currency={householdDetails?.settings?.currency || "AUD"}
      cartName={(cart.status === "fulfilled" && cart.value.name) || "Cart"}
      reminderAt={cart.status === "fulfilled" ? cart.value.reminderAt : null}
      initialItems={items.status === "fulfilled" ? items.value : []}
      initialError={
        failed
          ? failed.reason instanceof Error
            ? failed.reason.message
            : "Unable to load cart items."
          : null
      }
    />
  );
}
