import Link from "next/link";

import { auth } from "@/auth";
import { DashboardData } from "@/components/DashboardData";
import { MapView } from "@/components/MapView";
import { PropertyGallery } from "@/components/PropertyGallery";
import { SalesChart } from "@/components/SalesChart";
export default async function Home() {
  const session = await auth();
  const companyId = session?.user?.companyId ?? "";
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_#fff2d1,_#f8fafc_48%,_#e2e8f0)] pb-16">
      <header className="border-b border-slate-200/70 bg-white/80 backdrop-blur">
        <div className="container flex flex-col gap-6 py-10 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-600">
              Panel inmobiliario
            </p>
            <h1 className="text-3xl font-semibold text-slate-900 md:text-4xl">
              Gamasoft Real Estate SaaS
            </h1>
            <p className="max-w-2xl text-base text-slate-600 md:text-lg">
              Controla ventas, prospectos y propiedades desde una sola vista
              clara y accionable.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              className="rounded-full bg-slate-900 px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-700"
              href="/properties/new"
            >
              Nueva propiedad
            </Link>
            <button className="rounded-full border border-slate-300 px-5 py-2 text-sm font-semibold text-slate-700 transition hover:border-slate-400 hover:text-slate-900">
              Descargar reporte
            </button>
          </div>
        </div>
      </header>

      <main className="container space-y-12 pt-10">
        <DashboardData companyId={companyId}>
          <div className="rounded-3xl border border-slate-200/70 bg-white/90 p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900">
              Rendimiento mensual
            </h2>
            <p className="text-sm text-slate-500">
              Ventas vs. proyeccion comercial
            </p>
            <div className="mt-4">
              <SalesChart />
            </div>
          </div>
          <div className="rounded-3xl border border-slate-200/70 bg-white/90 p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900">
              Zonas con mas demanda
            </h2>
            <p className="text-sm text-slate-500">
              Mapa de interes por ubicacion
            </p>
            <div className="mt-4">
              <MapView />
            </div>
          </div>
        </DashboardData>

        <section className="rounded-3xl border border-slate-200/70 bg-white/90 p-6 shadow-sm">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-semibold text-slate-900">
                Galeria de campañas
              </h2>
              <p className="text-sm text-slate-500">
                Assets listos para anuncios y mailing
              </p>
            </div>
            <button className="text-sm font-semibold text-slate-700 hover:text-slate-900">
              Subir contenido
            </button>
          </div>
          <div className="mt-6">
            <PropertyGallery />
          </div>
        </section>
      </main>
    </div>
  );
}
