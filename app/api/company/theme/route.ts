import { NextResponse } from "next/server";

import { requireAdminRole, requireSession } from "@/lib/auth-helpers";
import { jsonError } from "@/lib/api-responses";
import { prisma } from "@/lib/prisma";
import { getThemeKeys } from "@/lib/themes";

export async function PATCH(request: Request) {
  const { session, error } = await requireSession();

  if (error || !session) {
    return jsonError(401, error ?? "Unauthorized");
  }

  const roleCheck = requireAdminRole(session.user.role);

  if (roleCheck.error) {
    return jsonError(403, roleCheck.error);
  }

  const payload = await request.json();
  const theme = String(payload?.theme ?? "");

  if (!getThemeKeys().includes(theme as never)) {
    return jsonError(400, "Tema invalido");
  }

  const company = await prisma.company.update({
    where: { id: session.user.companyId },
    data: { theme },
    select: { theme: true },
  });

  return NextResponse.json(company);
}
