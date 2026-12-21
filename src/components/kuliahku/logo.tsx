import { cn } from "@/lib/utils";

export function Logo({ className, onDark = false }: { className?: string; onDark?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span
        className={cn(
          "grid size-9 shrink-0 place-items-center rounded-xl",
          onDark ? "bg-primary-foreground text-primary" : "bg-hero text-primary-foreground shadow-soft",
        )}
      >
        <svg viewBox="0 0 64 64" className="size-6" fill="currentColor" aria-hidden="true">
          <path d="M32 14 8 26l24 12 24-12-24-12Z" />
          <path d="M18 35v9c0 3.5 7 7 14 7s14-3.5 14-7v-9l-14 7-14-7Z" opacity=".8" />
          <rect x="53" y="26" width="3.5" height="16" rx="1.75" />
        </svg>
      </span>
      <span className="font-display text-xl font-bold tracking-tight">KuliahKu</span>
    </span>
  );
}
