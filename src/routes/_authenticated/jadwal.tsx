import { createFileRoute } from "@tanstack/react-router";
import { format } from "date-fns";
import { BookOpen, Clock, MapPin } from "lucide-react";

import { courseStyle, PageHeader, Panel } from "@/components/kuliahku/bits";
import { useNow } from "@/hooks/use-now";
import { pageHead } from "@/lib/head";
import { useStore } from "@/lib/store";
import { DAY_NAMES } from "@/lib/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/jadwal")({
  head: () => pageHead("Jadwal kuliah", "Jadwal kuliah mingguan lengkap dengan ruang dan dosen pengampu."),
  component: JadwalPage,
});

const START_HOUR = 7;
const END_HOUR = 18;
const HOUR_PX = 60;
const toMin = (hm: string) => {
  const [h = "0", m = "0"] = hm.split(":");
  return Number(h) * 60 + Number(m);
};
const top = (hm: string) => ((toMin(hm) - START_HOUR * 60) / 60) * HOUR_PX;

function JadwalPage() {
  const { data } = useStore();
  const now = useNow();
  const today = now.getDay();
  const hours = Array.from({ length: END_HOUR - START_HOUR + 1 }, (_, i) => START_HOUR + i);
  const hasSaturday = data.sessions.some((s) => s.day === 6);
  const days = DAY_NAMES.map((name, i) => ({ name, day: i + 1 })).filter((d) => d.day < 6 || hasSaturday);
  const totalSks = data.courses.reduce((n, c) => n + c.sks, 0);
  const nowHm = format(now, "HH:mm");
  const showNowLine = toMin(nowHm) >= START_HOUR * 60 && toMin(nowHm) <= END_HOUR * 60;

  return (
    <div>
      <PageHeader
        title="Jadwal kuliah"
        subtitle={`${data.courses.length} mata kuliah · ${totalSks} SKS · ${data.sessions.length} pertemuan per minggu`}
      />

      <Panel className="overflow-x-auto p-0 sm:p-0">
        <div className="min-w-[720px] p-4 sm:p-5">
          <div className="grid gap-2" style={{ gridTemplateColumns: `3rem repeat(${days.length}, minmax(0, 1fr))` }}>
            <div />
            {days.map((d) => (
              <div
                key={d.day}
                className={cn(
                  "rounded-xl py-2 text-center text-sm font-semibold",
                  d.day === today ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
                )}
              >
                {d.name}
              </div>
            ))}

            <div className="relative" style={{ height: (END_HOUR - START_HOUR) * HOUR_PX }}>
              {hours.map((h) => (
                <span key={h} className="absolute -translate-y-1/2 text-xs text-muted-foreground" style={{ top: (h - START_HOUR) * HOUR_PX }}>
                  {String(h).padStart(2, "0")}:00
                </span>
              ))}
            </div>
            {days.map((d) => (
              <div key={d.day} className="relative" style={{ height: (END_HOUR - START_HOUR) * HOUR_PX }}>
                {hours.map((h) => (
                  <div key={h} className="absolute inset-x-0 border-t border-dashed" style={{ top: (h - START_HOUR) * HOUR_PX }} />
                ))}
                {d.day === today && showNowLine ? (
                  <div className="absolute inset-x-0 z-10 h-0.5 bg-destructive" style={{ top: top(nowHm) }}>
                    <span className="absolute -top-1 -left-1 size-2.5 rounded-full bg-destructive" />
                  </div>
                ) : null}
                {data.sessions
                  .filter((s) => s.day === d.day)
                  .map((s) => {
                    const c = data.courses.find((x) => x.id === s.courseId);
                    return (
                      <div
                        key={s.id}
                        className={cn("absolute inset-x-0.5 overflow-hidden rounded-xl border p-2", courseStyle(c?.color).block)}
                        style={{ top: top(s.start) + 2, height: top(s.end) - top(s.start) - 4 }}
                      >
                        <div className="truncate text-xs font-bold">{c?.name}</div>
                        <div className="mt-0.5 flex items-center gap-1 text-[11px] opacity-80">
                          <Clock className="size-3 shrink-0" /> {s.start}–{s.end}
                        </div>
                        <div className="flex items-center gap-1 truncate text-[11px] opacity-80">
                          <MapPin className="size-3 shrink-0" /> <span className="truncate">{s.room}</span>
                        </div>
                      </div>
                    );
                  })}
              </div>
            ))}
          </div>
        </div>
      </Panel>

      <h2 className="mt-8 mb-3 text-xl font-semibold">Mata kuliah semester ini</h2>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {data.courses.map((c) => (
          <div key={c.id} className="flex items-start gap-3 rounded-2xl border bg-card p-4">
            <span className={cn("grid size-10 shrink-0 place-items-center rounded-xl", courseStyle(c.color).chip)}>
              <BookOpen className="size-5" />
            </span>
            <div className="min-w-0">
              <div className="truncate font-semibold">{c.name}</div>
              <div className="truncate text-sm text-muted-foreground">{c.lecturer}</div>
              <div className="mt-1 text-xs text-muted-foreground">{c.code} · {c.sks} SKS</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
