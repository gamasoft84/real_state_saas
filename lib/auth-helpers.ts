import { auth } from "@/auth";

export async function requireSession() {
  const session = await auth();

  if (!session?.user) {
    return { error: "Unauthorized", session: null };
  }

  return { session, error: null };
}

export function requireAdminRole(role?: string) {
  if (!role || (role !== "admin" && role !== "superadmin")) {
    return { error: "Forbidden" };
  }

  return { error: null };
}
