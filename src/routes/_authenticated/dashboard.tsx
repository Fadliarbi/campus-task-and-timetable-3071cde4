import { createFileRoute, Link } from "@tanstack/react-router";
import { format } from "date-fns";
import { id as localeId } from "date-fns/locale";
import { ArrowRight, CalendarDays, CheckCircle2, ClipboardList, MapPin, Pin, Timer } from "lucide-react";

import {
  CourseChip,
  courseStyle,
  EmptyState,
  Panel,
  ProgressRing,
  StatCard,
  UrgencyBadge,
} from "@/components/kuliahku/bits";
import { Button } from "@/components/ui/button";
import { useNow } from "@/hooks/use-now";
import { countdownLabel, getUrgency } from "@/lib/deadline";
import { pageHead } from "@/lib/head";
import { dateKey } from "@/lib/seed";
import { useMe, useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => pageHead("Beranda", "Ringkasan tugas, kelas hari ini, dan deadline terdekat kamu."),
  component: Dashboard,
});

function Dashboard() {
  const { data } = useStore();
  const me = useMe();
  const now = useNow();
  const courseOf = (cid: string) => data.courses.find((c) => c.id === cid);

  const mine = data.tasks.filter((t) => t.userId === me.id);
  const open = mine.filter((t) => t.status !== "done");
  const done = mine.length - open.length;
  const late = open.filter((t) => getUrgency(t.due, false, now) === "terlambat").length;
  const pct = mine.length ? (done / mine.length) * 100 : 0;

  const weekday = now.getDay(); // 0 = Minggu
  const todayClasses = data.sessions
    .filter((s) => s.day === weekday)
    .sort((a, b) => a.start.localeCompare(b.start));
  const nowHm = format(now, "HH:mm");
  const upcoming = [...open].sort((a, b) => a.due.localeCompare(b.due)).slice(0, 5);
  const focusToday = data.focus
    .filter((f) => f.userId === me.id && f.date === dateKey(now))
    .reduce((n, f) => n + f.minutes, 0);
  const hour = now.getHours();
  const greet = hour < 11 ? "Selamat pagi" : hour < 15 ? "Selamat siang" : hour < 19 ? "Selamat sore" : "Selamat malam";
  const news = [...data.announcements].sort(
    (a, b) => Number(b.pinned) - Number(a.pinned) || b.date.localeCompare(a.date),
  );

  return (
    <div className="grid gap-6">
      <div>
        <p className="text-sm font-medium text-muted-foreground capitalize">
          {format(now, "EEEE, d MMMM yyyy", { locale: localeId })}
        </p>
        <h1 className="mt-1 text-3xl font-bold sm:text-4xl">
          {greet}, {me.name.split(" ")[0]} 👋
        </h1>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard highlight label="Tugas aktif" value={open.length} hint={late ? `${late} sudah terlambat` : "Tidak ada yang terlambat"} icon={<ClipboardList />} />
        <StatCard label="Tugas selesai" value={done} hint={`dari ${mine.length} tugas`} icon={<CheckCircle2 />} />
        <StatCard label="Kelas hari ini" value={todayClasses.length} hint={todayClasses[0] ? `Mulai ${todayClasses[0].start}` : "Hari tanpa kelas"} icon={<CalendarDays />} />
        <StatCard label="Fokus hari ini" value={`${focusToday}m`} hint="Menit belajar fokus" icon={<Timer />} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <Panel
          title="Deadline terdekat"
          action={
            <Button asChild variant="ghost" size="sm">
              <Link to="/tugas">Semua tugas <ArrowRight /></Link>
            </Button>
          }
        >
          {upcoming.length === 0 ? (
            <EmptyState title="Semua tugas beres 🎉" hint="Tambahkan tugas baru dari halaman Tugas." />
          ) : (
            <ul className="grid gap-2">
              {upcoming.map((t) => {
                const u = getUrgency(t.due, false, now);
                return (
                  <li key={t.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border p-3">
                    <div className="min-w-0">
                      <div className="truncate font-medium">{t.title}</div>
                      <div className="mt-1 flex min-w-0 flex-wrap items-center gap-2">
                        <CourseChip course={courseOf(t.courseId)} />
                        <span className="text-xs text-muted-foreground">
                          {format(new Date(t.due), "EEE, d MMM · HH:mm", { locale: localeId })}
                        </span>
                      </div>
                    </div>
                    <UrgencyBadge urgency={u} label={countdownLabel(t.due, now)} />
                  </li>
                );
              })}
            </ul>
          )}
        </Panel>

        <Panel title="Progres semester">
          <div className="flex items-center gap-5">
            <ProgressRing value={pct} />
            <div className="min-w-0 text-sm">
              <p className="font-medium">{done} dari {mine.length} tugas selesai</p>
              <p className="mt-1 text-muted-foreground">
                {pct >= 70 ? "Kerja bagus, pertahankan!" : "Ayo cicil satu tugas hari ini."}
              </p>
            </div>
          </div>
          <div className="mt-5 grid gap-3">
            {data.courses.map((c) => {
              const ct = mine.filter((t) => t.courseId === c.id);
              if (ct.length === 0) return null;
              const cd = ct.filter((t) => t.status === "done").length;
              return (
                <div key={c.id}>
                  <div className="flex justify-between gap-2 text-xs">
                    <span className="truncate font-medium">{c.name}</span>
                    <span className="shrink-0 text-muted-foreground">{cd}/{ct.length}</span>
                  </div>
                  <div className="mt-1 h-2 overflow-hidden rounded-full bg-muted">
                    <div className={cn("h-full rounded-full", courseStyle(c.color).dot)} style={{ width: `${(cd / ct.length) * 100}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </Panel>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel
          title="Kelas hari ini"
          action={
            <Button asChild variant="ghost" size="sm">
              <Link to="/jadwal">Jadwal lengkap <ArrowRight /></Link>
            </Button>
          }
        >
          {todayClasses.length === 0 ? (
            <EmptyState title="Tidak ada kelas hari ini" hint="Waktu yang pas untuk mencicil tugas." />
          ) : (
            <ul className="grid gap-2">
              {todayClasses.map((s) => {
                const c = courseOf(s.courseId);
                const live = nowHm >= s.start && nowHm < s.end;
                return (
                  <li key={s.id} className={cn("flex items-center gap-4 rounded-2xl border p-3", courseStyle(c?.color).block)}>
                    <div className="w-14 shrink-0 text-center font-display text-sm font-bold">
                      {s.start}
                      <div className="text-xs font-medium opacity-70">{s.end}</div>
                    </div>
                    <div className="min-w-0 flex-1 text-foreground">
                      <div className="truncate font-semibold">{c?.name}</div>
                      <div className="flex items-center gap-1 truncate text-xs text-muted-foreground">
                        <MapPin className="size-3 shrink-0" /> {s.room} · {c?.lecturer}
                      </div>
                    </div>
                    {live ? <span className="shrink-0 rounded-full bg-success/15 px-2 py-0.5 text-xs font-semibold text-success">Berlangsung</span> : null}
                  </li>
                );
              })}
            </ul>
          )}
        </Panel>

        <Panel title="Pengumuman kampus">
          {news.length === 0 ? (
            <EmptyState title="Belum ada pengumuman" />
          ) : (
            <ul className="grid gap-3">
              {news.slice(0, 3).map((a) => (
                <li key={a.id} className="rounded-2xl bg-muted p-4">
                  <div className="flex items-start gap-2">
                    {a.pinned ? <Pin className="mt-0.5 size-4 shrink-0 text-primary" /> : null}
                    <div className="min-w-0">
                      <div className="font-semibold">{a.title}</div>
                      <p className="mt-1 text-sm text-muted-foreground">{a.body}</p>
                      <div className="mt-2 text-xs text-muted-foreground">
                        {format(new Date(a.date), "d MMM yyyy", { locale: localeId })}
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </div>
  );
}
