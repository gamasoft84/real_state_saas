import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const companyId = searchParams.get("companyId") ?? undefined;

  const clients = await prisma.client.findMany({
    where: companyId ? { companyId } : undefined,
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(clients);
}

export async function POST(request: Request) {
  const payload = await request.json();

  const client = await prisma.client.create({
    data: {
      companyId: payload.companyId,
      name: payload.name,
      email: payload.email ?? null,
      phone: payload.phone ?? null,
      notes: payload.notes ?? null,
      leadStatus: payload.leadStatus,
    },
  });

  return NextResponse.json(client, { status: 201 });
}
