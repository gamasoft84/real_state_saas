import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";

export async function GET(
  _request: Request,
  { params }: { params: { id: string } }
) {
  const client = await prisma.client.findUnique({
    where: { id: params.id },
  });

  if (!client) {
    return NextResponse.json({ message: "Not found" }, { status: 404 });
  }

  return NextResponse.json(client);
}

export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  const payload = await request.json();

  const client = await prisma.client.update({
    where: { id: params.id },
    data: {
      name: payload.name,
      email: payload.email ?? null,
      phone: payload.phone ?? null,
      notes: payload.notes ?? null,
      leadStatus: payload.leadStatus,
    },
  });

  return NextResponse.json(client);
}

export async function DELETE(
  _request: Request,
  { params }: { params: { id: string } }
) {
  await prisma.client.delete({ where: { id: params.id } });

  return NextResponse.json({ status: "ok" });
}
