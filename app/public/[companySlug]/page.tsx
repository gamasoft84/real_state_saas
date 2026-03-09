import { notFound } from "next/navigation";
import { Manrope, Playfair_Display } from "next/font/google";

import { PublicPropertiesList } from "@/components/PublicPropertiesList";
import { prisma } from "@/lib/prisma";

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
});

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
});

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

  const properties = await prisma.property.findMany({
    where: {
      companyId: company.id,
    },
    orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
    include: {
      images: {
        orderBy: { order: "asc" },
        select: { url: true, isCover: true },
      },
    },
  });

  return (
    <div
      className={`min-h-screen bg-[radial-gradient(circle_at_top,_#fff3db,_#f6f1e9_45%,_#e9e1d6)] pb-20 ${playfair.variable} ${manrope.variable}`}
    >
      <div className="absolute left-0 top-0 -z-10 h-64 w-64 rounded-full bg-amber-200/40 blur-3xl" />
      <div className="absolute right-10 top-20 -z-10 h-72 w-72 rounded-full bg-rose-200/40 blur-3xl" />

      <header className="border-b border-slate-200/70 bg-white/80 backdrop-blur">
        <div className="container flex flex-col gap-6 py-12 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-amber-600">
              Propiedades disponibles
            </p>
            <h1
              className="text-4xl font-semibold text-slate-900 md:text-5xl"
              style={{ fontFamily: "var(--font-playfair)" }}
            >
              {company.name}
            </h1>
            <p
              className="max-w-2xl text-base text-slate-600 md:text-lg"
              style={{ fontFamily: "var(--font-manrope)" }}
            >
              Explora propiedades disponibles. Cada ficha incluye detalles,
              imagenes y ubicacion. Agenda una visita con nuestro equipo.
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
        {properties.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-300 bg-white/80 p-12 text-center">
            <h2
              className="text-2xl font-semibold text-slate-800"
              style={{ fontFamily: "var(--font-playfair)" }}
            >
              No hay propiedades disponibles
            </h2>
            <p className="mt-3 text-sm text-slate-500">
              Vuelve pronto o contacta a nuestro equipo para nuevas opciones.
            </p>
          </div>
        ) : (
          <PublicPropertiesList
            items={properties}
            apiKey={process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}
            whatsappNumber={company.whatsappNumber}
          />
        )}
      </main>
    </div>
  );
}
