import type { ReactNode } from "react";

import { cn } from "@/lib/utils";
import { URGENCY_LABEL, type Urgency } from "@/lib/deadline";
import { PRIORITY_LABEL, type Course, type Priority } from "@/lib/types";

interface CourseStyle {
  chip: string;
  block: string;
  dot: string;
}

const FALLBACK: CourseStyle = {
  chip: "bg-course-1/12 text-course-1",
  block: "bg-course-1/12 border-course-1/35 text-course-1",
  dot: "bg-course-1",
};

const COURSE_STYLES: Record<number, CourseStyle> = {
  1: FALLBACK,
  2: { chip: "bg-course-2/12 text-course-2", block: "bg-course-2/12 border-course-2/35 text-course-2", dot: "bg-course-2" },
  3: { chip: "bg-course-3/12 text-course-3", block: "bg-course-3/12 border-course-3/35 text-course-3", dot: "bg-course-3" },
  4: { chip: "bg-course-4/12 text-course-4", block: "bg-course-4/12 border-course-4/35 text-course-4", dot: "bg-course-4" },
  5: { chip: "bg-course-5/12 text-course-5", block: "bg-course-5/12 border-course-5/35 text-course-5", dot: "bg-course-5" },
  6: { chip: "bg-course-6/12 text-course-6", block: "bg-course-6/12 border-course-6/35 text-course-6", dot: "bg-course-6" },
};

export function courseStyle(color: number | undefined): CourseStyle {
  return COURSE_STYLES[color ?? 1] ?? FALLBACK;
}

export function CourseChip({ course, className }: { course: Course | undefined; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex max-w-full items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold",
        courseStyle(course?.color).chip,
        className,
      )}
    >
      <span className={cn("size-1.5 shrink-0 rounded-full", courseStyle(course?.color).dot)} />
      <span className="truncate">{course?.name ?? "Tanpa mata kuliah"}</span>
    </span>
  );
}

const URGENCY_CLASS: Record<Urgency, string> = {
  selesai: "bg-success/12 text-success",
  terlambat: "bg-destructive/12 text-destructive",
  "hari-ini": "bg-warning/15 text-warning",
  segera: "bg-primary/12 text-primary",
  aman: "bg-muted text-muted-foreground",
};

export function UrgencyBadge({ urgency, label }: { urgency: Urgency; label?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap",
        URGENCY_CLASS[urgency],
      )}
    >
      {label ?? URGENCY_LABEL[urgency]}
    </span>
  );
}

const PRIORITY_CLASS: Record<Priority, string> = {
  tinggi: "text-destructive",
  sedang: "text-warning",
  rendah: "text-muted-foreground",
};

export function PriorityTag({ priority }: { priority: Priority }) {
  return (
    <span className={cn("inline-flex items-center gap-1 text-xs font-medium", PRIORITY_CLASS[priority])}>
      <span className="size-1.5 rounded-full bg-current" />
      {PRIORITY_LABEL[priority]}
    </span>
  );
}

export function PageHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-3xl font-bold sm:text-4xl">{title}</h1>
        {subtitle ? <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p> : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

export function Panel({
  title,
  action,
  children,
  className,
}: {
  title?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("rounded-3xl border bg-card p-5 sm:p-6", className)}>
      {title ? (
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="min-w-0 truncate text-lg font-semibold">{title}</h2>
          {action}
        </div>
      ) : null}
      {children}
    </section>
  );
}

export function StatCard({
  label,
  value,
  hint,
  icon,
  highlight = false,
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon: ReactNode;
  highlight?: boolean;
}) {
  return (
    <div
      className={cn(
        "rounded-3xl border p-5",
        highlight ? "border-transparent bg-hero text-primary-foreground shadow-soft" : "bg-card",
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className={cn("text-sm font-medium", highlight ? "opacity-90" : "text-muted-foreground")}>
          {label}
        </span>
        <span
          className={cn(
            "grid size-9 shrink-0 place-items-center rounded-xl [&_svg]:size-4",
            highlight ? "bg-primary-foreground/20" : "bg-accent text-accent-foreground",
          )}
        >
          {icon}
        </span>
      </div>
      <div className="mt-3 font-display text-4xl font-bold">{value}</div>
      {hint ? (
        <div className={cn("mt-1 text-xs", highlight ? "opacity-85" : "text-muted-foreground")}>{hint}</div>
      ) : null}
    </div>
  );
}

export function EmptyState({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="rounded-2xl border border-dashed px-4 py-8 text-center">
      <p className="font-medium">{title}</p>
      {hint ? <p className="mt-1 text-sm text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

export function initials(name: string) {
  return name
    .split(" ")
    .slice(0, 2)
    .map((p) => p.charAt(0).toUpperCase())
    .join("");
}

export function ProgressRing({ value, size = 120 }: { value: number; size?: number }) {
  const r = 44;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(100, value));
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" className="size-full -rotate-90">
        <circle cx="50" cy="50" r={r} fill="none" strokeWidth="10" className="stroke-muted" />
        <circle
          cx="50"
          cy="50"
          r={r}
          fill="none"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c - (pct / 100) * c}
          className="stroke-primary transition-[stroke-dashoffset] duration-500"
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center font-display text-2xl font-bold">
        {Math.round(pct)}%
      </div>
    </div>
  );
}
