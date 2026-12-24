"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

function format(value: string): string {
  const date = new Date(value);

  if (!(date.getTime() > Date.now())) {
    return "";
  }

  const time = new Intl.DateTimeFormat(undefined, {
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
  const days = Math.round(
    (new Date(date).setHours(0, 0, 0, 0) - new Date().setHours(0, 0, 0, 0)) /
      86_400_000,
  );

  if (days === 0) {
    return `today, ${time}`;
  }

  if (days === 1) {
    return `tomorrow, ${time}`;
  }

  const day = new Intl.DateTimeFormat(undefined, {
    weekday: "short",
    day: "numeric",
    month: "short",
    year:
      date.getFullYear() === new Date().getFullYear() ? undefined : "numeric",
  }).format(date);

  return `${day}, ${time}`;
}

/**
 * The reminder in the viewer's own time zone, or "" once it has passed. It is
 * empty while the server renders, because only the device knows its time zone.
 */
export function useReminderTime(value?: string | null): string {
  return useSyncExternalStore(
    subscribe,
    () => (value ? format(value) : ""),
    () => "",
  );
}
