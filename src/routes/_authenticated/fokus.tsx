import { useEffect, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { format } from "date-fns";
import { id as localeId } from "date-fns/locale";
import { Pause, Play, RotateCcw } from "lucide-react";
import { toast } from "sonner";

import { PageHeader, Panel } from "@/components/kuliahku/bits";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { pageHead } from "@/lib/head";
import { dateKey } from "@/lib/seed";
import { useMe, useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/fokus")({
  head: () => pageHead("Mode fokus", "Timer Pomodoro untuk belajar fokus dan mencatat menit belajar harian."),
  component: FokusPage,
});

const MODES = {
  fokus: { label: "Fokus", minutes: 25 },
  pendek: { label: "Istirahat", minutes: 5 },
  panjang: { label: "Istirahat panjang", minutes: 15 },
} as const;
type Mode = keyof typeof MODES;

function FokusPage() {
  const { data, update } = useStore();
  const me = useMe();
  const [mode, setMode] = useState<Mode>("fokus");
  const [left, setLeft] = useState(MODES.fokus.minutes * 60);
  const [running, setRunning] = useState(false);
  const [taskId, setTaskId] = useState("none");
  const endAt = useRef(0);

  const total = MODES[mode].minutes * 60;
  const openTasks = data.tasks.filter((t) => t.userId === me.id && t.status !== "done");

  function switchMode(next: Mode) {
    setRunning(false);
    setMode(next);
    setLeft(MODES[next].minutes * 60);
  }

  useEffect(() => {
    if (!running) return;
    const tick = setInterval(() => {
      const remaining = Math.max(0, Math.round((endAt.current - Date.now()) / 1000));
      setLeft(remaining);
      if (remaining > 0) return;
      clearInterval(tick);
      setRunning(false);
      if (mode === "fokus") {
        const today = dateKey(new Date());
        update((d) => {
          const found = d.focus.some((f) => f.userId === me.id && f.date === today);
          return {
            ...d,
            focus: found
              ? d.focus.map((f) => (f.userId === me.id && f.date === today ? { ...f, minutes: f.minutes + MODES.fokus.minutes } : f))
              : [...d.focus, { userId: me.id, date: today, minutes: MODES.fokus.minutes }],
          };
        });
        toast.success("Sesi fokus selesai! Waktunya istirahat sebentar.");
        setMode("pendek");
        setLeft(MODES.pendek.minutes * 60);
      } else {
        toast("Istirahat selesai. Siap fokus lagi?");
        setMode("fokus");
        setLeft(MODES.fokus.minutes * 60);
      }
    }, 250);
    return () => clearInterval(tick);
  }, [running, mode, me.id, update]);

  function toggle() {
    if (!running) endAt.current = Date.now() + left * 1000;
    setRunning(!running);
  }

  const r = 90;
  const c = 2 * Math.PI * r;
  const mm = String(Math.floor(left / 60)).padStart(2, "0");
  const ss = String(left % 60).padStart(2, "0");

  const week = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const minutes = data.focus
      .filter((f) => f.userId === me.id && f.date === dateKey(d))
      .reduce((n, f) => n + f.minutes, 0);
    return { label: format(d, "EEE", { locale: localeId }), minutes };
  });
  const max = Math.max(60, ...week.map((w) => w.minutes));
  const weekTotal = week.reduce((n, w) => n + w.minutes, 0);

  return (
    <div>
      <PageHeader title="Mode fokus" subtitle="Belajar 25 menit, istirahat 5 menit. Ulangi sampai tugas beres." />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <Panel className="flex flex-col items-center">
          <div className="flex flex-wrap justify-center gap-1 rounded-full bg-muted p-1">
            {(Object.keys(MODES) as Mode[]).map((m) => (
              <button
                key={m}
                onClick={() => switchMode(m)}
                aria-pressed={mode === m}
                className={cn(
                  "rounded-full px-4 py-1.5 text-sm font-medium transition-colors",
                  mode === m ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {MODES[m].label}
              </button>
            ))}
          </div>

          <div className="relative my-8 size-64 sm:size-72">
            <svg viewBox="0 0 200 200" className="size-full -rotate-90">
              <circle cx="100" cy="100" r={r} fill="none" strokeWidth="10" className="stroke-muted" />
              <circle
                cx="100"
                cy="100"
                r={r}
                fill="none"
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={c}
                strokeDashoffset={c * (1 - left / total)}
                className={mode === "fokus" ? "stroke-primary" : "stroke-success"}
              />
            </svg>
            <div className="absolute inset-0 grid place-items-center">
              <div className="text-center">
                <div className="font-display text-6xl font-bold tabular-nums" role="timer" aria-label="Sisa waktu">
                  {mm}:{ss}
                </div>
                <div className="mt-1 text-sm text-muted-foreground">{MODES[mode].label}</div>
              </div>
            </div>
          </div>

          <div className="flex gap-3">
            <Button size="lg" className="h-12 rounded-full bg-hero px-8 text-primary-foreground shadow-soft hover:opacity-95" onClick={toggle}>
              {running ? <><Pause /> Jeda</> : <><Play /> Mulai</>}
            </Button>
            <Button size="icon-lg" variant="outline" className="size-12 rounded-full" onClick={() => switchMode(mode)} aria-label="Ulangi timer">
              <RotateCcw />
            </Button>
          </div>

          <div className="mt-8 w-full max-w-sm">
            <label className="mb-1.5 block text-sm font-medium" id="focus-task-label">Sedang mengerjakan</label>
            <Select value={taskId} onValueChange={setTaskId}>
              <SelectTrigger aria-labelledby="focus-task-label"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Belajar bebas</SelectItem>
                {openTasks.map((t) => (
                  <SelectItem key={t.id} value={t.id}>{t.title}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </Panel>

        <Panel title="Fokus 7 hari terakhir" className="self-start">
          <div className="font-display text-4xl font-bold">
            {Math.floor(weekTotal / 60)}j {weekTotal % 60}m
          </div>
          <p className="text-sm text-muted-foreground">Total waktu belajar fokus minggu ini</p>
          <div className="mt-6 flex h-40 items-end gap-2">
            {week.map((w, i) => (
              <div key={i} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
                <span className="text-[11px] font-medium text-muted-foreground">{w.minutes || ""}</span>
                <div
                  className={cn("w-full rounded-lg", i === 6 ? "bg-hero" : "bg-primary/25")}
                  style={{ height: `${Math.max(4, (w.minutes / max) * 100)}%` }}
                />
                <span className="text-xs text-muted-foreground capitalize">{w.label}</span>
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </div>
  );
}
