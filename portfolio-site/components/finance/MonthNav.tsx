"use client";

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export function monthKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-01`;
}

export default function MonthNav({
  date,
  onChange,
}: {
  date: Date;
  onChange: (date: Date) => void;
}) {
  return (
    <div className="flex items-center gap-4">
      <button
        onClick={() => onChange(new Date(date.getFullYear(), date.getMonth() - 1, 1))}
        className="font-mono text-xs px-2 py-1 border border-rule hover:border-pine hover:text-pine transition-colors"
        aria-label="Previous month"
      >
        ←
      </button>
      <span className="font-display italic text-lg">
        {MONTH_NAMES[date.getMonth()]} {date.getFullYear()}
      </span>
      <button
        onClick={() => onChange(new Date(date.getFullYear(), date.getMonth() + 1, 1))}
        className="font-mono text-xs px-2 py-1 border border-rule hover:border-pine hover:text-pine transition-colors"
        aria-label="Next month"
      >
        →
      </button>
    </div>
  );
}
