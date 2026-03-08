import type { DefaultSession } from "next-auth";
import "next-auth";
import "next-auth/jwt";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: string;
      companyId: string;
    } & DefaultSession["user"];
  }

  interface User {
    role: string;
    companyId: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    role?: string;
    companyId?: string;
    userId?: string;
  }
}
