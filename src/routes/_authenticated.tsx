import { useEffect } from "react";
import { createFileRoute, Outlet, useLocation, useNavigate } from "@tanstack/react-router";

import { AppShell } from "@/components/kuliahku/app-shell";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/_authenticated")({
  component: SignedInLayout,
});

// Demo sign-in lives in the browser, so the gate runs here instead of beforeLoad.
function SignedInLayout() {
  const { ready, user } = useStore();
  const navigate = useNavigate();
  const pathname = useLocation({ select: (l) => l.pathname });
  const onAdminPage = pathname.startsWith("/admin");
  const wrongArea = user ? (user.role === "admin") !== onAdminPage : false;

  useEffect(() => {
    if (!ready) return;
    if (!user) void navigate({ to: "/" });
    else if (wrongArea) void navigate({ to: user.role === "admin" ? "/admin" : "/dashboard" });
  }, [ready, user, wrongArea, navigate]);

  if (!ready || !user || wrongArea) {
    return (
      <div className="grid min-h-screen place-items-center bg-background">
        <div className="size-10 animate-spin rounded-full border-4 border-muted border-t-primary" role="status" aria-label="Memuat" />
      </div>
    );
  }

  return (
    <AppShell>
      <Outlet />
    </AppShell>
  );
}
