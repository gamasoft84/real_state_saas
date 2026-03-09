import Link from "next/link";

import { auth } from "@/auth";
import { LogoutButton } from "@/components/LogoutButton";

export async function AppHeader() {
  const session = await auth();

  if (!session) {
    return null;
  }

  const role = session.user?.role;
  const isAdmin = role === "admin" || role === "superadmin";

  return (
    <header className="border-b border-[color:var(--stroke)] bg-[color:var(--panel)]/90 backdrop-blur">
      <div className="container flex flex-col gap-4 py-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-1">
          <Link
            className="text-lg font-semibold text-[color:var(--ink)]"
            href="/"
          >
            Gamasoft Real Estate SaaS
          </Link>
          <p className="text-xs text-[color:var(--muted)]">
            Panel inmobiliario
          </p>
        </div>
        <nav className="flex flex-wrap items-center gap-4 text-sm font-semibold text-[color:var(--muted)]">
          <Link className="hover:text-[color:var(--ink)]" href="/properties">
            Propiedades
          </Link>
          <Link className="hover:text-[color:var(--ink)]" href="/clients">
            Clientes
          </Link>
          <Link className="hover:text-[color:var(--ink)]" href="/sales">
            Ventas
          </Link>
          {isAdmin ? (
            <Link className="hover:text-[color:var(--ink)]" href="/settings/theme">
              Ajustes
            </Link>
          ) : null}
        </nav>
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[color:var(--accent)]">
            {session.user?.name ?? session.user?.email ?? "Usuario"}
          </span>
          <LogoutButton />
        </div>
      </div>
    </header>
  );
}
