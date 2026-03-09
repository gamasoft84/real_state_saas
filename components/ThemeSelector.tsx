"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { THEMES, type ThemeKey } from "@/lib/themes";

export function ThemeSelector({
  initialTheme,
}: {
  initialTheme: ThemeKey;
}) {
  const router = useRouter();
  const [selected, setSelected] = useState<ThemeKey>(initialTheme);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleSave() {
    setIsSaving(true);
    setError("");

    try {
      const response = await fetch("/api/company/theme", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ theme: selected }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.error?.message ?? "No se pudo guardar");
      }

      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error inesperado");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="rounded-3xl border border-[color:var(--stroke)] bg-[color:var(--panel)]/95 p-6 shadow-sm">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-[color:var(--ink)]">
            Tema de la empresa
          </h2>
          <p className="text-sm text-[color:var(--muted)]">
            Selecciona una paleta. Se aplica a todo el sitio.
          </p>
        </div>
        <button
          className="rounded-full bg-[color:var(--accent)] px-5 py-2 text-sm font-semibold text-black shadow-sm transition hover:bg-[color:var(--accent-strong)]"
          type="button"
          onClick={handleSave}
          disabled={isSaving}
        >
          {isSaving ? "Guardando..." : "Guardar tema"}
        </button>
      </div>

      {error ? (
        <p className="mt-4 rounded-2xl bg-[#2b1f2f]/50 px-4 py-3 text-sm text-[#f7d6d6]">
          {error}
        </p>
      ) : null}

      <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {THEMES.map((theme) => {
          const isActive = theme.key === selected;

          return (
            <button
              key={theme.key}
              type="button"
              className={`rounded-3xl border p-4 text-left transition ${
                isActive
                  ? "border-[color:var(--accent)]"
                  : "border-[color:var(--stroke)]"
              }`}
              style={{
                backgroundImage: theme.publicBg,
                color: theme.vars["--ink"],
              }}
              onClick={() => setSelected(theme.key)}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold uppercase tracking-[0.18em]">
                  {theme.label}
                </span>
                {isActive ? (
                  <span className="rounded-full bg-black/30 px-2 py-1 text-[10px] font-semibold uppercase">
                    Activo
                  </span>
                ) : null}
              </div>
              <div className="mt-4 flex items-center gap-2">
                <span
                  className="h-6 w-6 rounded-full"
                  style={{ backgroundColor: theme.vars["--accent"] }}
                />
                <span
                  className="h-6 w-6 rounded-full"
                  style={{ backgroundColor: theme.vars["--accent-2"] }}
                />
                <span
                  className="h-6 w-6 rounded-full"
                  style={{ backgroundColor: theme.vars["--panel-strong"] }}
                />
                <span
                  className="h-6 w-6 rounded-full"
                  style={{ backgroundColor: theme.vars["--ink"] }}
                />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
