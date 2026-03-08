"use client";

import { signOut } from "next-auth/react";

export function LogoutButton() {
  return (
    <button
      className="rounded-full border border-slate-300 px-5 py-2 text-sm font-semibold text-slate-700 transition hover:border-slate-400 hover:text-slate-900"
      type="button"
      onClick={() => signOut({ callbackUrl: "/login" })}
    >
      Cerrar sesion
    </button>
  );
}
