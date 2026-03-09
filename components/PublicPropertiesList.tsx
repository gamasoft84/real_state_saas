"use client";

import { useMemo, useState } from "react";

import { PublicCarousel } from "@/components/PublicCarousel";
import { PublicMapSection } from "@/components/PublicMapSection";

type PublicImage = {
  url: string;
  isCover: boolean;
};

type PublicProperty = {
  id: string;
  title: string;
  address: string | null;
  price: number;
  areaM2: number | null;
  amenities: string[];
  lat: number | null;
  lng: number | null;
  status: string;
  operationType: string;
  propertyType: string;
  whatsappNumber: string | null;
  images: PublicImage[];
};

function formatPrice(value: number) {
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
    maximumFractionDigits: 0,
  }).format(value);
}

export function PublicPropertiesList({
  items,
  apiKey,
  whatsappNumber,
}: {
  items: PublicProperty[];
  apiKey?: string;
  whatsappNumber?: string | null;
}) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [operationFilter, setOperationFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");

  const statusOptions = useMemo(() => {
    return Array.from(new Set(items.map((item) => item.status))).sort();
  }, [items]);

  const operationOptions = useMemo(() => {
    return Array.from(new Set(items.map((item) => item.operationType))).sort();
  }, [items]);

  const typeOptions = useMemo(() => {
    return Array.from(new Set(items.map((item) => item.propertyType))).sort();
  }, [items]);

  const filteredItems = useMemo(() => {
    const term = query.trim().toLowerCase();
    return items.filter((item) => {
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
  }, [items, operationFilter, query, statusFilter, typeFilter]);

  const mapItems = useMemo(() => {
    return filteredItems
      .filter((item) => item.lat != null && item.lng != null)
      .map((item) => ({
        id: item.id,
        title: item.title,
        lat: item.lat as number,
        lng: item.lng as number,
      }));
  }, [filteredItems]);

  return (
    <div className="grid gap-10">
      <section className="rounded-3xl border border-[color:var(--stroke)] bg-[color:var(--panel)]/95 p-5 shadow-sm">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-[color:var(--ink)]">
              Buscar propiedades
            </h2>
            <p className="text-sm text-[color:var(--muted)]">
              Filtra por tipo, operacion o estado.
            </p>
          </div>
          <div className="text-sm font-semibold text-[color:var(--muted)]">
            {filteredItems.length} resultados
          </div>
        </div>
        <div className="mt-4 flex flex-col gap-3 rounded-2xl border border-[color:var(--stroke)] bg-[color:var(--panel-strong)]/85 p-4 text-sm text-[color:var(--muted)] lg:flex-row lg:items-center">
          <input
            className="w-full rounded-full border border-[color:var(--stroke)] bg-[#0b090d] px-4 py-2 text-sm text-[color:var(--ink)] placeholder:text-[color:var(--muted)] focus:border-[color:var(--accent)] focus:outline-none lg:max-w-xs"
            placeholder="Buscar por titulo o direccion"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <select
            className="rounded-full border border-[color:var(--stroke)] bg-[#0b090d] px-4 py-2 text-[color:var(--ink)]"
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
            className="rounded-full border border-[color:var(--stroke)] bg-[#0b090d] px-4 py-2 text-[color:var(--ink)]"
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
            className="rounded-full border border-[color:var(--stroke)] bg-[#0b090d] px-4 py-2 text-[color:var(--ink)]"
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
          <button
            className="rounded-full border border-[color:var(--stroke)] px-4 py-2 text-sm font-semibold text-[color:var(--ink)] transition hover:border-[color:var(--accent)]"
            type="button"
            onClick={() => {
              setQuery("");
              setStatusFilter("all");
              setOperationFilter("all");
              setTypeFilter("all");
            }}
          >
            Limpiar
          </button>
        </div>
      </section>

      {filteredItems.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[color:var(--stroke)] bg-[color:var(--panel)]/90 p-12 text-center">
          <h2 className="text-2xl font-semibold text-[color:var(--ink)]">
            No hay propiedades disponibles
          </h2>
          <p className="mt-3 text-sm text-[color:var(--muted)]">
            Ajusta los filtros o consulta mas tarde.
          </p>
        </div>
      ) : (
        filteredItems.map((property) => {
          const cover = property.images.find((image) => image.isCover)?.url;
          const rest = property.images
            .filter((image) => image.url !== cover)
            .map((image) => image.url);
          const images = cover ? [cover, ...rest] : rest;

          return (
            <article
              key={property.id}
              id={`terrain-${property.id}`}
              className="grid gap-6 overflow-hidden rounded-3xl border border-[color:var(--stroke)] bg-[color:var(--panel-strong)] p-6 shadow-sm lg:grid-cols-[1.15fr_1fr]"
            >
              <div className="flex flex-col gap-4">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="rounded-full bg-[#0b090d] px-3 py-1 text-xs font-semibold uppercase text-[color:var(--accent)]">
                    {property.status}
                  </span>
                  <span className="rounded-full bg-[#0b090d] px-3 py-1 text-xs font-semibold uppercase text-[color:var(--ink)]">
                    {property.propertyType}
                  </span>
                  <span className="rounded-full bg-[#0b090d] px-3 py-1 text-xs font-semibold uppercase text-[color:var(--ink)]">
                    {property.operationType}
                  </span>
                </div>
                <h2 className="text-2xl font-semibold text-[color:var(--ink)]">
                  {property.title}
                </h2>
                <p className="text-sm text-[color:var(--muted)]">
                  {property.address ?? "Ubicacion por confirmar"}
                </p>
                <div className="flex flex-wrap gap-6 text-sm text-[color:var(--muted)]">
                  <div>
                    <p className="text-xs uppercase tracking-[0.2em] text-[color:var(--muted)]">
                      Precio
                    </p>
                    <p className="text-lg font-semibold text-[color:var(--ink)]">
                      {formatPrice(property.price)}
                    </p>
                  </div>
                  {property.areaM2 ? (
                    <div>
                      <p className="text-xs uppercase tracking-[0.2em] text-[color:var(--muted)]">
                        Area
                      </p>
                      <p className="text-lg font-semibold text-[color:var(--ink)]">
                        {property.areaM2} m2
                      </p>
                    </div>
                  ) : null}
                </div>

                {property.amenities.length > 0 ? (
                  <div>
                    <p className="text-xs uppercase tracking-[0.2em] text-[color:var(--muted)]">
                      Detalles
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {property.amenities.map((amenity) => (
                        <span
                          key={amenity}
                          className="rounded-full bg-[#231a12] px-3 py-1 text-xs font-semibold text-[#d6b36a]"
                        >
                          {amenity}
                        </span>
                      ))}
                    </div>
                  </div>
                ) : null}

                <div className="mt-auto flex flex-wrap gap-3">
                  {property.whatsappNumber || whatsappNumber ? (
                    <a
                      className="rounded-full bg-[color:var(--accent)] px-5 py-2 text-sm font-semibold text-black shadow-sm transition hover:bg-[color:var(--accent-strong)]"
                      href={`https://wa.me/${(property.whatsappNumber ?? whatsappNumber ?? "").replace(/\D/g, "")}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Agendar visita
                    </a>
                  ) : null}
                  {property.lat && property.lng ? (
                    <a
                      className="rounded-full border border-[color:var(--stroke)] px-5 py-2 text-sm font-semibold text-[color:var(--ink)] transition hover:border-[color:var(--accent)]"
                      href={`https://www.google.com/maps?q=${property.lat},${property.lng}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Ver ubicacion
                    </a>
                  ) : null}
                </div>
              </div>

              <div className="flex flex-col gap-4">
                <PublicCarousel images={images} title={property.title} />
                {images.length > 1 ? (
                  <div className="grid grid-cols-4 gap-2">
                    {images.slice(0, 4).map((image) => (
                      <img
                        key={image}
                        src={image}
                        alt={property.title}
                        className="h-16 w-full rounded-xl object-cover"
                      />
                    ))}
                  </div>
                ) : null}
              </div>
            </article>
          );
        })
      )}

      <section className="rounded-3xl border border-[color:var(--stroke)] bg-[color:var(--panel)]/95 p-6 shadow-sm">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-2xl font-semibold text-[color:var(--ink)]">
              Mapa de ubicaciones
            </h2>
            <p className="text-sm text-[color:var(--muted)]">
              Selecciona un marcador para ir al detalle.
            </p>
          </div>
        </div>
        <div className="mt-6">
          <PublicMapSection apiKey={apiKey} items={mapItems} />
        </div>
      </section>
    </div>
  );
}
