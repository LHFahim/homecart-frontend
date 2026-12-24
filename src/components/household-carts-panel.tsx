"use client";

import {
  Bell,
  ChevronRight,
  Pencil,
  Plus,
  ShoppingCart,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import {
  createCartAction,
  deleteCartAction,
  updateCartAction,
} from "@/app/households/cart-actions";
import { CartReminderDialog } from "@/components/cart-reminder-dialog";
import { useReminderTime } from "@/components/reminder-time";
import { Button } from "@/components/ui/button";
import { ConfirmDialog, Dialog, FormError } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MenuItem, RowMenu } from "@/components/ui/menu";
import type { Cart } from "@/lib/carts-api";
import { toDisplayError } from "@/lib/utils";

function describeProgress(bought: number, total: number): string {
  if (total === 0) {
    return "Empty";
  }

  return bought === total ? "Everything bought" : `${total - bought} to buy`;
}

function ReminderLine({ reminderAt }: { reminderAt?: string | null }) {
  const time = useReminderTime(reminderAt);

  return time ? (
    <p className="mt-0.5 flex items-center gap-1.5 text-sm text-brand-strong">
      <Bell className="size-3.5 shrink-0" />
      <span>
        <span className="sr-only">Reminder </span>
        <span className="inline-block first-letter:uppercase">{time}</span>
      </span>
    </p>
  ) : null;
}

interface HouseholdCartsPanelProps {
  householdId: string;
  carts: Cart[];
  error: string | null;
}

type OpenDialog =
  | { type: "create" }
  | { type: "rename"; cart: Cart }
  | { type: "delete"; cart: Cart }
  | { type: "reminder"; cart: Cart }
  | null;

export function HouseholdCartsPanel({
  householdId,
  carts,
  error,
}: HouseholdCartsPanelProps) {
  const router = useRouter();
  const [dialog, setDialog] = useState<OpenDialog>(null);
  const [pending, setPending] = useState(false);
  const [dialogError, setDialogError] = useState<string | null>(null);

  function openDialog(next: OpenDialog) {
    setDialogError(null);
    setDialog(next);
  }

  async function run(action: () => Promise<{ error?: string }>) {
    setDialogError(null);
    setPending(true);

    const result = await action().catch(() => ({
      error: "Something went wrong. Please try again.",
    }));

    setPending(false);

    if (result.error) {
      setDialogError(toDisplayError(result.error));
      return;
    }

    setDialog(null);
    router.refresh();
  }

  function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = String(new FormData(event.currentTarget).get("name")).trim();

    if (name.length < 2) {
      setDialogError("Use at least 2 characters.");
      return;
    }

    void run(() =>
      dialog?.type === "rename"
        ? updateCartAction({ cartId: dialog.cart.id, name })
        : createCartAction({ name, householdId }),
    );
  }

  const newCartButton = (
    <Button onClick={() => openDialog({ type: "create" })}>
      <Plus />
      New cart
    </Button>
  );

  return (
    <section aria-labelledby="carts-title">
      <div className="flex min-h-11 items-center justify-between gap-4">
        <h2 id="carts-title" className="text-lg font-semibold">
          Carts
        </h2>
        {carts.length > 0 && newCartButton}
      </div>

      <div className="mt-3 rounded-2xl border bg-card shadow-sm">
        {error ? (
          <div className="p-5 pb-1">
            <FormError message={toDisplayError(error)} />
          </div>
        ) : carts.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-12 text-center">
            <span className="grid size-12 place-items-center rounded-full bg-brand-soft text-brand-strong">
              <ShoppingCart className="size-5" />
            </span>
            <p className="mt-4 font-semibold">No carts yet</p>
            <p className="mt-1 mb-5 max-w-xs text-sm text-muted-foreground">
              Make one for each shop or room, such as Groceries or Kitchen.
            </p>
            {newCartButton}
          </div>
        ) : (
          <ul className="divide-y">
            {carts.map((cart) => (
              <li
                key={cart.id}
                className="group relative flex items-center gap-3 py-2.5 pr-2 pl-4 first:rounded-t-2xl last:rounded-b-2xl hover:bg-muted/50"
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-brand-soft text-brand-strong">
                  <ShoppingCart className="size-4.5" />
                </span>
                <div className="min-w-0 flex-1">
                  <Link
                    href={`/households/${householdId}/carts/${cart.id}/items`}
                    className="block font-medium break-words outline-none after:absolute after:inset-0 after:rounded-2xl focus-visible:after:ring-3 focus-visible:after:ring-ring/50"
                  >
                    {cart.name}
                  </Link>
                  {cart.itemCount !== undefined && (
                    <p className="text-sm text-muted-foreground">
                      {describeProgress(cart.boughtCount ?? 0, cart.itemCount)}
                    </p>
                  )}
                  <ReminderLine reminderAt={cart.reminderAt} />
                </div>
                {!!cart.itemCount && (
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-12 shrink-0 overflow-hidden rounded-full bg-border max-[359px]:hidden sm:w-24"
                  >
                    <span
                      className="block h-full rounded-full bg-primary"
                      style={{
                        width: `${((cart.boughtCount ?? 0) / cart.itemCount) * 100}%`,
                      }}
                    />
                  </span>
                )}
                {cart.status && cart.status !== "ACTIVE" && (
                  <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground capitalize">
                    {cart.status.toLowerCase()}
                  </span>
                )}
                <ChevronRight className="size-4 text-muted-foreground" />
                <div className="relative">
                  <RowMenu label={`Options for ${cart.name}`}>
                    <MenuItem
                      onSelect={() => openDialog({ type: "reminder", cart })}
                    >
                      <Bell />
                      {cart.reminderAt ? "Change reminder" : "Set reminder"}
                    </MenuItem>
                    <MenuItem
                      onSelect={() => openDialog({ type: "rename", cart })}
                    >
                      <Pencil />
                      Rename
                    </MenuItem>
                    <MenuItem
                      className="text-destructive"
                      onSelect={() => openDialog({ type: "delete", cart })}
                    >
                      <Trash2 />
                      Delete
                    </MenuItem>
                  </RowMenu>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <Dialog
        open={dialog?.type === "create" || dialog?.type === "rename"}
        onOpenChange={() => openDialog(null)}
        title={dialog?.type === "rename" ? "Rename cart" : "New cart"}
      >
        <form onSubmit={handleSave}>
          <FormError message={dialogError} />
          <div className="space-y-2">
            <Label htmlFor="cart-name">Cart name</Label>
            <Input
              id="cart-name"
              name="name"
              defaultValue={dialog?.type === "rename" ? dialog.cart.name : ""}
              placeholder="Weekly groceries"
              required
            />
          </div>
          <Button type="submit" disabled={pending} className="mt-4 w-full">
            {pending
              ? "Saving..."
              : dialog?.type === "rename"
                ? "Save"
                : "Create cart"}
          </Button>
        </form>
      </Dialog>

      {dialog?.type === "reminder" && (
        <CartReminderDialog
          cart={dialog.cart}
          open
          onOpenChange={() => openDialog(null)}
        />
      )}

      <ConfirmDialog
        open={dialog?.type === "delete"}
        onOpenChange={() => openDialog(null)}
        title={`Delete ${dialog?.type === "delete" ? dialog.cart.name : "cart"}?`}
        description="The cart and its items will be removed for everyone. This can't be undone."
        confirmLabel="Delete cart"
        pending={pending}
        error={dialogError}
        onConfirm={() => {
          if (dialog?.type === "delete") {
            const cartId = dialog.cart.id;
            void run(() => deleteCartAction({ cartId }));
          }
        }}
      />
    </section>
  );
}
