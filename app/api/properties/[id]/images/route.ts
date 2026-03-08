import { NextResponse } from "next/server";

import { requireAdminRole, requireSession } from "@/lib/auth-helpers";
import { jsonError } from "@/lib/api-responses";
import { prisma } from "@/lib/prisma";

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  const { session, error } = await requireSession();

  if (error || !session) {
    return jsonError(401, error ?? "Unauthorized");
  }

  const roleCheck = requireAdminRole(session.user.role);

  if (roleCheck.error) {
    return jsonError(403, roleCheck.error);
  }

  const property = await prisma.property.findUnique({
    where: { id: params.id },
    include: { images: true },
  });

  if (!property || property.companyId !== session.user.companyId) {
    return jsonError(404, "Not found");
  }

  const payload = await request.json();
  const images = Array.isArray(payload?.images) ? payload.images : [];

  if (images.length === 0) {
    return jsonError(400, "No images provided");
  }

  if (property.images.length + images.length > 10) {
    return jsonError(400, "Maximo 10 imagenes por propiedad");
  }

  const sanitized = images.map((image: any, index: number) => ({
    propertyId: property.id,
    publicId: image.publicId,
    url: image.url,
    order: typeof image.order === "number" ? image.order : index,
    isCover: Boolean(image.isCover),
  }));

  await prisma.propertyImage.createMany({
    data: sanitized,
  });

  const cover = sanitized.find((image) => image.isCover);

  if (cover) {
    await prisma.propertyImage.updateMany({
      where: { propertyId: property.id },
      data: { isCover: false },
    });
    await prisma.propertyImage.updateMany({
      where: { propertyId: property.id, publicId: cover.publicId },
      data: { isCover: true },
    });
  }

  return NextResponse.json({ status: "ok" }, { status: 201 });
}
