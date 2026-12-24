"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { DayPicker } from "react-day-picker";

const navButton =
  "grid size-11 place-items-center rounded-lg outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 aria-disabled:opacity-30";

const dayLabel = new Intl.DateTimeFormat("en-AU", { dateStyle: "full" });

interface CalendarProps {
  selected: Date;
  onSelect: (date: Date) => void;
}

/** A month calendar for picking today or a later day. */
export function Calendar({ selected, onSelect }: CalendarProps) {
  return (
    <DayPicker
      mode="single"
      required
      selected={selected}
      onSelect={onSelect}
      defaultMonth={selected}
      startMonth={new Date()}
      disabled={{ before: new Date() }}
      weekStartsOn={1}
      showOutsideDays
      labels={{ labelDayButton: (date) => dayLabel.format(date) }}
      classNames={{
        months: "relative",
        month_caption: "flex h-11 items-center justify-center font-semibold",
        nav: "absolute inset-x-0 top-0 flex justify-between",
        button_previous: navButton,
        button_next: navButton,
        month_grid: "mt-1 w-full table-fixed border-collapse",
        weekday: "h-8 text-xs font-medium text-muted-foreground",
        day: "p-0 text-center",
        day_button:
          "mx-auto grid size-10 cursor-pointer place-items-center rounded-full outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-default disabled:hover:bg-transparent",
        today: "font-bold text-brand-strong",
        selected:
          "[&>button]:bg-primary [&>button]:font-semibold [&>button]:text-primary-foreground [&>button]:hover:bg-primary",
        outside: "text-muted-foreground",
        disabled: "text-muted-foreground opacity-40",
      }}
      components={{
        Chevron: ({ orientation }) =>
          orientation === "left" ? (
            <ChevronLeft className="size-5" />
          ) : (
            <ChevronRight className="size-5" />
          ),
      }}
    />
  );
}
