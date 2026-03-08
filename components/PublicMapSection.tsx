"use client";

import { useCallback } from "react";

import { PublicMap } from "@/components/PublicMap";

type MapItem = {
  id: string;
  title: string;
  lat: number;
  lng: number;
};

export function PublicMapSection({
  apiKey,
  items,
}: {
  apiKey?: string;
  items: MapItem[];
}) {
  const handleSelect = useCallback((id: string) => {
    const node = document.getElementById(`terrain-${id}`);
    node?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  return <PublicMap apiKey={apiKey} items={items} onSelect={handleSelect} />;
}
