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
      <div className="container flex flex-col gap-4 py-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-1">
          <Link className="text-lg font-semibold text-slate-900" href="/">
            Gamasoft Real Estate SaaS
          </Link>
          <p className="text-xs text-slate-500">Panel inmobiliario</p>
        </div>
        <nav className="flex flex-wrap items-center gap-4 text-sm font-semibold text-slate-600">
          <Link className="hover:text-slate-900" href="/properties">
            Propiedades
          </Link>
          <Link className="hover:text-slate-900" href="/clients">
            Clientes
          </Link>
          <Link className="hover:text-slate-900" href="/sales">
            Ventas
          </Link>
        </nav>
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
