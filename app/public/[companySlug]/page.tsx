import { notFound } from "next/navigation";
import { Manrope, Playfair_Display } from "next/font/google";

import { PublicPropertiesList } from "@/components/PublicPropertiesList";
import { prisma } from "@/lib/prisma";
import { getTheme } from "@/lib/themes";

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

  const theme = getTheme(company.theme);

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
      className={`min-h-screen pb-20 ${playfair.variable} ${manrope.variable}`}
      style={{
        ...theme.vars,
        backgroundImage: theme.publicBg,
      }}
    >
      <div
        className="absolute left-0 top-0 -z-10 h-64 w-64 rounded-full blur-3xl"
        style={{ backgroundColor: theme.glow1 }}
      />
      <div
        className="absolute right-10 top-20 -z-10 h-72 w-72 rounded-full blur-3xl"
        style={{ backgroundColor: theme.glow2 }}
      />

      <header className="border-b border-[color:var(--stroke)] bg-[color:var(--panel)]/90 backdrop-blur">
        <div className="container flex flex-col gap-6 py-12 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[color:var(--accent)]">
              Propiedades disponibles
            </p>
            <h1
              className="text-4xl font-semibold text-[color:var(--ink)] md:text-5xl"
              style={{ fontFamily: "var(--font-playfair)" }}
            >
              {company.name}
            </h1>
            <p
              className="max-w-2xl text-base text-[color:var(--muted)] md:text-lg"
              style={{ fontFamily: "var(--font-manrope)" }}
            >
              Explora propiedades disponibles. Cada ficha incluye detalles,
              imagenes y ubicacion. Agenda una visita con nuestro equipo.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {company.whatsappNumber ? (
              <a
                className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-[color:var(--stroke)] bg-[color:var(--panel-strong)] text-[color:var(--ink)] shadow-sm transition hover:border-[color:var(--accent)]"
                href={`tel:${(company.whatsappNumber ?? "").replace(/\D/g, "")}`}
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
            {company.whatsappNumber ? (
              <a
                className="inline-flex h-12 items-center gap-2 rounded-2xl bg-[color:var(--accent-2)] px-6 text-sm font-semibold text-white shadow-sm transition hover:brightness-95"
                href={`https://wa.me/${(company.whatsappNumber ?? "").replace(/\D/g, "")}`}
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
              className="inline-flex h-12 items-center gap-2 rounded-2xl bg-[color:var(--accent)] px-6 text-sm font-semibold text-black shadow-sm transition hover:bg-[color:var(--accent-strong)]"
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
