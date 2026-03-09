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
      <section className="rounded-3xl border border-slate-200/70 bg-white/90 p-5 shadow-sm">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Buscar propiedades
            </h2>
            <p className="text-sm text-slate-500">
              Filtra por tipo, operacion o estado.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="text-sm font-semibold text-slate-600">
              {filteredItems.length} resultados
            </div>
            <div className="flex items-center gap-2">
              {whatsappNumber ? (
                <a
                  className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-600 transition hover:border-slate-300 hover:text-slate-800"
                  href={`tel:${whatsappNumber.replace(/\D/g, "")}`}
                  aria-label="Llamar"
                  title="Llamar"
                >
                  <svg
                    aria-hidden="true"
                    className="h-5 w-5"
                    viewBox="0 0 24 24"
                    fill="none"
                  >
                    <path
                      d="M6.7 2.5c.4-.3.9-.3 1.3 0l2.7 2.2c.4.3.5.9.2 1.4l-1.2 2c-.2.4-.2.8 0 1.2 1.1 2 2.7 3.6 4.7 4.7.4.2.8.2 1.2 0l2-1.2c.5-.3 1.1-.2 1.4.2l2.2 2.7c.3.4.3.9 0 1.3l-1.6 1.9c-.4.5-1 .8-1.6.8-7.3 0-13.2-5.9-13.2-13.2 0-.6.3-1.2.8-1.6l1.9-1.6z"
                      fill="currentColor"
                    />
                  </svg>
                </a>
              ) : null}
              {whatsappNumber ? (
                <a
                  className="inline-flex h-10 items-center gap-2 rounded-2xl bg-emerald-500 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-600"
                  href={`https://wa.me/${whatsappNumber.replace(/\D/g, "")}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  WhatsApp
                  <svg
                    aria-hidden="true"
                    className="h-4 w-4"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                  >
                    <path d="M12 2a10 10 0 0 0-8.4 15.4L2 22l4.8-1.6A10 10 0 1 0 12 2zm0 2a8 8 0 0 1 0 16c-1.4 0-2.7-.3-3.8-.8l-.3-.1-2.8.9.9-2.7-.2-.3A8 8 0 0 1 12 4zm3.6 10.7c-.2-.1-1.4-.7-1.6-.8-.2-.1-.4-.1-.6.1-.2.2-.7.8-.8 1-.2.2-.3.2-.6.1-.2-.1-.9-.3-1.7-1-.6-.5-1-1.2-1.1-1.4-.1-.2 0-.4.1-.5.1-.1.2-.3.3-.4.1-.1.1-.2.2-.4.1-.1 0-.3 0-.4-.1-.1-.6-1.5-.9-2-.2-.5-.5-.4-.6-.4h-.5c-.2 0-.4.1-.6.3-.2.2-.8.8-.8 2 0 1.2.9 2.3 1 2.4.1.2 1.8 2.8 4.4 3.9.6.3 1.1.5 1.5.6.6.2 1.1.2 1.5.1.5-.1 1.4-.6 1.6-1.2.2-.6.2-1.1.1-1.2-.1-.1-.2-.2-.4-.3z" />
                  </svg>
                </a>
              ) : null}
              <a
                className="inline-flex h-10 items-center gap-2 rounded-2xl bg-orange-500 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-600"
                href="mailto:ventas@inmobiliaria.com"
              >
                Contactar
                <svg
                  aria-hidden="true"
                  className="h-4 w-4"
                  viewBox="0 0 24 24"
                  fill="none"
                >
                  <path
                    d="M4 6h16a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                  <path
                    d="M4 8l8 6 8-6"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                </svg>
              </a>
            </div>
          </div>
        </div>
        <div className="mt-4 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600 lg:flex-row lg:items-center">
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
          <button
            className="rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-slate-400 hover:text-slate-900"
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
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white/80 p-12 text-center">
          <h2 className="text-2xl font-semibold text-slate-800">
            No hay propiedades disponibles
          </h2>
          <p className="mt-3 text-sm text-slate-500">
            Ajusta los filtros o consulta mas tarde.
          </p>
        </div>
      ) : (
        filteredItems.map((property) => {
          const images = property.images.map((image) => image.url);

          return (
            <article
              key={property.id}
              id={`terrain-${property.id}`}
              className="grid gap-6 overflow-hidden rounded-3xl border border-slate-200/70 bg-white/95 p-6 shadow-sm lg:grid-cols-[1.15fr_1fr]"
            >
              <div className="flex flex-col gap-4">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold uppercase text-emerald-600">
                    {property.status}
                  </span>
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase text-slate-600">
                    {property.propertyType}
                  </span>
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase text-slate-600">
                    {property.operationType}
                  </span>
                </div>
                <h2 className="text-2xl font-semibold text-slate-900">
                  {property.title}
                </h2>
                <p className="text-sm text-slate-600">
                  {property.address ?? "Ubicacion por confirmar"}
                </p>
                <div className="flex flex-wrap gap-6 text-sm text-slate-600">
                  <div>
                    <p className="text-xs uppercase tracking-[0.2em] text-slate-400">
                      Precio
                    </p>
                    <p className="text-lg font-semibold text-slate-900">
                      {formatPrice(property.price)}
                    </p>
                  </div>
                  {property.areaM2 ? (
                    <div>
                      <p className="text-xs uppercase tracking-[0.2em] text-slate-400">
                        Area
                      </p>
                      <p className="text-lg font-semibold text-slate-900">
                        {property.areaM2} m2
                      </p>
                    </div>
                  ) : null}
                </div>

                {property.amenities.length > 0 ? (
                  <div>
                    <p className="text-xs uppercase tracking-[0.2em] text-slate-400">
                      Detalles
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {property.amenities.map((amenity) => (
                        <span
                          key={amenity}
                          className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700"
                        >
                          {amenity}
                        </span>
                      ))}
                    </div>
                  </div>
                ) : null}

                <div className="mt-auto flex flex-wrap gap-3">
                  {whatsappNumber ? (
                    <a
                      className="rounded-full bg-slate-900 px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-700"
                      href={`https://wa.me/${whatsappNumber.replace(/\D/g, "")}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Agendar visita
                    </a>
                  ) : null}
                  {property.lat && property.lng ? (
                    <a
                      className="rounded-full border border-slate-300 px-5 py-2 text-sm font-semibold text-slate-700 transition hover:border-slate-400 hover:text-slate-900"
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

      <section className="rounded-3xl border border-slate-200/70 bg-white/90 p-6 shadow-sm">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-2xl font-semibold text-slate-900">
              Mapa de ubicaciones
            </h2>
            <p className="text-sm text-slate-500">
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
