"use client";
import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { LiveStrategy } from "@/lib/types";
import { cn } from "@/lib/utils";

type StrikeData = NonNullable<LiveStrategy["pcrStrikes"]>;

const PLOT_HEIGHT = 240; // px

const compact = new Intl.NumberFormat("en-IN", {
  notation: "compact",
  maximumFractionDigits: 1,
});

const fmt = (v: number | null | undefined, signed: boolean) =>
  v == null ? "-" : `${signed && v > 0 ? "+" : ""}${compact.format(v)}`;

// strike with the largest positive value; null if nothing is above zero
function highestStrike(rows: StrikeData["strikes"], side: "ce" | "pe") {
  let strike: number | null = null;
  let max = 0;
  for (const r of rows) {
    const v = r[side]?.oi ?? 0;
    if (v > max) {
      max = v;
      strike = r.strike;
    }
  }
  return strike;
}

function Legend({ cls, label }: { cls: string; label: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className={cn("h-2.5 w-2.5 rounded-sm", cls)} />
      {label}
    </span>
  );
}

export default function OiBarChart({
  data,
  useOiChange,
}: {
  data: StrikeData;
  useOiChange: boolean;
}) {
  const [open, setOpen] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const atmRef = useRef<HTMLDivElement>(null);

  const atm = data.atmStrike;
  const rows = [...data.strikes].sort((a, b) => a.strike - b.strike);

  const maxCall = highestStrike(rows, "ce");
  const maxPut = highestStrike(rows, "pe");

  // one shared scale for calls and puts; negatives only occur in OI change mode
  const values = rows.flatMap((r) => [r.ce?.oi ?? 0, r.pe?.oi ?? 0]);
  const maxPos = Math.max(0, ...values);
  const maxNeg = Math.max(0, ...values.map((v) => -v));
  const range = maxPos + maxNeg || 1;
  const zeroTop = (maxPos / range) * 100;

  const barStyle = (v: number) => ({
    top: `${v >= 0 ? ((maxPos - v) / range) * 100 : zeroTop}%`,
    height: `${(Math.abs(v) / range) * 100}%`,
  });

  // centre the ATM strike when opened or when ATM moves (not on every poll)
  useEffect(() => {
    const box = scrollRef.current;
    const col = atmRef.current;
    if (!open || !box || !col) return;
    box.scrollLeft = col.offsetLeft - box.clientWidth / 2 + col.clientWidth / 2;
  }, [open, atm]);

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center justify-between rounded-lg px-1 py-1 hover:bg-sky-500/5"
      >
        <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400">
          <span className="h-2 w-2 rounded-full bg-sky-500" />
          {useOiChange ? "OI change chart" : "OI chart"}
        </span>
        <ChevronDown
          className={cn(
            "h-4 w-4 text-sky-600 dark:text-sky-400 transition-transform",
            open && "rotate-180",
          )}
        />
      </button>

      {open && (
        <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 p-3 space-y-3">
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-neutral-600 dark:text-neutral-400">
            <Legend cls="bg-rose-400" label="Call" />
            <Legend cls="bg-emerald-400" label="Put" />
            <Legend cls="bg-amber-400" label="ATM" />
            <Legend cls="bg-rose-700" label="Highest call" />
            <Legend cls="bg-emerald-700" label="Highest put" />
            <Legend cls="bg-fuchsia-600" label="Highest at ATM" />
          </div>

          <div ref={scrollRef} className="relative overflow-x-auto pb-2">
            <div className="flex w-max mx-auto">
              {rows.map((r) => {
                const isAtm = r.strike === atm;
                const isMaxCall = r.strike === maxCall;
                const isMaxPut = r.strike === maxPut;
                const isMax = isMaxCall || isMaxPut;
                const ce = r.ce?.oi ?? 0;
                const pe = r.pe?.oi ?? 0;

                const badge =
                  isMax && isAtm
                    ? "bg-fuchsia-600 text-white"
                    : isMaxCall && isMaxPut
                      ? "bg-indigo-600 text-white"
                      : isMaxCall
                        ? "bg-rose-700 text-white"
                        : isMaxPut
                          ? "bg-emerald-700 text-white"
                          : isAtm
                            ? "bg-amber-400 text-black"
                            : "";

                const callColor = !isMaxCall
                  ? "bg-rose-400"
                  : isAtm
                    ? "bg-fuchsia-600"
                    : "bg-rose-700";
                const putColor = !isMaxPut
                  ? "bg-emerald-400"
                  : isAtm
                    ? "bg-fuchsia-600"
                    : "bg-emerald-700";

                return (
                  <div
                    key={r.strike}
                    ref={isAtm ? atmRef : undefined}
                    title={`Strike ${r.strike}\nCall: ${r.ce?.oi?.toLocaleString("en-IN") ?? "-"}\nPut: ${r.pe?.oi?.toLocaleString("en-IN") ?? "-"}`}
                    className={cn(
                      "relative w-16 shrink-0 rounded-lg px-1 pt-1 pb-2 text-center",
                      isAtm &&
                        "bg-amber-100/70 dark:bg-amber-500/15 ring-1 ring-amber-400",
                    )}
                  >
                    <div className="h-4 text-[10px] font-bold text-amber-600 dark:text-amber-400">
                      {isAtm ? "ATM" : ""}
                    </div>

                    <div className="relative" style={{ height: PLOT_HEIGHT }}>
                      <div
                        className="absolute -inset-x-1 border-t border-neutral-300 dark:border-neutral-700"
                        style={{ top: `${zeroTop}%` }}
                      />
                      <div className="absolute inset-0 flex justify-center gap-1">
                        <div className="relative w-4">
                          <div
                            className={cn(
                              "absolute w-full rounded-sm transition-all",
                              callColor,
                            )}
                            style={barStyle(ce)}
                          />
                        </div>
                        <div className="relative w-4">
                          <div
                            className={cn(
                              "absolute w-full rounded-sm transition-all",
                              putColor,
                            )}
                            style={barStyle(pe)}
                          />
                        </div>
                      </div>
                    </div>

                    <div
                      className={cn(
                        "mt-2 rounded-md py-0.5 text-xs font-bold",
                        badge,
                      )}
                    >
                      {r.strike}
                    </div>
                    <div className="mt-1 text-[10px] text-rose-600 dark:text-rose-400">
                      {fmt(r.ce?.oi, useOiChange)}
                    </div>
                    <div className="text-[10px] text-emerald-600 dark:text-emerald-400">
                      {fmt(r.pe?.oi, useOiChange)}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
