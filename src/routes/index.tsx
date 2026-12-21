import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { AlarmClock, CalendarDays, ClipboardList, GraduationCap, ShieldCheck } from "lucide-react";

import { Logo } from "@/components/kuliahku/logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { pageHead } from "@/lib/head";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/")({
  head: () =>
    pageHead(
      "Masuk",
      "KuliahKu membantu mahasiswa mengatur tugas, jadwal kuliah, dan pengingat deadline dalam satu tempat.",
    ),
  component: LoginPage,
});

const FEATURES = [
  { icon: ClipboardList, title: "Manajemen tugas", text: "Papan tugas per mata kuliah lengkap dengan prioritas." },
  { icon: CalendarDays, title: "Jadwal kuliah", text: "Lihat kelas mingguan beserta ruang dan dosennya." },
  { icon: AlarmClock, title: "Pengingat deadline", text: "Hitung mundur otomatis agar tidak ada yang terlewat." },
];

const DEMO = {
  mahasiswa: { email: "fadli@kuliahku.id", password: "mahasiswa123" },
  admin: { email: "admin@kuliahku.id", password: "admin123" },
};

function LoginPage() {
  const { ready, user, login } = useStore();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (ready && user) void navigate({ to: user.role === "admin" ? "/admin" : "/dashboard" });
  }, [ready, user, navigate]);

  function attempt(e: string, p: string) {
    setError(login(e, p));
  }

  function submit(ev: FormEvent) {
    ev.preventDefault();
    attempt(email, password);
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-[1.1fr_1fr]">
      <section className="relative hidden overflow-hidden bg-hero p-12 text-primary-foreground lg:flex lg:flex-col">
        <div className="pointer-events-none absolute -top-24 -right-24 size-96 rounded-full bg-primary-foreground/10" />
        <div className="pointer-events-none absolute -bottom-32 -left-20 size-112 rounded-full bg-primary-foreground/10" />
        <Logo onDark />
        <div className="relative my-auto max-w-lg">
          <h1 className="text-5xl leading-[1.05] font-bold xl:text-6xl">
            Kuliah lebih rapi, deadline tak lagi terlewat.
          </h1>
          <p className="mt-5 text-lg opacity-90">
            Satu tempat untuk tugas, jadwal kuliah, dan pengingat deadline kamu.
          </p>
          <ul className="mt-10 grid gap-4">
            {FEATURES.map((f) => (
              <li key={f.title} className="flex items-start gap-4 rounded-2xl bg-primary-foreground/12 p-4 backdrop-blur-sm">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary-foreground text-primary">
                  <f.icon className="size-5" />
                </span>
                <div>
                  <div className="font-semibold">{f.title}</div>
                  <div className="text-sm opacity-85">{f.text}</div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="flex items-center justify-center px-5 py-10 sm:px-10">
        <div className="w-full max-w-sm">
          <div className="lg:hidden">
            <Logo />
          </div>
          <h2 className="mt-8 text-3xl font-bold lg:mt-0">Selamat datang kembali</h2>
          <p className="mt-2 text-sm text-muted-foreground">Masuk untuk melihat tugas dan jadwal kuliahmu.</p>

          <form onSubmit={submit} className="mt-8 grid gap-4">
            <div className="grid gap-1.5">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nama@kuliahku.id" className="h-11" />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="password">Kata sandi</Label>
              <Input id="password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className="h-11" />
            </div>
            {error ? <p role="alert" className="text-sm font-medium text-destructive">{error}</p> : null}
            <Button type="submit" className="h-11 bg-hero text-primary-foreground shadow-soft hover:opacity-95" disabled={!ready}>
              Masuk
            </Button>
          </form>

          <div className="my-7 flex items-center gap-3 text-xs text-muted-foreground">
            <span className="h-px flex-1 bg-border" />
            atau coba akun demo
            <span className="h-px flex-1 bg-border" />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <Button variant="outline" className="h-auto justify-start gap-3 rounded-2xl p-3 text-left" disabled={!ready} onClick={() => attempt(DEMO.mahasiswa.email, DEMO.mahasiswa.password)}>
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-accent text-accent-foreground"><GraduationCap /></span>
              <span className="min-w-0">
                <span className="block font-semibold">Mahasiswa</span>
                <span className="block truncate text-xs font-normal text-muted-foreground">Masuk sebagai Fadli</span>
              </span>
            </Button>
            <Button variant="outline" className="h-auto justify-start gap-3 rounded-2xl p-3 text-left" disabled={!ready} onClick={() => attempt(DEMO.admin.email, DEMO.admin.password)}>
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-accent text-accent-foreground"><ShieldCheck /></span>
              <span className="min-w-0">
                <span className="block font-semibold">Admin</span>
                <span className="block truncate text-xs font-normal text-muted-foreground">Masuk sebagai Bu Ratna</span>
              </span>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
