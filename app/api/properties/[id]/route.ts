import { NextResponse } from "next/server";

import { requireAdminRole, requireSession } from "@/lib/auth-helpers";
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
  const { session, error } = await requireSession();

  if (error || !session) {
    return NextResponse.json({ message: error }, { status: 401 });
  }

  const property = await prisma.property.findUnique({
    where: { id: params.id },
  });

  if (property && property.companyId !== session.user.companyId) {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  if (!property) {
    return NextResponse.json({ message: "Not found" }, { status: 404 });
  }

  return NextResponse.json(property);
}

export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  const { session, error } = await requireSession();

  if (error || !session) {
    return NextResponse.json({ message: error }, { status: 401 });
  }

  const roleCheck = requireAdminRole(session.user.role);

  if (roleCheck.error) {
    return NextResponse.json({ message: roleCheck.error }, { status: 403 });
  }

  const payload = await request.json();
  const existing = await prisma.property.findUnique({
    where: { id: params.id },
  });

  if (!existing || existing.companyId !== session.user.companyId) {
    return NextResponse.json({ message: "Not found" }, { status: 404 });
  }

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
  const { session, error } = await requireSession();

  if (error || !session) {
    return NextResponse.json({ message: error }, { status: 401 });
  }

  const roleCheck = requireAdminRole(session.user.role);

  if (roleCheck.error) {
    return NextResponse.json({ message: roleCheck.error }, { status: 403 });
  }

  const existing = await prisma.property.findUnique({
    where: { id: params.id },
  });

  if (!existing || existing.companyId !== session.user.companyId) {
    return NextResponse.json({ message: "Not found" }, { status: 404 });
  }

  await prisma.property.delete({ where: { id: params.id } });

  return NextResponse.json({ status: "ok" });
}
