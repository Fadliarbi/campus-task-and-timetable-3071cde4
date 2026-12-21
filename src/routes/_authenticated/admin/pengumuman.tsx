import { useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { format } from "date-fns";
import { id as localeId } from "date-fns/locale";
import { Pin, PinOff, Send, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { EmptyState, PageHeader, Panel } from "@/components/kuliahku/bits";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { pageHead } from "@/lib/head";
import { newId, useStore } from "@/lib/store";

export const Route = createFileRoute("/_authenticated/admin/pengumuman")({
  head: () => pageHead("Pengumuman", "Kirim pengumuman kampus yang tampil di beranda mahasiswa."),
  component: PengumumanPage,
});

function PengumumanPage() {
  const { data, update } = useStore();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!title.trim() || !body.trim()) {
      toast.error("Isi judul dan isi pengumuman.");
      return;
    }
    update((d) => ({
      ...d,
      announcements: [
        { id: newId(), title: title.trim(), body: body.trim(), date: new Date().toISOString(), pinned: false },
        ...d.announcements,
      ],
    }));
    setTitle("");
    setBody("");
    toast.success("Pengumuman terkirim ke semua mahasiswa");
  }

  const list = [...data.announcements].sort(
    (a, b) => Number(b.pinned) - Number(a.pinned) || b.date.localeCompare(a.date),
  );

  return (
    <div>
      <PageHeader title="Pengumuman" subtitle="Tiga pengumuman teratas tampil di beranda mahasiswa." />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
        <Panel title="Tulis pengumuman" className="self-start">
          <form onSubmit={submit} className="grid gap-4">
            <div className="grid gap-1.5">
              <Label htmlFor="a-title">Judul</Label>
              <Input id="a-title" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={100} />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="a-body">Isi pengumuman</Label>
              <Textarea id="a-body" rows={5} value={body} onChange={(e) => setBody(e.target.value)} maxLength={600} />
            </div>
            <Button type="submit" className="bg-hero text-primary-foreground shadow-soft hover:opacity-95">
              <Send /> Kirim pengumuman
            </Button>
          </form>
        </Panel>

        <div className="grid gap-3 self-start">
          {list.length === 0 ? <EmptyState title="Belum ada pengumuman" /> : null}
          {list.map((a) => (
            <article key={a.id} className="rounded-2xl border bg-card p-4">
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    {a.pinned ? <span className="shrink-0 rounded-full bg-primary/12 px-2 py-0.5 text-[11px] font-semibold text-primary">Disematkan</span> : null}
                    <span className="text-xs text-muted-foreground">{format(new Date(a.date), "d MMM yyyy · HH:mm", { locale: localeId })}</span>
                  </div>
                  <h2 className="mt-1 font-sans text-base font-semibold tracking-normal">{a.title}</h2>
                  <p className="mt-1 text-sm text-muted-foreground">{a.body}</p>
                </div>
                <div className="flex">
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={a.pinned ? `Lepas sematan ${a.title}` : `Sematkan ${a.title}`}
                    onClick={() => update((d) => ({ ...d, announcements: d.announcements.map((x) => (x.id === a.id ? { ...x, pinned: !x.pinned } : x)) }))}
                  >
                    {a.pinned ? <PinOff /> : <Pin />}
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    className="text-destructive"
                    aria-label={`Hapus ${a.title}`}
                    onClick={() => update((d) => ({ ...d, announcements: d.announcements.filter((x) => x.id !== a.id) }))}
                  >
                    <Trash2 />
                  </Button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
