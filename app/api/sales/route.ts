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

  const sales = await prisma.sale.findMany({
    where: companyId ? { companyId } : undefined,
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(sales);
}

export async function POST(request: Request) {
  const payload = await request.json();

  const sale = await prisma.sale.create({
    data: {
      companyId: payload.companyId,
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
