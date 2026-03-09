import crypto from "crypto";
import { NextResponse } from "next/server";

import { Prisma } from "@prisma/client";

import { requireAdminRole, requireSession } from "@/lib/auth-helpers";
import { jsonError } from "@/lib/api-responses";
import { prisma } from "@/lib/prisma";
import { propertyUpdateSchema } from "@/lib/validators";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const { session, error } = await requireSession();

  if (error || !session) {
    return jsonError(401, error ?? "Unauthorized");
  }

  const property = await prisma.property.findUnique({
    where: { id },
    include: {
      images: { orderBy: { order: "asc" } },
    },
  });

  if (property && property.companyId !== session.user.companyId) {
    return jsonError(403, "Forbidden");
  }

  if (!property) {
    return jsonError(404, "Not found");
  }

  return NextResponse.json(property);
}

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const { session, error } = await requireSession();

  if (error || !session) {
    return jsonError(401, error ?? "Unauthorized");
  }

  const roleCheck = requireAdminRole(session.user.role);

  if (roleCheck.error) {
    return jsonError(403, roleCheck.error);
  }

  const payload = await request.json();
  const parsed = propertyUpdateSchema.safeParse(payload);

  if (!parsed.success) {
    return jsonError(400, "Invalid payload", parsed.error.flatten());
  }

  const data = parsed.data;
  const existing = await prisma.property.findUnique({
    where: { id },
  });

  if (!existing || existing.companyId !== session.user.companyId) {
    return jsonError(404, "Not found");
  }

  try {
    const property = await prisma.property.update({
      where: { id },
      data: {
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

    return NextResponse.json(property);
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return jsonError(409, "Slug ya existe para esta empresa");
    }

    return jsonError(500, "No se pudo actualizar la propiedad");
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const { session, error } = await requireSession();

  if (error || !session) {
    return jsonError(401, error ?? "Unauthorized");
  }

  const roleCheck = requireAdminRole(session.user.role);

  if (roleCheck.error) {
    return jsonError(403, roleCheck.error);
  }

  const existing = await prisma.property.findUnique({
    where: { id },
  });

  if (!existing || existing.companyId !== session.user.companyId) {
    return jsonError(404, "Not found");
  }

  try {
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;

    if (!cloudName || !apiKey || !apiSecret) {
      return jsonError(500, "Cloudinary no configurado");
    }

    const images = await prisma.propertyImage.findMany({
      where: { propertyId: id },
      select: { publicId: true },
    });

    if (images.length > 0) {
      const timestamp = Math.floor(Date.now() / 1000).toString();
      await Promise.all(
        images.map(async (image) => {
          const signatureBase = `public_id=${image.publicId}&timestamp=${timestamp}${apiSecret}`;
          const signature = crypto
            .createHash("sha1")
            .update(signatureBase)
            .digest("hex");

          const body = new URLSearchParams({
            public_id: image.publicId,
            api_key: apiKey,
            timestamp,
            signature,
          });

          const response = await fetch(
            `https://api.cloudinary.com/v1_1/${cloudName}/image/destroy`,
            {
              method: "POST",
              body,
            }
          );

          if (!response.ok) {
            throw new Error("Cloudinary delete failed");
          }
        })
      );
    }

    await prisma.propertyImage.deleteMany({ where: { propertyId: id } });
    await prisma.sale.deleteMany({ where: { propertyId: id } });
    await prisma.property.delete({ where: { id } });

    return NextResponse.json({ status: "ok" });
  } catch (error) {
    return jsonError(500, "No se pudo eliminar la propiedad");
  }
}
