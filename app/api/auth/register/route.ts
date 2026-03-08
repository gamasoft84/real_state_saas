import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";

import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  const payload = await request.json();

  if (!payload.email || !payload.password || !payload.companyId) {
    return NextResponse.json(
      { message: "Missing required fields" },
      { status: 400 }
    );
  }

  const passwordHash = await bcrypt.hash(payload.password, 12);

  const user = await prisma.user.create({
    data: {
      companyId: payload.companyId,
      name: payload.name ?? payload.email,
      email: payload.email,
      passwordHash,
      role: payload.role ?? "agent",
      status: "active",
      phone: payload.phone ?? null,
      whatsappNumber: payload.whatsappNumber ?? null,
    },
  });

  return NextResponse.json({
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    companyId: user.companyId,
  });
}
