"use client";

import { Swords } from "lucide-react";
import {
  BELT_COLOR,
  BELT_RANKS,
  barColor,
  beltSummary,
  maxDegrees,
  type BeltRank,
} from "@/lib/belts";

const OFF = "rgba(160,160,160,0.6)";

/** Cinta grande con sus grados. Si pasas onDegreeClick, los grados se pueden tocar. */
export function BeltView({
  belt,
  degrees,
  height = 44,
  onDegreeClick,
}: {
  belt: BeltRank;
  degrees: number;
  height?: number;
  onDegreeClick?: (i: number) => void;
}) {
  const max = maxDegrees(belt);
  const shown = Math.min(Math.max(degrees, 0), max);
  return (
    <div
      className="flex w-full overflow-hidden rounded-md border border-zinc-400/40"
      style={{ height }}
      aria-label={beltSummary(belt, shown)}
    >
      <div className="flex-1" style={{ background: BELT_COLOR[belt] }} />
      <div
        className="flex items-stretch px-3 py-1.5"
        style={{ background: barColor(belt), width: max * 14 + 24 }}
      >
        {Array.from({ length: max }, (_, k) => k + 1).map((i) =>
          onDegreeClick ? (
            <button
              key={i}
              type="button"
              onClick={() => onDegreeClick(i)}
              className="px-[3px]"
              aria-label={`${i} ${i === 1 ? "grado" : "grados"}`}
            >
              <span className="block h-full w-2 transition-colors" style={{ background: i <= shown ? "#fff" : OFF }} />
            </button>
          ) : (
            <span key={i} className="mx-[3px] w-2" style={{ background: i <= shown ? "#fff" : OFF }} />
          ),
        )}
      </div>
    </div>
  );
}

/** Cinta pequeña para listas (staff, seguidores, clases). Todo se escala con la altura. */
export function MiniBelt({ belt, degrees, height = 14 }: { belt: BeltRank; degrees: number; height?: number }) {
  const max = maxDegrees(belt);
  const shown = Math.min(Math.max(degrees, 0), max);
  const stripe = height * 0.22;
  const gap = height * 0.18;
  return (
    <span
      className="inline-flex shrink-0 overflow-hidden rounded-[2px] border-[0.5px] border-zinc-400/40 align-middle"
      style={{ height }}
      role="img"
      aria-label={beltSummary(belt, shown)}
    >
      <span style={{ width: height * 2.2, background: BELT_COLOR[belt] }} />
      <span
        className="inline-flex"
        style={{ gap, padding: `${height * 0.2}px ${gap}px`, background: barColor(belt) }}
      >
        {Array.from({ length: max }, (_, k) => (
          <span key={k} style={{ width: stripe, background: k < shown ? "#fff" : OFF }} />
        ))}
      </span>
    </span>
  );
}

/** Selector de cinta y grados (BeltSelectorView en Swift) */
export function BeltSelector({
  belt,
  degrees,
  onChange,
}: {
  belt: BeltRank;
  degrees: number;
  onChange: (belt: BeltRank, degrees: number) => void;
}) {
  return (
    <div className="flex flex-col gap-3.5 rounded-2xl bg-zinc-500/10 p-4">
      <div className="flex items-center gap-2 text-[15px] text-zinc-500">
        <Swords className="size-4" /> Cinta y grados
      </div>

      {/* 1. Elegir el color de la cinta */}
      <div className="flex justify-center gap-3.5 py-1">
        {BELT_RANKS.map((rank) => (
          <button
            key={rank}
            type="button"
            title={rank}
            aria-label={`Cinta ${rank.toLowerCase()}`}
            aria-pressed={belt === rank}
            onClick={() => rank !== belt && onChange(rank, 0)}
            className={`size-8 rounded-full border border-zinc-400/50 transition outline-offset-[3px] ${
              belt === rank ? "outline-[3px] outline-brand outline-solid" : ""
            }`}
            style={{ background: BELT_COLOR[rank] }}
          />
        ))}
      </div>

      {/* 2. Cinta con sus grados; tocar el último grado activo lo apaga */}
      <BeltView
        belt={belt}
        degrees={degrees}
        onDegreeClick={(i) => onChange(belt, degrees === i ? i - 1 : i)}
      />

      {/* 3. Resumen */}
      <p className="text-center text-sm font-semibold">{beltSummary(belt, degrees)}</p>
    </div>
  );
}
