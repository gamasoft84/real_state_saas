import { NextResponse } from "next/server";

import { requireAdminRole, requireSession } from "@/lib/auth-helpers";
import { jsonError } from "@/lib/api-responses";
import { prisma } from "@/lib/prisma";
import { saleCreateSchema } from "@/lib/validators";

export async function GET(request: Request) {
  const { session, error } = await requireSession();

  if (error || !session) {
    return jsonError(401, error ?? "Unauthorized");
  }

  const companyId = session.user.companyId;

  const sales = await prisma.sale.findMany({
    where: { companyId },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(sales);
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
  const parsed = saleCreateSchema.safeParse(payload);

  if (!parsed.success) {
    return jsonError(400, "Invalid payload", parsed.error.flatten());
  }

  const data = parsed.data;
  const companyId = session.user.companyId;

  const sale = await prisma.sale.create({
    data: {
      companyId,
      propertyId: data.propertyId,
      clientId: data.clientId,
      userId: data.userId,
      amount: data.amount,
      saleDate: data.saleDate ?? new Date(),
      status: data.status,
    },
  });

  return NextResponse.json(sale, { status: 201 });
}
