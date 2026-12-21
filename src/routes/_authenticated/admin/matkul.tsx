import { useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { CalendarPlus, Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";

import { courseStyle, EmptyState, PageHeader } from "@/components/kuliahku/bits";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { pageHead } from "@/lib/head";
import { newId, useStore } from "@/lib/store";
import { DAY_NAMES, type Course } from "@/lib/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/admin/matkul")({
  head: () => pageHead("Mata kuliah & jadwal", "Kelola mata kuliah dan jadwal pertemuan mingguan."),
  component: MatkulPage,
});

function MatkulPage() {
  const { data, update } = useStore();
  const [courseOpen, setCourseOpen] = useState(false);
  const [sessionFor, setSessionFor] = useState<Course | null>(null);
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [lecturer, setLecturer] = useState("");
  const [sks, setSks] = useState("3");
  const [day, setDay] = useState("1");
  const [start, setStart] = useState("08:00");
  const [end, setEnd] = useState("10:00");
  const [room, setRoom] = useState("");

  function addCourse(e: FormEvent) {
    e.preventDefault();
    if (!name.trim() || !code.trim()) {
      toast.error("Isi nama dan kode mata kuliah.");
      return;
    }
    update((d) => ({
      ...d,
      courses: [
        ...d.courses,
        {
          id: newId(),
          name: name.trim(),
          code: code.trim().toUpperCase(),
          lecturer: lecturer.trim() || "Belum ditentukan",
          sks: Math.min(6, Math.max(1, Number(sks) || 1)),
          color: (d.courses.length % 6) + 1,
        },
      ],
    }));
    toast.success("Mata kuliah ditambahkan");
    setName("");
    setCode("");
    setLecturer("");
    setCourseOpen(false);
  }

  function addSession(e: FormEvent) {
    e.preventDefault();
    if (!sessionFor) return;
    if (!start || !end || end <= start) {
      toast.error("Jam selesai harus setelah jam mulai.");
      return;
    }
    const courseId = sessionFor.id;
    update((d) => ({
      ...d,
      sessions: [...d.sessions, { id: newId(), courseId, day: Number(day), start, end, room: room.trim() || "Ruang belum ditentukan" }],
    }));
    toast.success("Jadwal ditambahkan");
    setRoom("");
    setSessionFor(null);
  }

  function removeCourse(c: Course) {
    update((d) => ({
      ...d,
      courses: d.courses.filter((x) => x.id !== c.id),
      sessions: d.sessions.filter((s) => s.courseId !== c.id),
      tasks: d.tasks.filter((t) => t.courseId !== c.id),
    }));
    toast.success(`${c.name} dihapus beserta jadwal dan tugasnya`);
  }

  return (
    <div>
      <PageHeader
        title="Mata kuliah & jadwal"
        subtitle="Jadwal di sini tampil di halaman Jadwal semua mahasiswa."
        action={
          <Button className="bg-hero text-primary-foreground shadow-soft hover:opacity-95" onClick={() => setCourseOpen(true)}>
            <Plus /> Tambah mata kuliah
          </Button>
        }
      />

      {data.courses.length === 0 ? <EmptyState title="Belum ada mata kuliah" /> : null}
      <div className="grid gap-4 md:grid-cols-2">
        {data.courses.map((c) => {
          const sessions = data.sessions
            .filter((s) => s.courseId === c.id)
            .sort((a, b) => a.day - b.day || a.start.localeCompare(b.start));
          return (
            <article key={c.id} className="rounded-3xl border bg-card p-5">
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
                <div className="min-w-0">
                  <span className={cn("inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold", courseStyle(c.color).chip)}>
                    {c.code} · {c.sks} SKS
                  </span>
                  <h2 className="mt-2 truncate text-lg font-semibold">{c.name}</h2>
                  <p className="truncate text-sm text-muted-foreground">{c.lecturer}</p>
                </div>
                <Button variant="ghost" size="icon-sm" className="text-destructive" aria-label={`Hapus ${c.name}`} onClick={() => removeCourse(c)}>
                  <Trash2 />
                </Button>
              </div>
              <ul className="mt-4 grid gap-1.5">
                {sessions.map((s) => (
                  <li key={s.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-xl bg-muted px-3 py-2 text-sm">
                    <span className="truncate">
                      <span className="font-semibold">{DAY_NAMES[s.day - 1]}</span> {s.start}–{s.end} · {s.room}
                    </span>
                    <button
                      className="grid size-6 place-items-center rounded-full text-muted-foreground hover:bg-card hover:text-destructive"
                      aria-label={`Hapus jadwal ${DAY_NAMES[s.day - 1]} ${s.start}`}
                      onClick={() => update((d) => ({ ...d, sessions: d.sessions.filter((x) => x.id !== s.id) }))}
                    >
                      <X className="size-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
              <Button variant="outline" size="sm" className="mt-3" onClick={() => setSessionFor(c)}>
                <CalendarPlus /> Tambah jadwal
              </Button>
            </article>
          );
        })}
      </div>

      <Dialog open={courseOpen} onOpenChange={setCourseOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Tambah mata kuliah</DialogTitle>
            <DialogDescription>Mata kuliah baru bisa langsung dipilih mahasiswa saat membuat tugas.</DialogDescription>
          </DialogHeader>
          <form onSubmit={addCourse} className="grid gap-4">
            <div className="grid gap-1.5">
              <Label htmlFor="c-name">Nama mata kuliah</Label>
              <Input id="c-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} />
            </div>
            <div className="grid grid-cols-[1fr_5rem] gap-4">
              <div className="grid gap-1.5">
                <Label htmlFor="c-code">Kode</Label>
                <Input id="c-code" value={code} onChange={(e) => setCode(e.target.value)} maxLength={10} placeholder="IF407" />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="c-sks">SKS</Label>
                <Input id="c-sks" type="number" min={1} max={6} value={sks} onChange={(e) => setSks(e.target.value)} />
              </div>
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="c-lect">Dosen pengampu</Label>
              <Input id="c-lect" value={lecturer} onChange={(e) => setLecturer(e.target.value)} maxLength={80} />
            </div>
            <DialogFooter>
              <Button type="button" variant="ghost" onClick={() => setCourseOpen(false)}>Batal</Button>
              <Button type="submit">Tambah</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={sessionFor !== null} onOpenChange={(o) => (o ? null : setSessionFor(null))}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Tambah jadwal</DialogTitle>
            <DialogDescription>{sessionFor?.name}</DialogDescription>
          </DialogHeader>
          <form onSubmit={addSession} className="grid gap-4">
            <div className="grid gap-1.5">
              <Label>Hari</Label>
              <Select value={day} onValueChange={setDay}>
                <SelectTrigger aria-label="Hari"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {DAY_NAMES.map((d, i) => (
                    <SelectItem key={d} value={String(i + 1)}>{d}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-1.5">
                <Label htmlFor="s-start">Mulai</Label>
                <Input id="s-start" type="time" value={start} onChange={(e) => setStart(e.target.value)} />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="s-end">Selesai</Label>
                <Input id="s-end" type="time" value={end} onChange={(e) => setEnd(e.target.value)} />
              </div>
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="s-room">Ruang</Label>
              <Input id="s-room" value={room} onChange={(e) => setRoom(e.target.value)} maxLength={60} />
            </div>
            <DialogFooter>
              <Button type="button" variant="ghost" onClick={() => setSessionFor(null)}>Batal</Button>
              <Button type="submit">Tambah jadwal</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
