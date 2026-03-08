"use client";

import { useEffect, useMemo, useState } from "react";

type Sale = {
  id: string;
  amount: number;
  status: string;
  saleDate: string;
};

function formatPrice(value: number) {
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
    maximumFractionDigits: 0,
  }).format(value);
}

export function SalesTable() {
  const [items, setItems] = useState<Sale[]>([]);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function load() {
      try {
        const response = await fetch("/api/sales");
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
          <h2 className="text-xl font-semibold text-slate-900">Ventas</h2>
          <p className="text-sm text-slate-500">Historial de ventas</p>
        </div>
        <span className="text-sm font-semibold text-slate-600">
          {rows.length} items
        </span>
      </div>

      <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
            <tr>
              <th className="px-4 py-3">Fecha</th>
              <th className="px-4 py-3">Estado</th>
              <th className="px-4 py-3 text-right">Monto</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {isLoading ? (
              <tr>
                <td className="px-4 py-4 text-slate-500" colSpan={3}>
                  Cargando...
                </td>
              </tr>
            ) : error ? (
              <tr>
                <td className="px-4 py-4 text-rose-600" colSpan={3}>
                  {error}
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td className="px-4 py-4 text-slate-500" colSpan={3}>
                  Sin ventas registradas.
                </td>
              </tr>
            ) : (
              rows.map((item) => (
                <tr key={item.id}>
                  <td className="px-4 py-4 text-slate-600">
                    {new Date(item.saleDate).toLocaleDateString("es-MX")}
                  </td>
                  <td className="px-4 py-4">
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase text-slate-600">
                      {item.status}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-right font-semibold text-slate-900">
                    {formatPrice(item.amount)}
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
