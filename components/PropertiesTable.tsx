"use client";

import Link from "next/link";

import { useEffect, useMemo, useState } from "react";

type Property = {
  id: string;
  title: string;
  status: string;
  price: number;
  address: string | null;
  lat: number | null;
  lng: number | null;
  operationType: string;
  propertyType: string;
  createdAt: string;
  images?: Array<{ isCover: boolean }>;
};

function formatPrice(value: number) {
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
    maximumFractionDigits: 0,
  }).format(value);
}

export function PropertiesTable() {
  const [items, setItems] = useState<Property[]>([]);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isDeletingId, setIsDeletingId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [operationFilter, setOperationFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [sortBy, setSortBy] = useState("price-desc");

  function toggleSort(base: string) {
    setSortBy((prev) => {
      const asc = `${base}-asc`;
      const desc = `${base}-desc`;
      if (prev === asc) {
        return desc;
      }
      if (prev === desc) {
        return asc;
      }
      return asc;
    });
  }

  function isActiveSort(base: string) {
    return sortBy.startsWith(`${base}-`);
  }

  function renderSortArrow(base: string) {
    if (!isActiveSort(base)) {
      return (
        <svg
          aria-hidden="true"
          className="h-3.5 w-3.5 text-slate-400"
          viewBox="0 0 20 20"
          fill="currentColor"
        >
          <path d="M10 3l4 5H6l4-5zm0 14l-4-5h8l-4 5z" />
        </svg>
      );
    }

    const isAsc = sortBy.endsWith("-asc");
    return (
      <svg
        aria-hidden="true"
        className="h-3.5 w-3.5 text-slate-900"
        viewBox="0 0 20 20"
        fill="currentColor"
      >
        {isAsc ? (
          <path d="M10 4l5 6H5l5-6z" />
        ) : (
          <path d="M10 16l-5-6h10l-5 6z" />
        )}
      </svg>
    );
  }

  useEffect(() => {
    let isMounted = true;

    async function load() {
      try {
        const response = await fetch("/api/properties");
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

  const statusOptions = useMemo(() => {
    return Array.from(new Set(items.map((item) => item.status))).sort();
  }, [items]);

  const operationOptions = useMemo(() => {
    return Array.from(new Set(items.map((item) => item.operationType))).sort();
  }, [items]);

  const typeOptions = useMemo(() => {
    return Array.from(new Set(items.map((item) => item.propertyType))).sort();
  }, [items]);

  const rows = useMemo(() => {
    const term = query.trim().toLowerCase();
    const filtered = items.filter((item) => {
      const matchesQuery = term
        ? [item.title, item.address ?? ""].some((value) =>
            value.toLowerCase().includes(term)
          )
        : true;
      const matchesStatus =
        statusFilter === "all" || item.status === statusFilter;
      const matchesOperation =
        operationFilter === "all" || item.operationType === operationFilter;
      const matchesType =
        typeFilter === "all" || item.propertyType === typeFilter;

      return matchesQuery && matchesStatus && matchesOperation && matchesType;
    });

    return filtered.sort((a, b) => {
      if (sortBy === "price-asc") {
        return a.price - b.price;
      }
      if (sortBy === "price-desc") {
        return b.price - a.price;
      }
      if (sortBy === "date-asc") {
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      }
      if (sortBy === "date-desc") {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
      if (sortBy === "title-asc") {
        return a.title.localeCompare(b.title);
      }
      if (sortBy === "title-desc") {
        return b.title.localeCompare(a.title);
      }
      if (sortBy === "operation-asc") {
        return a.operationType.localeCompare(b.operationType);
      }
      if (sortBy === "operation-desc") {
        return b.operationType.localeCompare(a.operationType);
      }
      if (sortBy === "type-asc") {
        return a.propertyType.localeCompare(b.propertyType);
      }
      if (sortBy === "type-desc") {
        return b.propertyType.localeCompare(a.propertyType);
      }
      if (sortBy === "status-asc") {
        return a.status.localeCompare(b.status);
      }
      if (sortBy === "status-desc") {
        return b.status.localeCompare(a.status);
      }
      if (sortBy === "location-asc") {
        const aHas = a.lat != null && a.lng != null ? 1 : 0;
        const bHas = b.lat != null && b.lng != null ? 1 : 0;
        return aHas - bHas;
      }
      if (sortBy === "location-desc") {
        const aHas = a.lat != null && a.lng != null ? 1 : 0;
        const bHas = b.lat != null && b.lng != null ? 1 : 0;
        return bHas - aHas;
      }
      return 0;
    });
  }, [items, operationFilter, query, sortBy, statusFilter, typeFilter]);

  async function handleDelete(id: string) {
    const confirmed = window.confirm(
      "Seguro que deseas eliminar esta propiedad?"
    );

    if (!confirmed) {
      return;
    }

    setIsDeletingId(id);
    setError("");

    try {
      const response = await fetch(`/api/properties/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.error?.message ?? "No se pudo eliminar");
      }

      setItems((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error inesperado");
    } finally {
      setIsDeletingId(null);
    }
  }

  return (
    <div className="rounded-3xl border border-slate-200/70 bg-white/90 p-6 shadow-sm">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">Propiedades</h2>
          <p className="text-sm text-slate-500">
            Lista de propiedades registradas
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-sm text-slate-600">
          <span className="font-semibold">{rows.length} items</span>
          <span className="text-slate-400">/</span>
          <span>{items.length} total</span>
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600 lg:flex-row lg:items-center">
        <input
          className="w-full rounded-full border border-slate-200 bg-white px-4 py-2 text-sm focus:border-slate-400 focus:outline-none lg:max-w-xs"
          placeholder="Buscar por titulo o direccion"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <select
          className="rounded-full border border-slate-200 bg-white px-4 py-2"
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
        >
          <option value="all">Todos los estados</option>
          {statusOptions.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
        <select
          className="rounded-full border border-slate-200 bg-white px-4 py-2"
          value={operationFilter}
          onChange={(event) => setOperationFilter(event.target.value)}
        >
          <option value="all">Todas las operaciones</option>
          {operationOptions.map((operation) => (
            <option key={operation} value={operation}>
              {operation}
            </option>
          ))}
        </select>
        <select
          className="rounded-full border border-slate-200 bg-white px-4 py-2"
          value={typeFilter}
          onChange={(event) => setTypeFilter(event.target.value)}
        >
          <option value="all">Todos los tipos</option>
          {typeOptions.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
        <select
          className="rounded-full border border-slate-200 bg-white px-4 py-2"
          value={sortBy}
          onChange={(event) => setSortBy(event.target.value)}
        >
          <option value="title-asc">Titulo (A-Z)</option>
          <option value="title-desc">Titulo (Z-A)</option>
          <option value="operation-asc">Operacion (A-Z)</option>
          <option value="operation-desc">Operacion (Z-A)</option>
          <option value="type-asc">Tipo (A-Z)</option>
          <option value="type-desc">Tipo (Z-A)</option>
          <option value="status-asc">Estado (A-Z)</option>
          <option value="status-desc">Estado (Z-A)</option>
          <option value="location-desc">Ubicacion (con mapa primero)</option>
          <option value="location-asc">Ubicacion (sin mapa primero)</option>
          <option value="price-desc">Precio (mayor a menor)</option>
          <option value="price-asc">Precio (menor a mayor)</option>
          <option value="date-desc">Fecha (reciente)</option>
          <option value="date-asc">Fecha (antigua)</option>
        </select>
        <button
          className="rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-slate-400 hover:text-slate-900"
          type="button"
          onClick={() => {
            setQuery("");
            setStatusFilter("all");
            setOperationFilter("all");
            setTypeFilter("all");
            setSortBy("price-desc");
          }}
        >
          Limpiar
        </button>
      </div>

      <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
            <tr>
              <th className="px-4 py-3">
                <button
                  className={`inline-flex items-center gap-1 ${
                    isActiveSort("title") ? "text-slate-900" : "text-slate-500"
                  }`}
                  type="button"
                  onClick={() => toggleSort("title")}
                >
                  Titulo
                  {renderSortArrow("title")}
                </button>
              </th>
              <th className="px-4 py-3">
                <button
                  className={`inline-flex items-center gap-1 ${
                    isActiveSort("operation")
                      ? "text-slate-900"
                      : "text-slate-500"
                  }`}
                  type="button"
                  onClick={() => toggleSort("operation")}
                >
                  Operacion
                  {renderSortArrow("operation")}
                </button>
              </th>
              <th className="px-4 py-3">
                <button
                  className={`inline-flex items-center gap-1 ${
                    isActiveSort("type") ? "text-slate-900" : "text-slate-500"
                  }`}
                  type="button"
                  onClick={() => toggleSort("type")}
                >
                  Tipo
                  {renderSortArrow("type")}
                </button>
              </th>
              <th className="px-4 py-3">
                <button
                  className={`inline-flex items-center gap-1 ${
                    isActiveSort("status")
                      ? "text-slate-900"
                      : "text-slate-500"
                  }`}
                  type="button"
                  onClick={() => toggleSort("status")}
                >
                  Estado
                  {renderSortArrow("status")}
                </button>
              </th>
              <th className="px-4 py-3">
                <button
                  className={`inline-flex items-center gap-1 ${
                    isActiveSort("location")
                      ? "text-slate-900"
                      : "text-slate-500"
                  }`}
                  type="button"
                  onClick={() => toggleSort("location")}
                >
                  Ubicacion
                  {renderSortArrow("location")}
                </button>
              </th>
              <th className="px-4 py-3">
                <button
                  className={`inline-flex items-center gap-1 ${
                    isActiveSort("date") ? "text-slate-900" : "text-slate-500"
                  }`}
                  type="button"
                  onClick={() => toggleSort("date")}
                >
                  Fecha
                  {renderSortArrow("date")}
                </button>
              </th>
              <th className="px-4 py-3 text-right">
                <button
                  className={`inline-flex items-center gap-1 ${
                    isActiveSort("price")
                      ? "text-slate-900"
                      : "text-slate-500"
                  }`}
                  type="button"
                  onClick={() => toggleSort("price")}
                >
                  Precio
                  {renderSortArrow("price")}
                </button>
              </th>
              <th className="px-4 py-3 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {isLoading ? (
              <tr>
                <td className="px-4 py-4 text-slate-500" colSpan={8}>
                  Cargando...
                </td>
              </tr>
            ) : error ? (
              <tr>
                <td className="px-4 py-4 text-rose-600" colSpan={8}>
                  {error}
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td className="px-4 py-4 text-slate-500" colSpan={8}>
                  Sin propiedades disponibles.
                </td>
              </tr>
            ) : (
              rows.map((item) => (
                (() => {
                  const imagesCount = item.images?.length ?? 0;
                  const hasCover = item.images?.some((image) => image.isCover);
                  const extraCount = Math.max(0, imagesCount - (hasCover ? 1 : 0));

                  return (
                <tr key={item.id}>
                  <td className="px-4 py-4">
                    <div className="font-semibold text-slate-900">
                      {item.title}
                    </div>
                    <p className="text-xs text-slate-500">
                      {item.address ?? "Sin direccion"}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase text-slate-500">
                      {hasCover ? (
                        <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-emerald-700">
                          {extraCount > 0
                            ? `Cover + ${extraCount} fotos`
                            : "Cover"}
                        </span>
                      ) : (
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-slate-500">
                          {imagesCount > 0
                            ? `Sin cover + ${imagesCount} fotos`
                            : "Sin cover"}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-4 capitalize text-slate-600">
                    {item.operationType}
                  </td>
                  <td className="px-4 py-4 capitalize text-slate-600">
                    {item.propertyType}
                  </td>
                  <td className="px-4 py-4">
                    {item.status.toLowerCase() === "disponible" ? (
                      <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold uppercase text-emerald-700">
                        {item.status}
                      </span>
                    ) : item.status.toLowerCase() === "vendido" ? (
                      <span className="rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold uppercase text-rose-700">
                        {item.status}
                      </span>
                    ) : (
                      <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold uppercase text-amber-700">
                        {item.status}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-4 text-slate-600">
                    {item.lat != null && item.lng != null ? (
                      <span
                        className="inline-flex items-center rounded-full px-3 py-1.5"
                        aria-label="Con mapa"
                        title="Con mapa"
                      >
                        <svg
                          aria-hidden="true"
                          className="h-5 w-5 text-[#0F9D58]"
                          viewBox="0 0 24 24"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path
                            d="M12 22s7-7.5 7-12a7 7 0 1 0-14 0c0 4.5 7 12 7 12z"
                            fill="currentColor"
                          />
                          <circle cx="12" cy="10" r="3" fill="white" />
                        </svg>
                        <span className="sr-only">Con mapa</span>
                      </span>
                    ) : (
                      <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase text-slate-500">
                        Sin mapa
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-4 text-slate-600">
                    {new Date(item.createdAt).toLocaleDateString("es-MX")}
                  </td>
                  <td className="px-4 py-4 text-right font-semibold text-slate-900">
                    {formatPrice(item.price)}
                  </td>
                  <td className="px-4 py-4 text-right">
                    <div className="flex flex-nowrap justify-end gap-2">
                      <Link
                        className="inline-flex items-center justify-center rounded-full border border-slate-200 p-2 text-slate-600 transition hover:border-slate-300 hover:text-slate-700"
                        href={`/properties/${item.id}/edit`}
                        aria-label="Editar"
                        title="Editar"
                      >
                        <svg
                          aria-hidden="true"
                          className="h-4 w-4"
                          viewBox="0 0 24 24"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path
                            d="M4 20h4l10.5-10.5-4-4L4 16v4z"
                            fill="currentColor"
                          />
                          <path
                            d="M14.5 5.5l4 4"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                          />
                        </svg>
                      </Link>
                      <button
                        className="inline-flex items-center justify-center rounded-full border border-rose-200 p-2 text-rose-600 transition hover:border-rose-300 hover:text-rose-700"
                        type="button"
                        onClick={() => handleDelete(item.id)}
                        disabled={isDeletingId === item.id}
                        aria-label="Eliminar"
                        title="Eliminar"
                      >
                        {isDeletingId === item.id ? (
                          <span className="text-[10px] font-semibold uppercase">
                            ...
                          </span>
                        ) : (
                          <svg
                            aria-hidden="true"
                            className="h-4 w-4"
                            viewBox="0 0 24 24"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                          >
                            <path
                              d="M9 3h6l1 2h4v2H4V5h4l1-2z"
                              fill="currentColor"
                            />
                            <path
                              d="M6 9v9a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V9"
                              stroke="currentColor"
                              strokeWidth="1.6"
                              strokeLinecap="round"
                            />
                            <path
                              d="M10 12v6m4-6v6"
                              stroke="currentColor"
                              strokeWidth="1.6"
                              strokeLinecap="round"
                            />
                          </svg>
                        )}
                      </button>
                    </div>
                  </td>
                </tr>
                  );
                })()
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
