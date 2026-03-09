import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Toaster } from "sonner";
import { Header } from "@/components/layout/header";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "NagaraSetu — Report Civic Issues in Hyderabad",
  description:
    "Report potholes, drainage issues, water problems, and more in Hyderabad. Community-driven civic issue tracking.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#c9512e" />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased h-dvh flex flex-col`}
      >
        <Header />
        <main className="flex-1 flex flex-col overflow-auto">{children}</main>
        <Toaster position="top-center" />
      </body>
    </html>
  );
}
