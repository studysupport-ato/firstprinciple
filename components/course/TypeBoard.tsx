"use client";

import Link from "next/link";
import { Check } from "lucide-react";
import type { BoardFamily } from "@/lib/content/math251Board";
import type { Week } from "@/lib/content/types/course";
import type { Lesson } from "@/lib/content/types/lesson";
import type { DayProgress } from "@/lib/progress";

const FOIL = "linear-gradient(115deg,#8C6A1C 0%,#E9C45A 22%,#FFF0B8 38%,#D9A93A 55%,#9A7420 72%,#F2D27A 90%,#B8901E 100%)";

export function TypeBoard({
  courseId,
  board,
  weeks,
  days,
  progress,
  dark = false,
  hrefSuffix = "",
  onTileClick,
}: {
  courseId: string;
  board: BoardFamily[];
  weeks: Week[];
  days: Lesson[];
  progress: Record<string, DayProgress>;
  dark?: boolean;
  hrefSuffix?: string;
  onTileClick?: (event: React.MouseEvent, href: string, first: boolean) => void;
}) {
  const ink = dark ? "text-[#F6EFDC]" : "text-[#1A1814]";
  const soft = dark ? "text-[#F6EFDC]/55" : "text-[#1A1814]/55";
  const line = dark ? "border-[#3A3428]" : "border-[#1A1814]/12";
  const tileBg = dark ? "bg-[#26231C] border-[#3A3428]" : "bg-[#FFFDF7] border-[#1A1814]/12";
  const tileSoft = dark ? "text-[#F6EFDC]/60" : "text-[#1A1814]/60";
  let firstSeen = false;
  const dayById = new Map(days.map((day) => [day.id, day] as const));
  const weekById = new Map(weeks.map((week) => [week.id, week] as const));

  return (
    <div className="flex flex-col gap-9">
      {board.map((family) => (
        <section key={family.heading}>
          <h2 className={`flex items-baseline gap-3 font-sans text-[26px] font-black leading-tight tracking-[-0.02em] ${ink} max-[640px]:text-[22px]`}>
            {family.heading}
            <span className={`text-[11px] font-black uppercase tracking-[0.14em] ${soft}`}>{family.week}</span>
          </h2>
          <div className="mb-2 mt-1.5 h-[3px] rounded" style={{ background: FOIL }} />
          {family.rows.map((row) => (
            <div
              key={row.label}
              className={`grid grid-cols-[170px_minmax(0,1fr)] items-start gap-4 border-b ${line} py-3 last:border-b-0 max-[640px]:grid-cols-1 max-[640px]:gap-2`}
            >
              <h3 className={`pt-1.5 text-[17px] font-bold leading-snug ${ink} max-[640px]:pt-0`}>{row.label}</h3>
              <div className="flex flex-wrap gap-2.5 max-[640px]:flex-nowrap max-[640px]:snap-x max-[640px]:overflow-x-auto max-[640px]:pb-1.5">
                {row.tiles.map((tile, index) => {
                  const day = tile.id ? dayById.get(tile.id) : undefined;
                  const week = day ? weekById.get(day.weekId) : undefined;
                  const open = !!day && !day.comingSoon && !week?.comingSoon;
                  const done = !!day && progress[day.id]?.status === "completed";
                  const inner = (
                    <>
                      <span className="absolute inset-x-0 top-0 h-[3px]" style={{ background: open ? FOIL : dark ? "#3A3428" : "#1A181433" }} />
                      <span
                        className="mb-1.5 inline-grid h-[26px] w-[26px] place-items-center rounded-full text-[13px] font-black text-[#1A1814]"
                        style={{ background: open ? FOIL : dark ? "#3A3428" : "#1A18141F" }}
                      >
                        {done ? <Check size={14} strokeWidth={3} /> : index + 1}
                      </span>
                      <b className={`block text-[15px] font-bold leading-snug ${ink}`}>{tile.name}</b>
                      <span className={`mt-0.5 block text-[13px] leading-snug ${tileSoft}`}>{open ? tile.hint : "Coming soon"}</span>
                    </>
                  );
                  const cls = `relative block w-[190px] shrink-0 snap-start overflow-hidden rounded-[10px] border ${tileBg} px-3 pb-3 pt-3.5 max-[640px]:w-[72%]`;
                  const href = day ? `/courses/${courseId}/chapter/${day.chapterId}/lesson/${day.id}?week=${week?.weekNumber ?? ""}${hrefSuffix}` : "";
                  const first = open && !firstSeen;
                  if (open) firstSeen = true;
                  return open && day ? (
                    <Link
                      key={tile.name + index}
                      href={href}
                      onClick={onTileClick ? (event) => onTileClick(event, href, first) : undefined}
                      className={`${cls} transition hover:-translate-y-0.5 hover:shadow-[0_8px_20px_rgba(0,0,0,0.12)]`}
                    >
                      {inner}
                    </Link>
                  ) : (
                    <div key={tile.name + index} aria-disabled="true" className={`${cls} opacity-60`}>
                      {inner}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </section>
      ))}
    </div>
  );
}
