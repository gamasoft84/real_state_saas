"use client";

import { useEffect, useRef, useState } from "react";

type MapItem = {
  id: string;
  title: string;
  lat: number;
  lng: number;
};

declare global {
  interface Window {
    google?: typeof google;
  }
}

export function PublicMap({
  apiKey,
  items,
  onSelect,
}: {
  apiKey?: string;
  items: MapItem[];
  onSelect: (id: string) => void;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [status, setStatus] = useState("idle");

  useEffect(() => {
    if (!apiKey) {
      setStatus("missing-key");
      return;
    }

    if (items.length === 0) {
      setStatus("empty");
      return;
    }

    let cancelled = false;

    function initMap() {
      if (!containerRef.current || !window.google) {
        return;
      }

      const center = items.reduce(
        (acc, item) => {
          acc.lat += item.lat;
          acc.lng += item.lng;
          return acc;
        },
        { lat: 0, lng: 0 }
      );

      const map = new window.google.maps.Map(containerRef.current, {
        center: {
          lat: center.lat / items.length,
          lng: center.lng / items.length,
        },
        zoom: 12,
        disableDefaultUI: true,
        zoomControl: true,
        mapTypeControl: true,
        mapTypeControlOptions: {
          style: window.google.maps.MapTypeControlStyle.DROPDOWN_MENU,
          position: window.google.maps.ControlPosition.TOP_RIGHT,
          mapTypeIds: ["roadmap", "satellite", "hybrid"],
        },
      });

      const bounds = new window.google.maps.LatLngBounds();

      items.forEach((item) => {
        const marker = new window.google.maps.Marker({
          position: { lat: item.lat, lng: item.lng },
          map,
          title: item.title,
        });

        bounds.extend(marker.getPosition() as google.maps.LatLng);
        marker.addListener("click", () => onSelect(item.id));
      });

      map.fitBounds(bounds);

      setStatus("ready");
    }

    if (window.google?.maps) {
      initMap();
      return () => {
        cancelled = true;
      };
    }

    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&v=weekly`;
    script.async = true;
    script.onload = () => {
      if (!cancelled) {
        initMap();
      }
    };
    script.onerror = () => {
      if (!cancelled) {
        setStatus("error");
      }
    };

    document.head.appendChild(script);

    return () => {
      cancelled = true;
    };
  }, [apiKey, items, onSelect]);

  if (status === "missing-key") {
    return (
      <div className="flex h-72 items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white/80 text-sm text-slate-500">
        Configura `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` para ver el mapa.
      </div>
    );
  }

  if (status === "empty") {
    return (
      <div className="flex h-72 items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white/80 text-sm text-slate-500">
        No hay ubicaciones para mostrar.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white/90 shadow-sm">
      <div ref={containerRef} className="h-72 w-full" />
      {status !== "ready" ? (
        <div className="px-4 py-3 text-xs text-slate-500">Cargando mapa...</div>
      ) : null}
    </div>
  );
}
