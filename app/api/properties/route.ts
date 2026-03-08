import { NextResponse } from "next/server";

import { requireAdminRole, requireSession } from "@/lib/auth-helpers";
import { jsonError } from "@/lib/api-responses";
import { Prisma } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import { propertyCreateSchema } from "@/lib/validators";

export async function GET(request: Request) {
  const { session, error } = await requireSession();

  if (error || !session) {
    return jsonError(401, error ?? "Unauthorized");
  }

  const companyId = session.user.companyId;

  const properties = await prisma.property.findMany({
    where: { companyId },
    orderBy: { createdAt: "desc" },
    include: {
      images: {
        orderBy: { order: "asc" },
      },
    },
  });

  return NextResponse.json(properties);
}

export async function POST(request: Request) {
  const { session, error } = await requireSession();

  if (error || !session) {
    return jsonError(401, error ?? "Unauthorized");
  }

  const roleCheck = requireAdminRole(session.user.role);

  if (roleCheck.error) {
    return jsonError(403, roleCheck.error);
  }

  const payload = await request.json();
  const parsed = propertyCreateSchema.safeParse(payload);

  if (!parsed.success) {
    return jsonError(400, "Invalid payload", parsed.error.flatten());
  }

  const data = parsed.data;
  const companyId = session.user.companyId;

  try {
    const property = await prisma.property.create({
      data: {
        companyId,
        title: data.title,
        slug: data.slug,
        price: data.price,
        status: data.status,
        operationType: data.operationType,
        propertyType: data.propertyType,
        bedrooms: data.bedrooms,
        bathrooms: data.bathrooms,
        parking: data.parking,
        areaM2: data.areaM2,
        amenities: data.amenities,
        lat: data.lat,
        lng: data.lng,
        address: data.address ?? null,
        whatsappNumber: data.whatsappNumber ?? null,
        publishedAt: data.publishedAt ?? null,
      },
    });

    return NextResponse.json(property, { status: 201 });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return jsonError(409, "Slug ya existe para esta empresa");
    }

    return jsonError(500, "No se pudo crear la propiedad");
  }
}
