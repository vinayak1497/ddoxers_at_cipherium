import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { AppNav } from "@/components/app-nav";
import { EmergencyEventsListener } from "@/components/emergency-events-listener";
import { Providers } from "@/components/providers";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "GuardianAI Backend Orchestration Layer",
  description:
    "Dynamic Next.js orchestration dashboard for cybersecurity telemetry, anomaly detection, and guided remediation.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} antialiased`}>
        <Providers>
          <EmergencyEventsListener />
          <div className="min-h-screen bg-slate-50">
            <AppNav />
            <main className="mx-auto max-w-7xl px-6 py-8">{children}</main>
          </div>
        </Providers>
      </body>
    </html>
  );
}
