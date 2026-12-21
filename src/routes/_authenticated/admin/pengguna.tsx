import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { EmptyState, initials, PageHeader } from "@/components/kuliahku/bits";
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
import { Switch } from "@/components/ui/switch";
import { pageHead } from "@/lib/head";
import { newId, useMe, useStore } from "@/lib/store";
import type { Role, User } from "@/lib/types";

export const Route = createFileRoute("/_authenticated/admin/pengguna")({
  head: () => pageHead("Kelola pengguna", "Tambah, ubah, dan nonaktifkan akun admin maupun mahasiswa."),
  component: PenggunaPage,
});

const DEFAULT_PASSWORD = "kuliah123";

function PenggunaPage() {
  const { data, update } = useStore();
  const me = useMe();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<User | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [nim, setNim] = useState("");
  const [prodi, setProdi] = useState("");
  const [semester, setSemester] = useState("1");
  const [role, setRole] = useState<Role>("mahasiswa");

  useEffect(() => {
    if (!open) return;
    setName(editing?.name ?? "");
    setEmail(editing?.email ?? "");
    setNim(editing?.nim ?? "");
    setProdi(editing?.prodi ?? "Teknik Informatika");
    setSemester(String(editing?.semester || 1));
    setRole(editing?.role ?? "mahasiswa");
  }, [open, editing]);

  const users = data.users.filter((u) => `${u.name} ${u.email} ${u.nim}`.toLowerCase().includes(q.toLowerCase()));

  function submit(e: FormEvent) {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    if (!name.trim() || !/^\S+@\S+\.\S+$/.test(cleanEmail)) {
      toast.error("Isi nama dan email yang benar.");
      return;
    }
    if (data.users.some((u) => u.email.toLowerCase() === cleanEmail && u.id !== editing?.id)) {
      toast.error("Email itu sudah dipakai akun lain.");
      return;
    }
    const next: User = {
      id: editing?.id ?? newId(),
      name: name.trim(),
      email: cleanEmail,
      password: editing?.password ?? DEFAULT_PASSWORD,
      role,
      nim: role === "admin" ? "-" : nim.trim() || "-",
      prodi: prodi.trim() || "-",
      semester: role === "admin" ? 0 : Math.min(14, Math.max(1, Number(semester) || 1)),
      active: editing?.active ?? true,
    };
    update((d) => ({
      ...d,
      users: editing ? d.users.map((u) => (u.id === editing.id ? next : u)) : [...d.users, next],
    }));
    toast.success(editing ? "Pengguna diperbarui" : `Pengguna ditambahkan. Kata sandi awal: ${DEFAULT_PASSWORD}`);
    setOpen(false);
  }

  const setActive = (uid: string, active: boolean) =>
    update((d) => ({ ...d, users: d.users.map((u) => (u.id === uid ? { ...u, active } : u)) }));

  function remove(u: User) {
    update((d) => ({
      ...d,
      users: d.users.filter((x) => x.id !== u.id),
      tasks: d.tasks.filter((t) => t.userId !== u.id),
      focus: d.focus.filter((f) => f.userId !== u.id),
    }));
    toast.success(`${u.name} dihapus`);
  }

  return (
    <div>
      <PageHeader
        title="Pengguna"
        subtitle={`${data.users.length} akun terdaftar`}
        action={
          <Button
            className="bg-hero text-primary-foreground shadow-soft hover:opacity-95"
            onClick={() => {
              setEditing(null);
              setOpen(true);
            }}
          >
            <Plus /> Tambah pengguna
          </Button>
        }
      />

      <div className="relative mb-4 max-w-sm">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari nama, email, atau NIM…" aria-label="Cari pengguna" className="h-10 bg-card pl-9" />
      </div>

      {users.length === 0 ? <EmptyState title="Pengguna tidak ditemukan" /> : null}
      <ul className="grid gap-2.5">
        {users.map((u) => (
          <li key={u.id} className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 rounded-2xl border bg-card p-3.5 sm:grid-cols-[auto_minmax(0,1fr)_auto]">
            <span className="grid size-11 place-items-center rounded-full bg-hero text-sm font-bold text-primary-foreground">
              {initials(u.name)}
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="truncate font-semibold">{u.name}</span>
                <span className={u.role === "admin" ? "shrink-0 rounded-full bg-primary/12 px-2 py-0.5 text-[11px] font-semibold text-primary" : "shrink-0 rounded-full bg-muted px-2 py-0.5 text-[11px] font-semibold text-muted-foreground"}>
                  {u.role === "admin" ? "Admin" : "Mahasiswa"}
                </span>
              </div>
              <div className="truncate text-sm text-muted-foreground">{u.email}</div>
              {u.role === "mahasiswa" ? (
                <div className="truncate text-xs text-muted-foreground">NIM {u.nim} · {u.prodi} · Semester {u.semester}</div>
              ) : null}
            </div>
            <div className="col-span-2 flex items-center justify-end gap-1 sm:col-span-1">
              <label className="mr-2 flex items-center gap-2 text-xs text-muted-foreground">
                {u.active ? "Aktif" : "Nonaktif"}
                <Switch checked={u.active} disabled={u.id === me.id} onCheckedChange={(v) => setActive(u.id, v)} aria-label={`Status aktif ${u.name}`} />
              </label>
              <Button variant="ghost" size="icon-sm" aria-label={`Ubah ${u.name}`} onClick={() => { setEditing(u); setOpen(true); }}>
                <Pencil />
              </Button>
              <Button variant="ghost" size="icon-sm" className="text-destructive" aria-label={`Hapus ${u.name}`} disabled={u.id === me.id} onClick={() => remove(u)}>
                <Trash2 />
              </Button>
            </div>
          </li>
        ))}
      </ul>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editing ? "Ubah pengguna" : "Tambah pengguna"}</DialogTitle>
            <DialogDescription>
              {editing ? "Perbarui data akun ini." : `Akun baru memakai kata sandi awal “${DEFAULT_PASSWORD}”.`}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={submit} className="grid gap-4">
            <div className="grid gap-1.5">
              <Label htmlFor="u-name">Nama lengkap</Label>
              <Input id="u-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="u-email">Email</Label>
              <Input id="u-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={120} />
            </div>
            <div className="grid gap-1.5">
              <Label>Peran</Label>
              <Select value={role} onValueChange={(v) => setRole(v as Role)} disabled={editing?.id === me.id}>
                <SelectTrigger aria-label="Peran"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="mahasiswa">Mahasiswa</SelectItem>
                  <SelectItem value="admin">Admin</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {role === "mahasiswa" ? (
              <div className="grid gap-4 sm:grid-cols-[1fr_1fr_5rem]">
                <div className="grid gap-1.5">
                  <Label htmlFor="u-nim">NIM</Label>
                  <Input id="u-nim" value={nim} onChange={(e) => setNim(e.target.value)} maxLength={20} />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="u-prodi">Program studi</Label>
                  <Input id="u-prodi" value={prodi} onChange={(e) => setProdi(e.target.value)} maxLength={60} />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="u-sem">Semester</Label>
                  <Input id="u-sem" type="number" min={1} max={14} value={semester} onChange={(e) => setSemester(e.target.value)} />
                </div>
              </div>
            ) : null}
            <DialogFooter>
              <Button type="button" variant="ghost" onClick={() => setOpen(false)}>Batal</Button>
              <Button type="submit">{editing ? "Simpan perubahan" : "Tambah pengguna"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
