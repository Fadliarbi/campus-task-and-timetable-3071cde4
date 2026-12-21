import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  startOfMonth,
  startOfWeek,
} from "date-fns";
import { id as localeId } from "date-fns/locale";
import { BellOff, BellRing, ChevronLeft, ChevronRight } from "lucide-react";

import { CourseChip, courseStyle, EmptyState, PageHeader, Panel, UrgencyBadge } from "@/components/kuliahku/bits";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useNow } from "@/hooks/use-now";
import { countdownLabel, getUrgency, URGENCY_LABEL, type Urgency } from "@/lib/deadline";
import { pageHead } from "@/lib/head";
import { useMe, useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/pengingat")({
  head: () => pageHead("Pengingat deadline", "Kalender deadline dan hitung mundur untuk setiap tugas kuliah."),
  component: PengingatPage,
});

const GROUPS: Urgency[] = ["terlambat", "hari-ini", "segera", "aman"];

function PengingatPage() {
  const { data, update } = useStore();
  const me = useMe();
  const now = useNow();
  const [month, setMonth] = useState(() => startOfMonth(new Date()));
  const [selected, setSelected] = useState<Date | null>(null);

  const open = data.tasks
    .filter((t) => t.userId === me.id && t.status !== "done")
    .sort((a, b) => a.due.localeCompare(b.due));
  const courseOf = (cid: string) => data.courses.find((c) => c.id === cid);
  const days = eachDayOfInterval({
    start: startOfWeek(startOfMonth(month), { weekStartsOn: 1 }),
    end: endOfWeek(endOfMonth(month), { weekStartsOn: 1 }),
  });
  const shown = selected ? open.filter((t) => isSameDay(new Date(t.due), selected)) : open;
  const active = open.filter((t) => t.remind).length;

  const toggle = (taskId: string, remind: boolean) =>
    update((d) => ({ ...d, tasks: d.tasks.map((t) => (t.id === taskId ? { ...t, remind } : t)) }));

  return (
    <div>
      <PageHeader title="Pengingat deadline" subtitle={`${active} pengingat aktif dari ${open.length} tugas yang belum selesai`} />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
        <Panel className="self-start">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold capitalize">{format(month, "MMMM yyyy", { locale: localeId })}</h2>
            <div className="flex gap-1">
              <Button variant="outline" size="icon-sm" onClick={() => setMonth(addMonths(month, -1))} aria-label="Bulan sebelumnya"><ChevronLeft /></Button>
              <Button variant="outline" size="icon-sm" onClick={() => setMonth(addMonths(month, 1))} aria-label="Bulan berikutnya"><ChevronRight /></Button>
            </div>
          </div>
          <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold text-muted-foreground">
            {["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"].map((d) => (
              <div key={d} className="py-1">{d}</div>
            ))}
          </div>
          <div className="mt-1 grid grid-cols-7 gap-1">
            {days.map((day) => {
              const dayTasks = open.filter((t) => isSameDay(new Date(t.due), day));
              const isSelected = selected ? isSameDay(day, selected) : false;
              return (
                <button
                  key={day.toISOString()}
                  onClick={() => setSelected(isSelected ? null : day)}
                  aria-label={`${format(day, "d MMMM", { locale: localeId })}, ${dayTasks.length} deadline`}
                  aria-pressed={isSelected}
                  className={cn(
                    "flex aspect-square flex-col items-center justify-center gap-1 rounded-xl text-sm transition-colors hover:bg-accent",
                    !isSameMonth(day, month) && "text-muted-foreground/50",
                    isSameDay(day, now) && "font-bold text-primary ring-2 ring-primary/40",
                    isSelected && "bg-primary text-primary-foreground hover:bg-primary",
                  )}
                >
                  {format(day, "d")}
                  <span className="flex h-1.5 gap-0.5">
                    {dayTasks.slice(0, 3).map((t) => (
                      <span key={t.id} className={cn("size-1.5 rounded-full", isSelected ? "bg-primary-foreground" : courseStyle(courseOf(t.courseId)?.color).dot)} />
                    ))}
                  </span>
                </button>
              );
            })}
          </div>
          <p className="mt-4 text-xs text-muted-foreground">Ketuk tanggal untuk melihat deadline pada hari itu.</p>
        </Panel>

        <div className="grid gap-5 self-start">
          {selected ? (
            <div className="flex items-center justify-between gap-3 rounded-2xl bg-accent px-4 py-3 text-sm text-accent-foreground">
              <span className="font-medium capitalize">{format(selected, "EEEE, d MMMM", { locale: localeId })}</span>
              <Button variant="ghost" size="sm" onClick={() => setSelected(null)}>Tampilkan semua</Button>
            </div>
          ) : null}
          {shown.length === 0 ? <EmptyState title="Tidak ada deadline" hint="Tidak ada tugas yang jatuh tempo di sini." /> : null}
          {GROUPS.map((g) => {
            const items = shown.filter((t) => getUrgency(t.due, false, now) === g);
            if (items.length === 0) return null;
            return (
              <section key={g}>
                <h2 className="mb-2 flex items-center gap-2 text-sm font-semibold tracking-wide text-muted-foreground uppercase">
                  {URGENCY_LABEL[g]} <span className="rounded-full bg-muted px-2 text-xs">{items.length}</span>
                </h2>
                <ul className="grid gap-2">
                  {items.map((t) => (
                    <li key={t.id} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border bg-card p-3.5">
                      <span className={cn("grid size-10 place-items-center rounded-xl", t.remind ? "bg-primary/12 text-primary" : "bg-muted text-muted-foreground")}>
                        {t.remind ? <BellRing className="size-4.5" /> : <BellOff className="size-4.5" />}
                      </span>
                      <div className="min-w-0">
                        <div className="truncate font-medium">{t.title}</div>
                        <div className="mt-1 flex min-w-0 flex-wrap items-center gap-2">
                          <CourseChip course={courseOf(t.courseId)} />
                          <UrgencyBadge urgency={g} label={countdownLabel(t.due, now)} />
                        </div>
                        <div className="mt-1 text-xs text-muted-foreground">
                          {format(new Date(t.due), "EEEE, d MMM · HH:mm", { locale: localeId })}
                        </div>
                      </div>
                      <Switch checked={t.remind} onCheckedChange={(v) => toggle(t.id, v)} aria-label={`Pengingat untuk ${t.title}`} />
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}
