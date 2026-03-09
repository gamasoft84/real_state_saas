import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AppHeader } from "@/components/AppHeader";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { getTheme } from "@/lib/themes";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Gamasoft Real Estate SaaS",
  description: "Plataforma SaaS inmobiliaria moderna y escalable.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await auth();
  const companyId = session?.user?.companyId;
  const company = companyId
    ? await prisma.company.findUnique({
        where: { id: companyId },
        select: { theme: true },
      })
    : null;
  const theme = getTheme(company?.theme);

  return (
    <html lang="es">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
        style={{
          ...theme.vars,
          backgroundColor: theme.pageBg,
          color: theme.vars["--ink"],
        }}
      >
        <AppHeader />
        {children}
      </body>
    </html>
  );
}
