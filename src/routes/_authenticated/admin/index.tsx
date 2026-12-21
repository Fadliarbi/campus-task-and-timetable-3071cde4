import { createFileRoute } from "@tanstack/react-router";
import { AlertTriangle, BookOpen, ClipboardList, Users } from "lucide-react";

import { courseStyle, initials, PageHeader, Panel, StatCard } from "@/components/kuliahku/bits";
import { useNow } from "@/hooks/use-now";
import { getUrgency } from "@/lib/deadline";
import { pageHead } from "@/lib/head";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/admin/")({
  head: () => pageHead("Ringkasan admin", "Pantau mahasiswa, mata kuliah, dan progres tugas di KuliahKu."),
  component: AdminHome,
});

function AdminHome() {
  const { data } = useStore();
  const now = useNow();
  const students = data.users.filter((u) => u.role === "mahasiswa");
  const activeStudents = students.filter((u) => u.active);
  const done = data.tasks.filter((t) => t.status === "done").length;
  const late = data.tasks.filter((t) => getUrgency(t.due, t.status === "done", now) === "terlambat").length;
  const rate = data.tasks.length ? Math.round((done / data.tasks.length) * 100) : 0;
  const perCourse = data.courses.map((c) => ({
    course: c,
    total: data.tasks.filter((t) => t.courseId === c.id).length,
    done: data.tasks.filter((t) => t.courseId === c.id && t.status === "done").length,
  }));
  const maxTotal = Math.max(1, ...perCourse.map((p) => p.total));

  return (
    <div className="grid gap-6">
      <PageHeader title="Ringkasan" subtitle="Gambaran aktivitas seluruh mahasiswa." />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard highlight label="Mahasiswa aktif" value={activeStudents.length} hint={`dari ${students.length} terdaftar`} icon={<Users />} />
        <StatCard label="Mata kuliah" value={data.courses.length} hint={`${data.sessions.length} pertemuan/minggu`} icon={<BookOpen />} />
        <StatCard label="Tugas tercatat" value={data.tasks.length} hint={`${rate}% sudah selesai`} icon={<ClipboardList />} />
        <StatCard label="Tugas terlambat" value={late} hint="Belum dikerjakan lewat tenggat" icon={<AlertTriangle />} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Tugas per mata kuliah">
          <div className="grid gap-4">
            {perCourse.map(({ course, total, done: d }) => (
              <div key={course.id}>
                <div className="flex justify-between gap-2 text-sm">
                  <span className="truncate font-medium">{course.name}</span>
                  <span className="shrink-0 text-muted-foreground">{d} selesai / {total}</span>
                </div>
                <div className="mt-1.5 h-3 overflow-hidden rounded-full bg-muted">
                  <div className="relative h-full rounded-full bg-primary/20" style={{ width: `${(total / maxTotal) * 100}%` }}>
                    <div className={cn("absolute inset-y-0 left-0 rounded-full", courseStyle(course.color).dot)} style={{ width: total ? `${(d / total) * 100}%` : 0 }} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Panel>

        <Panel title="Progres mahasiswa">
          <ul className="grid gap-3">
            {students.map((s) => {
              const mine = data.tasks.filter((t) => t.userId === s.id);
              const sd = mine.filter((t) => t.status === "done").length;
              const sl = mine.filter((t) => getUrgency(t.due, t.status === "done", now) === "terlambat").length;
              const pct = mine.length ? Math.round((sd / mine.length) * 100) : 0;
              return (
                <li key={s.id} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3">
                  <span className="grid size-10 place-items-center rounded-full bg-accent text-xs font-bold text-accent-foreground">
                    {initials(s.name)}
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="truncate text-sm font-semibold">{s.name}</span>
                      {!s.active ? <span className="shrink-0 rounded-full bg-muted px-2 text-[11px] text-muted-foreground">Nonaktif</span> : null}
                    </div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-muted">
                      <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                  <div className="text-right text-xs">
                    <div className="font-semibold">{sd}/{mine.length} tugas</div>
                    <div className={sl ? "text-destructive" : "text-muted-foreground"}>{sl ? `${sl} terlambat` : "Tepat waktu"}</div>
                  </div>
                </li>
              );
            })}
          </ul>
        </Panel>
      </div>
    </div>
  );
}
