"use client";

import { Bell } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { setCartReminderAction } from "@/app/households/cart-actions";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Dialog, FormError } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  enablePushNotifications,
  getPushNotificationsStatus,
  type PushNotificationsStatus,
} from "@/lib/push-notifications";
import { toDisplayError } from "@/lib/utils";

interface CartReminderDialogProps {
  cart: { id: string; name: string; reminderAt?: string | null };
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CartReminderDialog({
  cart,
  open,
  onOpenChange,
}: CartReminderDialogProps) {
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title="Set a reminder"
      description={`Everyone in the household is reminded about ${cart.name}.`}
    >
      <ReminderForm cart={cart} onDone={() => onOpenChange(false)} />
    </Dialog>
  );
}

function getStartingDate(reminderAt?: string | null): Date {
  const saved = reminderAt ? new Date(reminderAt) : null;

  if (saved && saved.getTime() > Date.now()) {
    return saved;
  }

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(9, 0, 0, 0);

  return tomorrow;
}

function toTimeValue(date: Date): string {
  return [date.getHours(), date.getMinutes()]
    .map((part) => String(part).padStart(2, "0"))
    .join(":");
}

function ReminderForm({
  cart,
  onDone,
}: {
  cart: CartReminderDialogProps["cart"];
  onDone: () => void;
}) {
  const router = useRouter();
  const [start] = useState(() => getStartingDate(cart.reminderAt));
  const [day, setDay] = useState(start);
  const [time, setTime] = useState(() => toTimeValue(start));
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save(reminderAt: string | null) {
    setError(null);
    setPending(true);

    const result = await setCartReminderAction({
      cartId: cart.id,
      reminderAt,
    }).catch(() => ({ error: "Something went wrong. Please try again." }));

    setPending(false);

    if (result.error) {
      setError(toDisplayError(result.error));
      return;
    }

    router.refresh();
    onDone();
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const [hours, minutes] = time.split(":").map(Number);
    const reminder = new Date(day);
    reminder.setHours(hours, minutes, 0, 0);

    if (!(reminder.getTime() > Date.now())) {
      setError("Pick a time in the future.");
      return;
    }

    void save(reminder.toISOString());
  }

  return (
    <form onSubmit={handleSubmit}>
      <div data-autofocus tabIndex={-1} className="outline-none">
        <Calendar selected={day} onSelect={setDay} />
      </div>
      <div className="mt-3 flex items-center justify-between gap-4 border-t pt-4">
        <Label htmlFor="reminder-time">Time</Label>
        <Input
          id="reminder-time"
          type="time"
          value={time}
          onChange={(event) => setTime(event.target.value)}
          required
          className="w-36"
        />
      </div>

      <NotificationHint />

      <div className="mt-4">
        <FormError message={error} />
        <Button type="submit" disabled={pending} className="w-full">
          {pending ? "Saving..." : "Save reminder"}
        </Button>
        {cart.reminderAt && (
          <Button
            variant="ghost"
            type="button"
            disabled={pending}
            onClick={() => void save(null)}
            className="mt-2 w-full text-destructive"
          >
            Remove reminder
          </Button>
        )}
      </div>
    </form>
  );
}

/** A reminder only reaches devices with notifications on, so offer it here. */
function NotificationHint() {
  const [status, setStatus] = useState<PushNotificationsStatus | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    getPushNotificationsStatus()
      .then((state) => !cancelled && setStatus(state.status))
      .catch(() => !cancelled && setStatus("unsupported"));

    return () => {
      cancelled = true;
    };
  }, []);

  async function handleEnable() {
    setError(null);
    setPending(true);

    try {
      await enablePushNotifications();
      setStatus("enabled");
    } catch (reason: unknown) {
      setError(
        reason instanceof Error
          ? toDisplayError(reason.message)
          : "Unable to turn on notifications.",
      );
    } finally {
      setPending(false);
    }
  }

  if (status === null || status === "enabled") {
    return null;
  }

  return (
    <div className="mt-4 rounded-lg bg-warning-soft p-3 text-sm text-warning">
      <p className="flex gap-2">
        <Bell className="mt-0.5 size-4 shrink-0" />
        <span>
          {status === "disabled" &&
            "Notifications are off on this device, so it won't show reminders."}
          {status === "permission-denied" &&
            "Notifications are blocked on this device. Allow them for HomeCart in your browser settings to see reminders here."}
          {status === "unsupported" &&
            "This browser can't show reminders. On iPhone, add HomeCart to your home screen and open it from there."}
        </span>
      </p>
      {status === "disabled" && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={pending}
          onClick={() => void handleEnable()}
          className="mt-3 text-foreground"
        >
          {pending ? "Turning on..." : "Turn on notifications"}
        </Button>
      )}
      {error && (
        <p role="alert" className="mt-2 text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
