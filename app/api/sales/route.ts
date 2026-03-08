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

export async function GET(request: Request) {
  const { session, error } = await requireSession();

  if (error || !session) {
    return NextResponse.json({ message: error }, { status: 401 });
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
    return NextResponse.json({ message: error }, { status: 401 });
  }

  const roleCheck = requireAdminRole(session.user.role);

  if (roleCheck.error) {
    return NextResponse.json({ message: roleCheck.error }, { status: 403 });
  }

  const payload = await request.json();
  const companyId = session.user.companyId;

  const sale = await prisma.sale.create({
    data: {
      companyId,
      propertyId: payload.propertyId,
      clientId: payload.clientId,
      userId: payload.userId,
      amount: parseNumber(payload.amount, 0),
      saleDate: payload.saleDate ? new Date(payload.saleDate) : new Date(),
      status: payload.status,
    },
  });

  return NextResponse.json(sale, { status: 201 });
}
