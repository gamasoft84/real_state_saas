import { notFound } from "next/navigation";
import { Manrope, Playfair_Display } from "next/font/google";

import { prisma } from "@/lib/prisma";

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
});

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
});

function formatPrice(value: number) {
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
    maximumFractionDigits: 0,
  }).format(value);
}

function resolveCoverImage(images: Array<{ url: string; isCover: boolean }>) {
  return images.find((image) => image.isCover)?.url ?? images[0]?.url ?? "";
}

export default async function PublicTerrainsPage({
  params,
}: {
  params: Promise<{ companySlug: string }>;
}) {
  const { companySlug } = await params;
  const company = await prisma.company.findUnique({
    where: { slug: companySlug },
  });

  if (!company) {
    notFound();
  }

  const terrains = await prisma.property.findMany({
    where: {
      companyId: company.id,
      propertyType: "terreno",
      status: "disponible",
    },
    orderBy: { createdAt: "desc" },
    include: {
      images: {
        orderBy: { order: "asc" },
        select: { url: true, isCover: true },
      },
    },
  });

  return (
    <div
      className={`min-h-screen bg-[radial-gradient(circle_at_top,_#fff3db,_#f8fafc_55%,_#e2e8f0)] pb-20 ${playfair.variable} ${manrope.variable}`}
    >
      <div className="absolute left-0 top-0 -z-10 h-64 w-64 rounded-full bg-amber-200/40 blur-3xl" />
      <div className="absolute right-10 top-20 -z-10 h-72 w-72 rounded-full bg-orange-200/50 blur-3xl" />

      <header className="border-b border-slate-200/70 bg-white/80 backdrop-blur">
        <div className="container flex flex-col gap-6 py-12 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-amber-600">
              Terrenos disponibles
            </p>
            <h1 className="text-4xl font-semibold text-slate-900 md:text-5xl" style={{ fontFamily: "var(--font-playfair)" }}>
              {company.name}
            </h1>
            <p className="max-w-2xl text-base text-slate-600 md:text-lg" style={{ fontFamily: "var(--font-manrope)" }}>
              Explora los terrenos disponibles con informacion completa y fotos
              reales. Agenda una visita o recibe asesoria personalizada.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a
              className="rounded-full bg-slate-900 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-700"
              href={`https://wa.me/${(company.whatsappNumber ?? "").replace(/\D/g, "")}`}
              target="_blank"
              rel="noreferrer"
            >
              Hablar por WhatsApp
            </a>
            <a
              className="rounded-full border border-slate-300 px-6 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-400 hover:text-slate-900"
              href="mailto:ventas@inmobiliaria.com"
            >
              Solicitar informacion
            </a>
          </div>
        </div>
      </header>

      <main className="container pt-10">
        {terrains.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-300 bg-white/80 p-12 text-center">
            <h2 className="text-2xl font-semibold text-slate-800" style={{ fontFamily: "var(--font-playfair)" }}>
              No hay terrenos disponibles
            </h2>
            <p className="mt-3 text-sm text-slate-500">
              Vuelve pronto o contacta a nuestro equipo para nuevas opciones.
            </p>
          </div>
        ) : (
          <div className="grid gap-8">
            {terrains.map((terrain, index) => {
              const cover = resolveCoverImage(terrain.images);
              const even = index % 2 === 0;

              return (
                <article
                  key={terrain.id}
                  className="grid gap-6 overflow-hidden rounded-3xl border border-slate-200/70 bg-white/90 p-6 shadow-sm lg:grid-cols-[1.2fr_1fr]"
                >
                  <div className="flex flex-col gap-4">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold uppercase text-emerald-600">
                        Disponible
                      </span>
                      <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase text-slate-600">
                        Terreno
                      </span>
                    </div>
                    <h2 className="text-2xl font-semibold text-slate-900" style={{ fontFamily: "var(--font-playfair)" }}>
                      {terrain.title}
                    </h2>
                    <p className="text-sm text-slate-600">
                      {terrain.address ?? "Ubicacion por confirmar"}
                    </p>
                    <div className="flex flex-wrap gap-6 text-sm text-slate-600">
                      <div>
                        <p className="text-xs uppercase tracking-[0.2em] text-slate-400">
                          Precio
                        </p>
                        <p className="text-lg font-semibold text-slate-900">
                          {formatPrice(terrain.price)}
                        </p>
                      </div>
                      {terrain.areaM2 ? (
                        <div>
                          <p className="text-xs uppercase tracking-[0.2em] text-slate-400">
                            Area
                          </p>
                          <p className="text-lg font-semibold text-slate-900">
                            {terrain.areaM2} m2
                          </p>
                        </div>
                      ) : null}
                    </div>

                    {terrain.amenities.length > 0 ? (
                      <div>
                        <p className="text-xs uppercase tracking-[0.2em] text-slate-400">
                          Detalles
                        </p>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {terrain.amenities.map((amenity) => (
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
                      <a
                        className="rounded-full bg-slate-900 px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-700"
                        href={`https://wa.me/${(company.whatsappNumber ?? "").replace(/\D/g, "")}`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        Agendar visita
                      </a>
                      {terrain.lat && terrain.lng ? (
                        <a
                          className="rounded-full border border-slate-300 px-5 py-2 text-sm font-semibold text-slate-700 transition hover:border-slate-400 hover:text-slate-900"
                          href={`https://www.google.com/maps?q=${terrain.lat},${terrain.lng}`}
                          target="_blank"
                          rel="noreferrer"
                        >
                          Ver ubicacion
                        </a>
                      ) : null}
                    </div>
                  </div>

                  <div className={`flex flex-col gap-4 ${even ? "lg:order-last" : ""}`}>
                    <div className="relative h-64 overflow-hidden rounded-2xl bg-slate-100">
                      {cover ? (
                        <img
                          src={cover}
                          alt={terrain.title}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-sm text-slate-500">
                          Sin imagen principal
                        </div>
                      )}
                    </div>
                    {terrain.images.length > 1 ? (
                      <div className="grid grid-cols-4 gap-2">
                        {terrain.images.slice(0, 4).map((image) => (
                          <img
                            key={image.url}
                            src={image.url}
                            alt={terrain.title}
                            className="h-16 w-full rounded-xl object-cover"
                          />
                        ))}
                      </div>
                    ) : null}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
