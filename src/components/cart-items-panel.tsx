"use client";

import {
  ArrowLeft,
  Check,
  ChevronDown,
  Pencil,
  Plus,
  SlidersHorizontal,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import {
  createCartItemAction,
  deleteCartItemAction,
  getCartItemsAction,
  setCartItemPurchasedAction,
  updateCartItemAction,
} from "@/app/households/cart-actions";
import {
  CartItemForm,
  type CartItemFormValues,
} from "@/components/cart-item-form";
import { CartReminderButton } from "@/components/cart-reminder-button";
import { Button } from "@/components/ui/button";
import { ConfirmDialog, Dialog, FormError } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { MenuItem, RowMenu } from "@/components/ui/menu";
import type { CartItem } from "@/lib/cart-items-api";
import { groupBySection } from "@/lib/shop-sections";
import { formatMoney, toDisplayError } from "@/lib/utils";

const REFRESH_INTERVAL_MS = 5000;

interface CartItemsPanelProps {
  cartId: string;
  householdId: string;
  householdName: string;
  currency: string;
  cartName: string;
  reminderAt?: string | null;
  initialItems: CartItem[];
  initialError: string | null;
}

type OpenDialog =
  | { type: "create"; name: string }
  | { type: "edit"; item: CartItem }
  | { type: "delete"; item: CartItem }
  | null;

const priorityOrder = { HIGH: 0, NORMAL: 1, LOW: 2 };

/** Prices are per unit. What was paid replaces the estimate once known. */
function getCost(item: CartItem): number {
  const price = item.isPurchased
    ? (item.actualPrice ?? item.estimatedPrice)
    : item.estimatedPrice;

  return (price ?? 0) * item.quantity;
}

const sumCost = (items: CartItem[]) =>
  items.reduce((total, item) => total + getCost(item), 0);

export function CartItemsPanel({
  cartId,
  householdId,
  householdName,
  currency,
  cartName,
  reminderAt,
  initialItems,
  initialError,
}: CartItemsPanelProps) {
  const [cartItems, setCartItems] = useState<CartItem[]>(initialItems);
  const [cartItemsError, setCartItemsError] = useState<string | null>(
    initialError,
  );
  const [itemError, setItemError] = useState<string | null>(null);
  const [quickName, setQuickName] = useState("");
  const [pending, setPending] = useState(false);
  const [dialog, setDialog] = useState<OpenDialog>(null);
  const [dialogError, setDialogError] = useState<string | null>(null);
  const [showBought, setShowBought] = useState(true);

  // Goes up on every local change, so a refresh that started before the change
  // cannot overwrite it with older data.
  const changeVersion = useRef(0);
  const [purchasePendingIds, setPurchasePendingIds] = useState<string[]>([]);

  // Show changes made by other household members without a manual reload.
  useEffect(() => {
    let cancelled = false;
    let inFlight = false;

    async function refresh() {
      if (inFlight || document.visibilityState !== "visible") {
        return;
      }

      inFlight = true;
      const version = changeVersion.current;

      try {
        const response = await fetch(`/api/carts/${cartId}/items`, {
          cache: "no-store",
        });

        if (response.ok) {
          const payload = (await response.json()) as { items: CartItem[] };

          if (!cancelled && version === changeVersion.current) {
            setCartItems(payload.items);
            setCartItemsError(null);
          }
        }
      } catch {
        // Offline or the server is waking up: keep showing the current list.
      } finally {
        inFlight = false;
      }
    }

    const timer = window.setInterval(refresh, REFRESH_INTERVAL_MS);
    document.addEventListener("visibilitychange", refresh);

    return () => {
      cancelled = true;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [cartId]);

  async function handleTogglePurchased(item: CartItem) {
    const isPurchased = !item.isPurchased;
    const apply = (value: boolean) =>
      setCartItems((items) =>
        items.map((current) =>
          current.id === item.id ? { ...current, isPurchased: value } : current,
        ),
      );

    changeVersion.current += 1;
    setItemError(null);
    setPurchasePendingIds((ids) => [...ids, item.id]);
    apply(isPurchased);

    const result = await setCartItemPurchasedAction({
      cartId,
      itemId: item.id,
      isPurchased,
    }).catch(() => ({ error: "Unable to update item. Please try again." }));

    changeVersion.current += 1;

    if (result.error) {
      apply(!isPurchased);
      setItemError(toDisplayError(result.error));
    }

    setPurchasePendingIds((ids) => ids.filter((id) => id !== item.id));
  }

  async function loadCartItems() {
    changeVersion.current += 1;
    const result = await getCartItemsAction(cartId);

    if (result.items) {
      setCartItems(result.items);
      setCartItemsError(null);
    } else if (result.error) {
      setItemError(toDisplayError(result.error));
    }
  }

  function openDialog(next: OpenDialog) {
    setDialogError(null);
    setDialog(next);
  }

  /** Runs a change, reloads the list, and returns an error to show, if any. */
  async function save(
    action: () => Promise<{ error?: string }>,
  ): Promise<string | null> {
    changeVersion.current += 1;
    setPending(true);

    try {
      const result = await action();

      if (result.error) {
        return toDisplayError(result.error);
      }

      await loadCartItems();
      return null;
    } catch {
      return "Something went wrong. Please try again.";
    } finally {
      setPending(false);
    }
  }

  async function handleQuickAdd(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = quickName.trim();

    if (!name || pending) {
      return;
    }

    setItemError(null);
    const error = await save(() =>
      createCartItemAction({ cartId, name, quantity: 1, priority: "NORMAL" }),
    );

    if (error) {
      setItemError(error);
    } else {
      // Keep anything typed while the item was being saved.
      setQuickName((current) => (current.trim() === name ? "" : current));
    }
  }

  async function handleSubmitItem(values: CartItemFormValues) {
    const editingId = dialog?.type === "edit" ? dialog.item.id : null;

    setDialogError(null);
    const error = await save(() =>
      editingId
        ? updateCartItemAction({ cartId, itemId: editingId, ...values })
        : createCartItemAction({
            cartId,
            ...values,
            estimatedPrice: values.estimatedPrice ?? undefined,
          }),
    );

    if (error) {
      setDialogError(error);
      return;
    }

    if (!editingId) {
      setQuickName("");
    }

    setDialog(null);
  }

  async function handleDeleteItem(itemId: string) {
    setDialogError(null);
    const error = await save(() => deleteCartItemAction({ cartId, itemId }));

    if (error) {
      setDialogError(error);
    } else {
      setDialog(null);
    }
  }

  const toBuy = cartItems
    .filter((item) => !item.isPurchased)
    .sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);
  const sections = groupBySection(toBuy);
  const bought = cartItems.filter((item) => item.isPurchased);
  const toBuyCost = sumCost(toBuy);
  const boughtCost = sumCost(bought);

  function renderItem(item: CartItem) {
    const cost = getCost(item);
    const details = [
      item.quantity !== 1 || item.unit
        ? `${item.quantity}${item.unit ? ` ${item.unit}` : ""}${
            item.unit ? "" : " needed"
          }`
        : null,
      item.priority === "LOW" ? "Low priority" : null,
      item.note,
    ].filter(Boolean);

    return (
      <li key={item.id} className="flex items-start gap-1 py-1.5 pr-2 pl-1.5">
        <button
          type="button"
          role="checkbox"
          aria-checked={item.isPurchased}
          aria-label={`Bought: ${item.name}`}
          onClick={() => void handleTogglePurchased(item)}
          disabled={purchasePendingIds.includes(item.id)}
          className="grid size-11 shrink-0 place-items-center rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <span
            className={`grid size-6 place-items-center rounded-md border-2 transition-colors ${
              item.isPurchased
                ? "border-primary bg-primary text-primary-foreground"
                : "border-input bg-card"
            }`}
          >
            {item.isPurchased && <Check className="size-4" strokeWidth={3} />}
          </span>
        </button>
        <div className="min-w-0 flex-1 py-2.5">
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span
              className={`min-w-0 font-medium break-words ${
                item.isPurchased ? "text-muted-foreground line-through" : ""
              }`}
            >
              {item.name}
            </span>
            {item.priority === "HIGH" && !item.isPurchased && (
              <span className="rounded-full bg-warning-soft px-2 py-0.5 text-xs font-medium text-warning">
                High priority
              </span>
            )}
          </p>
          {details.length > 0 && (
            <p className="mt-0.5 text-sm break-words text-muted-foreground">
              {details.join(" · ")}
            </p>
          )}
        </div>
        {cost > 0 && (
          <span
            className={`py-2.5 tabular-nums ${
              item.isPurchased ? "text-muted-foreground" : ""
            }`}
          >
            {formatMoney(cost, currency)}
          </span>
        )}
        <RowMenu label={`Options for ${item.name}`}>
          <MenuItem onSelect={() => openDialog({ type: "edit", item })}>
            <Pencil />
            Edit
          </MenuItem>
          <MenuItem
            className="text-destructive"
            onSelect={() => openDialog({ type: "delete", item })}
          >
            <Trash2 />
            Delete
          </MenuItem>
        </RowMenu>
      </li>
    );
  }

  return (
    <div className="mx-auto max-w-2xl">
      <Link
        href={`/households?household=${householdId}`}
        className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        {householdName}
      </Link>
      <h1 className="text-2xl font-semibold tracking-tight break-words sm:text-3xl">
        {cartName}
      </h1>

      {cartItemsError ? (
        <div className="mt-6">
          <FormError message={toDisplayError(cartItemsError)} />
        </div>
      ) : (
        <>
          <div className="mt-3">
            <CartReminderButton
              cart={{ id: cartId, name: cartName, reminderAt }}
            />
          </div>

          {cartItems.length > 0 && (
            <div className="mt-4">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-sm text-muted-foreground">
                <p>
                  {bought.length} of {cartItems.length} bought
                </p>
                {toBuyCost > 0 && (
                  <p>
                    About{" "}
                    <strong className="text-base font-semibold text-foreground tabular-nums">
                      {formatMoney(toBuyCost, currency)}
                    </strong>{" "}
                    left to spend
                  </p>
                )}
              </div>
              <div
                aria-hidden="true"
                className="mt-2 h-1.5 overflow-hidden rounded-full bg-border"
              >
                <div
                  className="h-full rounded-full bg-primary transition-[width]"
                  style={{
                    width: `${(bought.length / cartItems.length) * 100}%`,
                  }}
                />
              </div>
            </div>
          )}

          <form onSubmit={handleQuickAdd} className="mt-6 flex gap-2">
            <Input
              id="quick-add"
              aria-label="Add an item"
              value={quickName}
              onChange={(event) => setQuickName(event.target.value)}
              placeholder="Add an item"
              autoComplete="off"
              enterKeyHint="done"
            />
            <Button
              type="button"
              variant="outline"
              aria-label="Details"
              className="max-sm:w-11 max-sm:px-0"
              onClick={() =>
                openDialog({ type: "create", name: quickName.trim() })
              }
            >
              <SlidersHorizontal />
              <span className="max-sm:hidden">Details</span>
            </Button>
            <Button type="submit" disabled={pending || !quickName.trim()}>
              <Plus />
              Add
            </Button>
          </form>

          <div className="mt-4 empty:hidden">
            <FormError message={itemError} />
          </div>

          <section
            aria-label="To buy"
            className="mt-4 divide-y rounded-2xl border bg-card shadow-sm"
          >
            {toBuy.length > 0 ? (
              sections.map(({ section, items }) => (
                <div key={section}>
                  {sections.length > 1 && (
                    <h2 className="px-4 pt-4 pb-1 text-sm font-semibold text-brand-strong">
                      {section}
                    </h2>
                  )}
                  <ul className="divide-y">{items.map(renderItem)}</ul>
                </div>
              ))
            ) : (
              <div className="px-6 py-10 text-center">
                <p className="font-semibold">
                  {bought.length > 0
                    ? "Everything is bought"
                    : "This cart is empty"}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {bought.length > 0
                    ? "Add more whenever you need to."
                    : "Add the first thing you need above."}
                </p>
              </div>
            )}
          </section>

          {bought.length > 0 && (
            <section className="mt-6">
              <h2>
                <button
                  type="button"
                  aria-expanded={showBought}
                  onClick={() => setShowBought((value) => !value)}
                  className="flex min-h-11 w-full items-center gap-2 rounded-lg text-left font-semibold outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <ChevronDown
                    className={`size-4 text-muted-foreground transition-transform ${
                      showBought ? "" : "-rotate-90"
                    }`}
                  />
                  Bought
                  <span className="font-normal text-muted-foreground">
                    {bought.length}
                  </span>
                  {boughtCost > 0 && (
                    <span className="ml-auto text-sm font-normal text-muted-foreground tabular-nums">
                      {formatMoney(boughtCost, currency)}
                    </span>
                  )}
                </button>
              </h2>
              {showBought && (
                <ul className="mt-2 divide-y rounded-2xl border bg-card">
                  {bought.map(renderItem)}
                </ul>
              )}
            </section>
          )}
        </>
      )}

      <Dialog
        open={dialog?.type === "create" || dialog?.type === "edit"}
        onOpenChange={() => openDialog(null)}
        title={dialog?.type === "edit" ? "Edit item" : "Add item"}
      >
        <CartItemForm
          item={dialog?.type === "edit" ? dialog.item : undefined}
          defaultName={dialog?.type === "create" ? dialog.name : ""}
          pending={pending}
          error={dialogError}
          onSubmit={(values) => void handleSubmitItem(values)}
        />
      </Dialog>

      <ConfirmDialog
        open={dialog?.type === "delete"}
        onOpenChange={() => openDialog(null)}
        title={`Delete ${dialog?.type === "delete" ? dialog.item.name : "item"}?`}
        description="It will be removed for everyone. This can't be undone."
        confirmLabel="Delete item"
        pending={pending}
        error={dialogError}
        onConfirm={() => {
          if (dialog?.type === "delete") {
            void handleDeleteItem(dialog.item.id);
          }
        }}
      />
    </div>
  );
}
