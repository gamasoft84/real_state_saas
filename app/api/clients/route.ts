import { NextResponse } from "next/server";

import { requireAdminRole, requireSession } from "@/lib/auth-helpers";
import { jsonError } from "@/lib/api-responses";
import { prisma } from "@/lib/prisma";
import { clientCreateSchema } from "@/lib/validators";

export async function GET(request: Request) {
  const { session, error } = await requireSession();

  if (error || !session) {
    return jsonError(401, error ?? "Unauthorized");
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
    return jsonError(401, error ?? "Unauthorized");
  }

  const roleCheck = requireAdminRole(session.user.role);

  if (roleCheck.error) {
    return jsonError(403, roleCheck.error);
  }

  const payload = await request.json();
  const parsed = clientCreateSchema.safeParse(payload);

  if (!parsed.success) {
    return jsonError(400, "Invalid payload", parsed.error.flatten());
  }

  const data = parsed.data;
  const companyId = session.user.companyId;

  const client = await prisma.client.create({
    data: {
      companyId,
      name: data.name,
      email: data.email ?? null,
      phone: data.phone ?? null,
      notes: data.notes ?? null,
      leadStatus: data.leadStatus,
    },
  });

  return NextResponse.json(client, { status: 201 });
}
