import { useEffect, useState } from "react";
import { LiveStrategy } from "@/lib/types";
import { cn } from "@/lib/utils";

const mmss = (s: number) =>
  `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

export default function TrendExitBanner({
  trendExit: t,
  updatedAt,
}: {
  trendExit: LiveStrategy["trendExit"];
  updatedAt: string;
}) {
  const [now, setNow] = useState(() => Date.now());

  // tick every second, independent of the 10s API polling
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const stale = now - Date.parse(updatedAt) > 30_000;
  const left = t?.exitAt
    ? Math.max(0, Math.ceil((Date.parse(t.exitAt) - now) / 1000))
    : null;
  const total =
    t?.since && t?.exitAt
      ? (Date.parse(t.exitAt) - Date.parse(t.since)) / 1000
      : 0;
  const done =
    total > 0 && left != null
      ? Math.min(100, Math.max(0, ((total - left) / total) * 100))
      : 0;

  let title = "Trend exit: waiting for status";
  if (stale) title = "Trend exit: live data is stale";
  else if (t?.state === "NO_DATA")
    title = "Trend exit: no fresh price, timer reset";
  else if (t?.state === "ON_LEVEL")
    title = "Trend exit: price on level, timer reset";
  else if (t?.state === "COUNTING")
    title = left
      ? `Price ${t.zone} ${t.level}: exit ${t.trendToExit} in ${mmss(left)}`
      : `Price ${t.zone} ${t.level}: exit ${t.trendToExit} due, awaiting update`;
  else if (t?.state === "DUE")
    title = `Price ${t.zone} ${t.level}: ${t.trendToExit} exit condition met`;

  const running = !stale && (t?.state === "COUNTING" || t?.state === "DUE");

  return (
    <div
      className={cn(
        "rounded-xl border px-3 py-2 text-sm",
        !running
          ? "border-neutral-300 dark:border-neutral-700 text-neutral-500"
          : t?.state === "DUE"
            ? "border-rose-300 bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:border-rose-500/30 dark:text-rose-300"
            : "border-indigo-300 bg-indigo-50 text-indigo-700 dark:bg-indigo-500/10 dark:border-indigo-500/30 dark:text-indigo-300",
      )}
    >
      <b className="tabular-nums">{title}</b>
      {running && t?.state === "COUNTING" && (
        <div className="mt-2 h-2 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
          <div className="h-full bg-indigo-500" style={{ width: `${done}%` }} />
        </div>
      )}
      {!stale && t?.lastResult && (
        <div className="mt-1 text-xs break-all">
          Last attempt: {t.lastResult}
          {t.lastReason && ` · ${t.lastReason}`}
        </div>
      )}
    </div>
  );
}
