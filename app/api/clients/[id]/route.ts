import { NextResponse } from "next/server";

import { requireAdminRole, requireSession } from "@/lib/auth-helpers";
import { jsonError } from "@/lib/api-responses";
import { prisma } from "@/lib/prisma";
import { clientUpdateSchema } from "@/lib/validators";

export async function GET(
  _request: Request,
  { params }: { params: { id: string } }
) {
  const { session, error } = await requireSession();

  if (error || !session) {
    return jsonError(401, error ?? "Unauthorized");
  }

  const client = await prisma.client.findUnique({
    where: { id: params.id },
  });

  if (client && client.companyId !== session.user.companyId) {
    return jsonError(403, "Forbidden");
  }

  if (!client) {
    return jsonError(404, "Not found");
  }

  return NextResponse.json(client);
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
  const parsed = clientUpdateSchema.safeParse(payload);

  if (!parsed.success) {
    return jsonError(400, "Invalid payload", parsed.error.flatten());
  }

  const data = parsed.data;
  const existing = await prisma.client.findUnique({
    where: { id: params.id },
  });

  if (!existing || existing.companyId !== session.user.companyId) {
    return jsonError(404, "Not found");
  }

  const client = await prisma.client.update({
    where: { id: params.id },
    data: {
      name: data.name,
      email: data.email ?? null,
      phone: data.phone ?? null,
      notes: data.notes ?? null,
      leadStatus: data.leadStatus,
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
    return jsonError(401, error ?? "Unauthorized");
  }

  const roleCheck = requireAdminRole(session.user.role);

  if (roleCheck.error) {
    return jsonError(403, roleCheck.error);
  }

  const existing = await prisma.client.findUnique({
    where: { id: params.id },
  });

  if (!existing || existing.companyId !== session.user.companyId) {
    return jsonError(404, "Not found");
  }

  await prisma.client.delete({ where: { id: params.id } });

  return NextResponse.json({ status: "ok" });
}
