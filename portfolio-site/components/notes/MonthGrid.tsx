"use client";

import { useState } from "react";

type MonthGridProps = {
  initialDate?: Date;
  renderDay: (date: Date, isToday: boolean) => React.ReactNode;
};

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export default function MonthGrid({ initialDate, renderDay }: MonthGridProps) {
  const [cursor, setCursor] = useState(() => {
    const d = initialDate ?? new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });

  const year = cursor.getFullYear();
  const month = cursor.getMonth();

  const firstDayOfWeek = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const today = new Date();
  const isSameDay = (a: Date, b: Date) =>
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();

  const cells: (Date | null)[] = [];
  for (let i = 0; i < firstDayOfWeek; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d));

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={() => setCursor(new Date(year, month - 1, 1))}
          className="font-mono text-xs px-2 py-1 border border-rule hover:border-pine hover:text-pine transition-colors"
          aria-label="Previous month"
        >
          ←
        </button>
        <span className="font-display italic">
          {MONTH_NAMES[month]} {year}
        </span>
        <button
          onClick={() => setCursor(new Date(year, month + 1, 1))}
          className="font-mono text-xs px-2 py-1 border border-rule hover:border-pine hover:text-pine transition-colors"
          aria-label="Next month"
        >
          →
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 font-mono text-[10px] uppercase text-ink-soft mb-1">
        {WEEKDAYS.map((w) => (
          <div key={w} className="text-center py-1">
            {w}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {cells.map((date, i) =>
          date ? (
            <div key={i}>{renderDay(date, isSameDay(date, today))}</div>
          ) : (
            <div key={i} />
          )
        )}
      </div>
    </div>
  );
}
