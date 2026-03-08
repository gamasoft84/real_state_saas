import { NextResponse } from "next/server";

import { requireAdminRole, requireSession } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const { session, error } = await requireSession();

  if (error || !session) {
    return NextResponse.json({ message: error }, { status: 401 });
  }

  const companyId = session.user.companyId;

  const clients = await prisma.client.findMany({
    where: { companyId },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(clients);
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

  const client = await prisma.client.create({
    data: {
      companyId,
      name: payload.name,
      email: payload.email ?? null,
      phone: payload.phone ?? null,
      notes: payload.notes ?? null,
      leadStatus: payload.leadStatus,
    },
  });

  return NextResponse.json(client, { status: 201 });
}
