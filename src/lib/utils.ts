import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** Turns API and network error messages into something people can act on. */
export function toDisplayError(message: string): string {
  if (message === "fetch failed") {
    return "HomeCart can't reach its server right now. Please try again in a minute.";
  }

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
