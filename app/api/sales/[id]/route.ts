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

  const sale = await prisma.sale.findUnique({
    where: { id: params.id },
  });

  if (sale && sale.companyId !== session.user.companyId) {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  if (!sale) {
    return NextResponse.json({ message: "Not found" }, { status: 404 });
  }

  return NextResponse.json(sale);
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
  const existing = await prisma.sale.findUnique({
    where: { id: params.id },
  });

  if (!existing || existing.companyId !== session.user.companyId) {
    return NextResponse.json({ message: "Not found" }, { status: 404 });
  }

  const sale = await prisma.sale.update({
    where: { id: params.id },
    data: {
      amount: parseNumber(payload.amount),
      saleDate: payload.saleDate ? new Date(payload.saleDate) : undefined,
      status: payload.status,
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
    return NextResponse.json({ message: error }, { status: 401 });
  }

  const roleCheck = requireAdminRole(session.user.role);

  if (roleCheck.error) {
    return NextResponse.json({ message: roleCheck.error }, { status: 403 });
  }

  const existing = await prisma.sale.findUnique({
    where: { id: params.id },
  });

  if (!existing || existing.companyId !== session.user.companyId) {
    return NextResponse.json({ message: "Not found" }, { status: 404 });
  }

  await prisma.sale.delete({ where: { id: params.id } });

  return NextResponse.json({ status: "ok" });
}
