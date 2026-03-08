import { NextResponse } from "next/server";

import { requireAdminRole, requireSession } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";

export async function GET(
  _request: Request,
  { params }: { params: { id: string } }
) {
  const { session, error } = await requireSession();

  if (error || !session) {
    return NextResponse.json({ message: error }, { status: 401 });
  }

  const client = await prisma.client.findUnique({
    where: { id: params.id },
  });

  if (client && client.companyId !== session.user.companyId) {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  if (!client) {
    return NextResponse.json({ message: "Not found" }, { status: 404 });
  }

  return NextResponse.json(client);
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
  const existing = await prisma.client.findUnique({
    where: { id: params.id },
  });

  if (!existing || existing.companyId !== session.user.companyId) {
    return NextResponse.json({ message: "Not found" }, { status: 404 });
  }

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
  const { session, error } = await requireSession();

  if (error || !session) {
    return NextResponse.json({ message: error }, { status: 401 });
  }

  const roleCheck = requireAdminRole(session.user.role);

  if (roleCheck.error) {
    return NextResponse.json({ message: roleCheck.error }, { status: 403 });
  }

  const existing = await prisma.client.findUnique({
    where: { id: params.id },
  });

  if (!existing || existing.companyId !== session.user.companyId) {
    return NextResponse.json({ message: "Not found" }, { status: 404 });
  }

  await prisma.client.delete({ where: { id: params.id } });

  return NextResponse.json({ status: "ok" });
}
