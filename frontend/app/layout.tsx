/**
 * app/layout.tsx — Root layout
 * Wraps every page with fonts and global structure.
 */

import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "ZeroTrace — Zero Trust Security Demo",
  description:
    "A university demonstration of Zero Trust security architecture. " +
    "Built with Next.js and FastAPI. Demonstrates risk-based access control, " +
    "role-based dashboards, and audit logging.",
  keywords: ["zero trust", "cybersecurity", "university project", "SABSA", "TOGAF"],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.className}>
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
