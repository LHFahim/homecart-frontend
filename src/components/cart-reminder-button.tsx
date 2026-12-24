"use client";

import { Bell, BellRing } from "lucide-react";
import { useState } from "react";

import { CartReminderDialog } from "@/components/cart-reminder-dialog";
import { useReminderTime } from "@/components/reminder-time";
import { Button } from "@/components/ui/button";

interface CartReminderButtonProps {
  cart: { id: string; name: string; reminderAt?: string | null };
}

export function CartReminderButton({ cart }: CartReminderButtonProps) {
  const [open, setOpen] = useState(false);
  const reminderTime = useReminderTime(cart.reminderAt);

  return (
    <>
      <Button
        variant={reminderTime ? "secondary" : "outline"}
        size="sm"
        onClick={() => setOpen(true)}
        className={reminderTime ? "bg-brand-soft text-brand-strong" : ""}
      >
        {reminderTime ? <BellRing /> : <Bell />}
        {reminderTime ? `Reminder ${reminderTime}` : "Set reminder"}
      </Button>
      <CartReminderDialog cart={cart} open={open} onOpenChange={setOpen} />
    </>
  );
}
