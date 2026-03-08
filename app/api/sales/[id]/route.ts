import { NextResponse } from "next/server";

import { requireAdminRole, requireSession } from "@/lib/auth-helpers";
import { jsonError } from "@/lib/api-responses";
import { prisma } from "@/lib/prisma";
import { saleUpdateSchema } from "@/lib/validators";

export async function GET(
  _request: Request,
  { params }: { params: { id: string } }
) {
  const { session, error } = await requireSession();

  if (error || !session) {
    return jsonError(401, error ?? "Unauthorized");
  }

  const sale = await prisma.sale.findUnique({
    where: { id: params.id },
  });

  if (sale && sale.companyId !== session.user.companyId) {
    return jsonError(403, "Forbidden");
  }

  if (!sale) {
    return jsonError(404, "Not found");
  }

  return NextResponse.json(sale);
}

export async function PUT(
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

  const payload = await request.json();
  const parsed = saleUpdateSchema.safeParse(payload);

  if (!parsed.success) {
    return jsonError(400, "Invalid payload", parsed.error.flatten());
  }

  const data = parsed.data;
  const existing = await prisma.sale.findUnique({
    where: { id: params.id },
  });

  if (!existing || existing.companyId !== session.user.companyId) {
    return jsonError(404, "Not found");
  }

  const sale = await prisma.sale.update({
    where: { id: params.id },
    data: {
      amount: data.amount,
      saleDate: data.saleDate,
      status: data.status,
    },
  });

  return NextResponse.json(sale);
}

export async function DELETE(
  _request: Request,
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

  const existing = await prisma.sale.findUnique({
    where: { id: params.id },
  });

  if (!existing || existing.companyId !== session.user.companyId) {
    return jsonError(404, "Not found");
  }

  await prisma.sale.delete({ where: { id: params.id } });

  return NextResponse.json({ status: "ok" });
}
