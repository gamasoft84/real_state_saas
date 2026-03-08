import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";

function parseNumber(value: unknown, fallback?: number) {
  if (typeof value === "number" && !Number.isNaN(value)) {
    return value;
  }
  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value);
    return Number.isNaN(parsed) ? fallback : parsed;
  }
  return fallback;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const companyId = searchParams.get("companyId") ?? undefined;

  const properties = await prisma.property.findMany({
    where: companyId ? { companyId } : undefined,
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(properties);
}

export async function POST(request: Request) {
  const payload = await request.json();

  const property = await prisma.property.create({
    data: {
      companyId: payload.companyId,
      title: payload.title,
      slug: payload.slug,
      price: parseNumber(payload.price, 0),
      status: payload.status,
      operationType: payload.operationType,
      propertyType: payload.propertyType,
      bedrooms: parseNumber(payload.bedrooms),
      bathrooms: parseNumber(payload.bathrooms),
      parking: parseNumber(payload.parking),
      areaM2: parseNumber(payload.areaM2),
      amenities: Array.isArray(payload.amenities) ? payload.amenities : [],
      lat: parseNumber(payload.lat),
      lng: parseNumber(payload.lng),
      address: payload.address ?? null,
      whatsappNumber: payload.whatsappNumber ?? null,
      publishedAt: payload.publishedAt ? new Date(payload.publishedAt) : null,
    },
  });

  return NextResponse.json(property, { status: 201 });
}
