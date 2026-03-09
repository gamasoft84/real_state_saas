import { notFound } from "next/navigation";

import { requireAdminRole, requireSession } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";
import { getTheme, type ThemeKey } from "@/lib/themes";
import { ThemeSelector } from "@/components/ThemeSelector";

export default async function ThemeSettingsPage() {
  const { session, error } = await requireSession();

  if (error || !session) {
    notFound();
  }

  const roleCheck = requireAdminRole(session.user.role);

  if (roleCheck.error) {
    notFound();
  }

  const company = await prisma.company.findUnique({
    where: { id: session.user.companyId },
    select: { theme: true },
  });

  const theme = getTheme(company?.theme).key as ThemeKey;

  return (
    <main className="container py-10">
      <ThemeSelector initialTheme={theme} />
    </main>
  );
}
