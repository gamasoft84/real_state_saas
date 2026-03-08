import { NextResponse } from "next/server";
import { z } from "zod";

import { requireAdminRole, requireSession } from "@/lib/auth-helpers";
import { jsonError } from "@/lib/api-responses";
import { prisma } from "@/lib/prisma";
import { propertyImagesSchema } from "@/lib/validators";

export async function POST(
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

  const property = await prisma.property.findUnique({
    where: { id },
    include: { images: true },
  });

  if (!property || property.companyId !== session.user.companyId) {
    return jsonError(404, "Not found");
  }

  const payload = await request.json();
  const parsed = propertyImagesSchema.safeParse(payload);

  if (!parsed.success) {
    return jsonError(400, "Invalid payload", parsed.error.flatten());
  }

  const images = parsed.data.images;

  if (property.images.length + images.length > 10) {
    return jsonError(400, "Maximo 10 imagenes por propiedad");
  }

  const sanitized = images.map((image, index) => ({
    propertyId: property.id,
    publicId: image.publicId,
    url: image.url,
    order: typeof image.order === "number" ? image.order : index,
    isCover: Boolean(image.isCover),
  }));

  const cover = sanitized.find((image) => image.isCover) ?? sanitized[0];

  try {
    await prisma.propertyImage.createMany({
      data: sanitized.map((image) => ({
        ...image,
        isCover: image.publicId === cover.publicId,
      })),
    });

    return NextResponse.json({ status: "ok" }, { status: 201 });
  } catch (error) {
    const details =
      error instanceof Error ? { message: error.message } : { error };

    return jsonError(500, "No se pudieron guardar las imagenes", details);
  }
}

const imageActionSchema = z.object({
  publicId: z.string().min(1),
});

export async function PATCH(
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
  const parsed = imageActionSchema.safeParse(payload);

  if (!parsed.success) {
    return jsonError(400, "Invalid payload", parsed.error.flatten());
  }

  const property = await prisma.property.findUnique({
    where: { id },
    include: { images: true },
  });

  if (!property || property.companyId !== session.user.companyId) {
    return jsonError(404, "Not found");
  }

  const target = property.images.find(
    (image) => image.publicId === parsed.data.publicId
  );

  if (!target) {
    return jsonError(404, "Image not found");
  }

  await prisma.propertyImage.updateMany({
    where: { propertyId: property.id },
    data: { isCover: false },
  });

  await prisma.propertyImage.updateMany({
    where: { propertyId: property.id, publicId: target.publicId },
    data: { isCover: true },
  });

  return NextResponse.json({ status: "ok" });
}

export async function DELETE(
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
  const parsed = imageActionSchema.safeParse(payload);

  if (!parsed.success) {
    return jsonError(400, "Invalid payload", parsed.error.flatten());
  }

  const property = await prisma.property.findUnique({
    where: { id },
    include: { images: true },
  });

  if (!property || property.companyId !== session.user.companyId) {
    return jsonError(404, "Not found");
  }

  const target = property.images.find(
    (image) => image.publicId === parsed.data.publicId
  );

  if (!target) {
    return jsonError(404, "Image not found");
  }

  await prisma.propertyImage.deleteMany({
    where: { propertyId: property.id, publicId: target.publicId },
  });

  if (target.isCover) {
    const fallback = property.images.find(
      (image) => image.publicId !== target.publicId
    );

    if (fallback) {
      await prisma.propertyImage.updateMany({
        where: { propertyId: property.id, publicId: fallback.publicId },
        data: { isCover: true },
      });
    }
  }

  return NextResponse.json({ status: "ok" });
}
