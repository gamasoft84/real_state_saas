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

export async function GET(
  _request: Request,
  { params }: { params: { id: string } }
) {
  const property = await prisma.property.findUnique({
    where: { id: params.id },
  });

  if (!property) {
    return NextResponse.json({ message: "Not found" }, { status: 404 });
  }

  return NextResponse.json(property);
}

export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  const payload = await request.json();

  const property = await prisma.property.update({
    where: { id: params.id },
    data: {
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

  return NextResponse.json(property);
}

export async function DELETE(
  _request: Request,
  { params }: { params: { id: string } }
) {
  await prisma.property.delete({ where: { id: params.id } });

  return NextResponse.json({ status: "ok" });
}
