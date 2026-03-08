import Link from "next/link";

import { auth } from "@/auth";
import { LogoutButton } from "@/components/LogoutButton";

export async function AppHeader() {
  const session = await auth();

  if (!session) {
    return null;
  }

  return (
    <header className="border-b border-slate-200/70 bg-white/80 backdrop-blur">
      <div className="container flex flex-col gap-4 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <Link className="text-lg font-semibold text-slate-900" href="/">
            Gamasoft Real Estate SaaS
          </Link>
          <p className="text-xs text-slate-500">Panel inmobiliario</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-amber-600">
            {session.user?.name ?? session.user?.email ?? "Usuario"}
          </span>
          <LogoutButton />
        </div>
      </div>
    </header>
  );
}
