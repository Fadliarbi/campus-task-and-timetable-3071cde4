import type { ReactNode } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  Bell,
  BookOpen,
  CalendarDays,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Moon,
  RotateCcw,
  Sun,
  Timer,
  AlarmClock,
  Users,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useNow } from "@/hooks/use-now";
import { countdownLabel, getUrgency } from "@/lib/deadline";
import { useMe, useStore } from "@/lib/store";

import { initials, UrgencyBadge } from "./bits";
import { Logo } from "./logo";

const STUDENT_NAV = [
  { to: "/dashboard", label: "Beranda", icon: LayoutDashboard },
  { to: "/tugas", label: "Tugas", icon: ClipboardList },
  { to: "/jadwal", label: "Jadwal", icon: CalendarDays },
  { to: "/pengingat", label: "Pengingat", icon: AlarmClock },
  { to: "/fokus", label: "Fokus", icon: Timer },
] as const;

const ADMIN_NAV = [
  { to: "/admin", label: "Ringkasan", icon: LayoutDashboard },
  { to: "/admin/pengguna", label: "Pengguna", icon: Users },
  { to: "/admin/matkul", label: "Mata kuliah", icon: BookOpen },
  { to: "/admin/pengumuman", label: "Pengumuman", icon: Megaphone },
] as const;

function Reminders() {
  const { data } = useStore();
  const me = useMe();
  const now = useNow();
  const items = data.tasks
    .filter((t) => t.userId === me.id && t.remind && t.status !== "done")
    .map((t) => ({ task: t, urgency: getUrgency(t.due, false, now) }))
    .filter((x) => x.urgency !== "aman")
    .sort((a, b) => a.task.due.localeCompare(b.task.due));

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative rounded-full" aria-label="Pengingat deadline">
          <Bell />
          {items.length > 0 ? (
            <span className="absolute -top-0.5 -right-0.5 grid min-w-4.5 place-items-center rounded-full bg-destructive px-1 text-[10px] font-bold text-destructive-foreground">
              {items.length}
            </span>
          ) : null}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 rounded-2xl p-0">
        <div className="border-b px-4 py-3 font-semibold">Pengingat deadline</div>
        <div className="max-h-80 overflow-y-auto p-2">
          {items.length === 0 ? (
            <p className="px-2 py-6 text-center text-sm text-muted-foreground">
              Tidak ada deadline mendesak. Santai dulu!
            </p>
          ) : (
            items.map(({ task, urgency }) => (
              <Link
                key={task.id}
                to="/pengingat"
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-xl px-2 py-2 hover:bg-accent"
              >
                <div className="min-w-0">
                  <div className="truncate text-sm font-medium">{task.title}</div>
                  <div className="text-xs text-muted-foreground">{countdownLabel(task.due, now)}</div>
                </div>
                <UrgencyBadge urgency={urgency} />
              </Link>
            ))
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const { theme, toggleTheme, logout, resetDemo } = useStore();
  const me = useMe();
  const navigate = useNavigate();
  const nav = me.role === "admin" ? ADMIN_NAV : STUDENT_NAV;

  function signOut() {
    logout();
    void navigate({ to: "/" });
  }

  const linkBase =
    "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground";
  const linkActive = "bg-primary text-primary-foreground shadow-soft hover:bg-primary hover:text-primary-foreground";

  return (
    <div className="min-h-screen bg-background">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r bg-sidebar p-5 lg:flex">
        <Logo />
        <div className="mt-8 mb-2 px-3 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
          {me.role === "admin" ? "Panel admin" : "Menu"}
        </div>
        <nav className="grid gap-1">
          {nav.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              activeOptions={{ exact: item.to === "/admin" }}
              className={linkBase}
              activeProps={{ className: linkActive }}
            >
              <item.icon className="size-4.5 shrink-0" />
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="mt-auto rounded-2xl bg-accent p-4 text-sm text-accent-foreground">
          <div className="font-semibold">Mode demo</div>
          <p className="mt-1 text-xs opacity-80">Perubahan tersimpan di perangkat ini saja.</p>
          <Button
            variant="outline"
            size="sm"
            className="mt-3 w-full"
            onClick={() => {
              resetDemo();
              toast.success("Data contoh dikembalikan");
            }}
          >
            <RotateCcw /> Reset data contoh
          </Button>
        </div>
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b bg-background/85 px-4 backdrop-blur-md sm:px-8">
          <div className="lg:hidden">
            <Logo />
          </div>
          <div className="hidden text-sm text-muted-foreground lg:block">
            {me.role === "admin" ? "Masuk sebagai admin" : `${me.prodi} · Semester ${me.semester}`}
          </div>
          <div className="flex items-center gap-1">
            {me.role === "mahasiswa" ? <Reminders /> : null}
            <Button variant="ghost" size="icon" className="rounded-full" onClick={toggleTheme} aria-label="Ganti tema">
              {theme === "dark" ? <Sun /> : <Moon />}
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  className="ml-1 grid size-9 place-items-center rounded-full bg-hero text-xs font-bold text-primary-foreground"
                  aria-label="Menu akun"
                >
                  {initials(me.name)}
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 rounded-xl">
                <DropdownMenuLabel>
                  <div className="truncate">{me.name}</div>
                  <div className="truncate text-xs font-normal text-muted-foreground">{me.email}</div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  className="lg:hidden"
                  onSelect={() => {
                    resetDemo();
                    toast.success("Data contoh dikembalikan");
                  }}
                >
                  <RotateCcw /> Reset data contoh
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={signOut}>
                  <LogOut /> Keluar
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <main className="mx-auto max-w-6xl px-4 pt-6 pb-28 sm:px-8 sm:pt-8 lg:pb-12">{children}</main>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-30 flex border-t bg-card/95 backdrop-blur-md lg:hidden">
        {nav.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            activeOptions={{ exact: item.to === "/admin" }}
            className="flex min-w-0 flex-1 flex-col items-center gap-1 px-1 py-2.5 text-[11px] font-medium text-muted-foreground"
            activeProps={{ className: "text-primary" }}
          >
            <item.icon className="size-5" />
            <span className="max-w-full truncate">{item.label}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
}
