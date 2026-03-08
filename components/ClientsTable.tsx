"use client";

import { useEffect, useMemo, useState } from "react";

type Client = {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  leadStatus: string;
};

export function ClientsTable() {
  const [items, setItems] = useState<Client[]>([]);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function load() {
      try {
        const response = await fetch("/api/clients");
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data?.error?.message ?? "No se pudo cargar");
        }

        if (isMounted) {
          setItems(data ?? []);
        }
      } catch (err) {
        if (isMounted) {
          setError(err instanceof Error ? err.message : "Error inesperado");
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    load();

    return () => {
      isMounted = false;
    };
  }, []);

  const rows = useMemo(() => items, [items]);

  return (
    <div className="rounded-3xl border border-slate-200/70 bg-white/90 p-6 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">Clientes</h2>
          <p className="text-sm text-slate-500">Prospectos y clientes activos</p>
        </div>
        <span className="text-sm font-semibold text-slate-600">
          {rows.length} items
        </span>
      </div>

      <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
            <tr>
              <th className="px-4 py-3">Nombre</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Telefono</th>
              <th className="px-4 py-3">Lead</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {isLoading ? (
              <tr>
                <td className="px-4 py-4 text-slate-500" colSpan={4}>
                  Cargando...
                </td>
              </tr>
            ) : error ? (
              <tr>
                <td className="px-4 py-4 text-rose-600" colSpan={4}>
                  {error}
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td className="px-4 py-4 text-slate-500" colSpan={4}>
                  Sin clientes disponibles.
                </td>
              </tr>
            ) : (
              rows.map((item) => (
                <tr key={item.id}>
                  <td className="px-4 py-4 font-semibold text-slate-900">
                    {item.name}
                  </td>
                  <td className="px-4 py-4 text-slate-600">
                    {item.email ?? "-"}
                  </td>
                  <td className="px-4 py-4 text-slate-600">
                    {item.phone ?? "-"}
                  </td>
                  <td className="px-4 py-4">
                    <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold uppercase text-emerald-700">
                      {item.leadStatus}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
