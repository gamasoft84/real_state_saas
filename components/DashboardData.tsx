"use client";

import { useEffect, useMemo, useState } from "react";

import { PropertyCard } from "@/components/PropertyCard";

type Property = {
  id: string;
  title: string;
  address: string | null;
  price: number;
  status: string;
  images?: Array<{ url: string; isCover: boolean }>;
};

type Sale = {
  amount: number;
  status: string;
};

type Client = {
  id: string;
};

const galleryImages = [
  "/images/property-1.jpg",
  "/images/property-2.jpg",
  "/images/property-3.jpg",
];

function formatPrice(value: number) {
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
    maximumFractionDigits: 0,
  }).format(value);
}

export function DashboardData({
  companyId,
  children,
}: {
  companyId: string;
  children: React.ReactNode;
}) {
  const [properties, setProperties] = useState<Property[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function load() {
      if (!companyId) {
        setIsLoading(false);
        return;
      }

      try {
        const [propertiesRes, salesRes, clientsRes] = await Promise.all([
          fetch(`/api/properties?companyId=${companyId}`),
          fetch(`/api/sales?companyId=${companyId}`),
          fetch(`/api/clients?companyId=${companyId}`),
        ]);

        if (!isMounted) {
          return;
        }

        const [propertiesData, salesData, clientsData] = await Promise.all([
          propertiesRes.json(),
          salesRes.json(),
          clientsRes.json(),
        ]);

        setProperties(propertiesData ?? []);
        setSales(salesData ?? []);
        setClients(clientsData ?? []);
      } catch (error) {
        console.error("Dashboard data error:", error);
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
  }, [companyId]);

  const stats = useMemo(() => {
    const totalSales = sales.reduce((sum, item) => sum + item.amount, 0);

    return [
      { label: "Prospectos activos", value: `${clients.length}` },
      { label: "Propiedades", value: `${properties.length}` },
      { label: "Ventas Q1", value: formatPrice(totalSales) },
      { label: "Tiempo medio", value: "21 dias" },
    ];
  }, [clients.length, properties.length, sales]);

  const featured = useMemo(() => {
    return properties.slice(0, 3).map((property, index) => {
      const cover = property.images?.find((image) => image.isCover);
      const fallback = property.images?.[0];
      const imageUrl =
        cover?.url || fallback?.url || galleryImages[index % galleryImages.length];

      return {
        title: property.title,
        location: property.address ?? "Sin direccion",
        price: formatPrice(property.price),
        status: property.status,
        imageUrl,
      };
    });
  }, [properties]);

  if (!companyId) {
    return null;
  }

  return (
    <>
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
              {isLoading ? "..." : item.value}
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
            <a
              className="text-sm font-semibold text-amber-600 hover:text-amber-500"
              href="/properties"
            >
              Ver todo
            </a>
          </div>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {isLoading
              ? Array.from({ length: 3 }).map((_, index) => (
                  <div
                    key={index}
                    className="h-48 rounded-2xl border border-slate-200/70 bg-slate-100"
                  />
                ))
              : featured.map((property) => (
                  <PropertyCard key={property.title} {...property} />
                ))}
          </div>
        </div>

        <div className="space-y-6">{children}</div>
      </section>
    </>
  );
}
