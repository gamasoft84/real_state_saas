import { LogoutButton } from "@/components/LogoutButton";
import { MapView } from "@/components/MapView";
import { PropertyCard } from "@/components/PropertyCard";
import { PropertyGallery } from "@/components/PropertyGallery";
import { SalesChart } from "@/components/SalesChart";

const featured = [
  {
    title: "Casa panoramica en Valle",
    location: "Valle Oriente, MTY",
    price: "$5,900,000",
    status: "Disponible",
    imageUrl: "/images/property-1.jpg",
  },
  {
    title: "Depto. Loft Centro",
    location: "Distrito Tec, MTY",
    price: "$2,450,000",
    status: "Reservado",
    imageUrl: "/images/property-2.jpg",
  },
  {
    title: "Terreno Residencial",
    location: "Cumbres Elite",
    price: "$1,120,000",
    status: "Disponible",
    imageUrl: "/images/property-3.jpg",
  },
];

const stats = [
  { label: "Prospectos activos", value: "128" },
  { label: "Propiedades", value: "46" },
  { label: "Ventas Q1", value: "$12.4M" },
  { label: "Tiempo medio", value: "21 dias" },
];

export default function Home() {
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
            <button className="rounded-full bg-slate-900 px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-700">
              Nueva propiedad
            </button>
            <button className="rounded-full border border-slate-300 px-5 py-2 text-sm font-semibold text-slate-700 transition hover:border-slate-400 hover:text-slate-900">
              Descargar reporte
            </button>
            <LogoutButton />
          </div>
        </div>
      </header>

      <main className="container space-y-12 pt-10">
        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {stats.map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-slate-200/70 bg-white/90 p-6 shadow-sm"
            >
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                {item.label}
              </p>
              <p className="mt-3 text-3xl font-semibold text-slate-900">
                {item.value}
              </p>
            </div>
          ))}
        </section>

        <section className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="rounded-3xl border border-slate-200/70 bg-white/90 p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold text-slate-900">
                  Propiedades destacadas
                </h2>
                <p className="text-sm text-slate-500">
                  Inventario prioritario de la semana
                </p>
              </div>
              <button className="text-sm font-semibold text-amber-600 hover:text-amber-500">
                Ver todo
              </button>
            </div>
            <div className="mt-6 grid gap-4 md:grid-cols-3">
              {featured.map((property) => (
                <PropertyCard key={property.title} {...property} />
              ))}
            </div>
          </div>

          <div className="space-y-6">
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
          </div>
        </section>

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
