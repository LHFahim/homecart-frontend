import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** Drops the technical "(HTTP 404)" suffix from API messages. */
export function toDisplayError(message: string): string {
  return message.replace(/ \(HTTP \d+\)$/, "");
}

export function formatMoney(amount: number, currency = "AUD"): string {
  try {
    return new Intl.NumberFormat("en-AU", {
      style: "currency",
      currency,
    }).format(amount);
  } catch {
    return amount.toFixed(2);
  }
}
