import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { format } from "date-fns";
import { id as localeId } from "date-fns/locale";
import { MoreHorizontal, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { CourseChip, EmptyState, PageHeader, PriorityTag, UrgencyBadge } from "@/components/kuliahku/bits";
import { TaskDialog } from "@/components/kuliahku/task-dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useNow } from "@/hooks/use-now";
import { countdownLabel, getUrgency } from "@/lib/deadline";
import { pageHead } from "@/lib/head";
import { useMe, useStore } from "@/lib/store";
import { STATUS_LABEL, type Task, type TaskStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

interface TugasSearch {
  q?: string;
  matkul?: string;
}

export const Route = createFileRoute("/_authenticated/tugas")({
  validateSearch: (search: Record<string, unknown>): TugasSearch => {
    const out: TugasSearch = {};
    const q = search["q"];
    const matkul = search["matkul"];
    if (typeof q === "string" && q) out.q = q;
    if (typeof matkul === "string" && matkul) out.matkul = matkul;
    return out;
  },
  head: () => pageHead("Tugas", "Papan tugas kuliah: atur prioritas, status, dan tenggat setiap tugas."),
  component: TugasPage,
});

const COLUMNS: TaskStatus[] = ["todo", "doing", "done"];
const COLUMN_DOT: Record<TaskStatus, string> = {
  todo: "bg-muted-foreground",
  doing: "bg-warning",
  done: "bg-success",
};

function TugasPage() {
  const { data, update } = useStore();
  const me = useMe();
  const now = useNow();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);

  const q = search.q ?? "";
  const matkul = search.matkul ?? "semua";

  function setSearch(next: { q: string; matkul: string }) {
    const out: TugasSearch = {};
    if (next.q) out.q = next.q;
    if (next.matkul !== "semua") out.matkul = next.matkul;
    void navigate({ to: ".", search: () => out, replace: true });
  }

  const tasks = data.tasks
    .filter((t) => t.userId === me.id)
    .filter((t) => matkul === "semua" || t.courseId === matkul)
    .filter((t) => t.title.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => a.due.localeCompare(b.due));

  const setStatus = (taskId: string, status: TaskStatus) =>
    update((d) => ({ ...d, tasks: d.tasks.map((t) => (t.id === taskId ? { ...t, status } : t)) }));

  function remove(task: Task) {
    update((d) => ({ ...d, tasks: d.tasks.filter((t) => t.id !== task.id) }));
    toast.success("Tugas dihapus", {
      action: { label: "Urungkan", onClick: () => update((d) => ({ ...d, tasks: [task, ...d.tasks] })) },
    });
  }

  return (
    <div>
      <PageHeader
        title="Tugas"
        subtitle={`${tasks.filter((t) => t.status !== "done").length} tugas masih menunggu dikerjakan`}
        action={
          <Button
            className="bg-hero text-primary-foreground shadow-soft hover:opacity-95"
            onClick={() => {
              setEditing(null);
              setDialogOpen(true);
            }}
          >
            <Plus /> Tugas baru
          </Button>
        }
      />

      <div className="mb-5 grid gap-3 sm:grid-cols-[minmax(0,1fr)_14rem]">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => setSearch({ q: e.target.value, matkul })}
            placeholder="Cari tugas…"
            aria-label="Cari tugas"
            className="h-10 bg-card pl-9"
          />
        </div>
        <Select value={matkul} onValueChange={(v) => setSearch({ q, matkul: v })}>
          <SelectTrigger className="h-10 bg-card" aria-label="Saring mata kuliah">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="semua">Semua mata kuliah</SelectItem>
            {data.courses.map((c) => (
              <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {COLUMNS.map((col) => {
          const items = tasks.filter((t) => t.status === col);
          return (
            <section key={col} className="rounded-3xl bg-muted/60 p-3" aria-label={STATUS_LABEL[col]}>
              <div className="flex items-center gap-2 px-2 py-2">
                <span className={cn("size-2 rounded-full", COLUMN_DOT[col])} />
                <h2 className="text-sm font-semibold">{STATUS_LABEL[col]}</h2>
                <span className="ml-auto rounded-full bg-card px-2 py-0.5 text-xs font-semibold text-muted-foreground">
                  {items.length}
                </span>
              </div>
              <div className="grid gap-2.5">
                {items.length === 0 ? <EmptyState title="Kosong" /> : null}
                {items.map((t) => {
                  const u = getUrgency(t.due, t.status === "done", now);
                  return (
                    <article key={t.id} className="rounded-2xl border bg-card p-3.5">
                      <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-2.5">
                        <Checkbox
                          className="mt-0.5 rounded-full"
                          checked={t.status === "done"}
                          onCheckedChange={(v) => setStatus(t.id, v === true ? "done" : "todo")}
                          aria-label={`Tandai selesai: ${t.title}`}
                        />
                        <div className="min-w-0">
                          <h3 className={cn("font-sans text-sm leading-snug font-semibold tracking-normal", t.status === "done" && "text-muted-foreground line-through")}>
                            {t.title}
                          </h3>
                          {t.note ? <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{t.note}</p> : null}
                        </div>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon-xs" aria-label={`Menu tugas ${t.title}`}>
                              <MoreHorizontal />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="rounded-xl">
                            {COLUMNS.filter((c) => c !== t.status).map((c) => (
                              <DropdownMenuItem key={c} onSelect={() => setStatus(t.id, c)}>
                                Pindah ke “{STATUS_LABEL[c]}”
                              </DropdownMenuItem>
                            ))}
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              onSelect={() => {
                                setEditing(t);
                                setDialogOpen(true);
                              }}
                            >
                              <Pencil /> Ubah
                            </DropdownMenuItem>
                            <DropdownMenuItem className="text-destructive" onSelect={() => remove(t)}>
                              <Trash2 /> Hapus
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <CourseChip course={data.courses.find((c) => c.id === t.courseId)} />
                        <PriorityTag priority={t.priority} />
                      </div>
                      <div className="mt-3 flex items-center justify-between gap-2 border-t pt-2.5">
                        <span className="truncate text-xs text-muted-foreground">
                          {format(new Date(t.due), "EEE, d MMM · HH:mm", { locale: localeId })}
                        </span>
                        <UrgencyBadge urgency={u} {...(u === "selesai" ? {} : { label: countdownLabel(t.due, now) })} />
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      <TaskDialog open={dialogOpen} onOpenChange={setDialogOpen} task={editing} />
    </div>
  );
}
