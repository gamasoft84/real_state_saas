import Link from "next/link";

import { PropertiesTable } from "@/components/PropertiesTable";

export default function PropertiesPage() {
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_#fff2d1,_#f8fafc_48%,_#e2e8f0)] pb-16">
      <main className="container space-y-6 pt-10">
        <div className="flex flex-col gap-4 rounded-3xl border border-slate-200/70 bg-white/90 p-6 shadow-sm md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">
              Inventario de propiedades
            </h1>
            <p className="text-sm text-slate-500">
              Administra tu catalogo inmobiliario.
            </p>
          </div>
          <Link
            className="rounded-full bg-slate-900 px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-700"
            href="/properties/new"
          >
            Nueva propiedad
          </Link>
        </div>
        <PropertiesTable />
      </main>
    </div>
  );
}
