import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { PcbTraces } from "@/components/ui/PcbTraces";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Swornim Khatiwada",
  description:
    "Portfolio of Swornim Khatiwada, an Electrical Engineering and Mathematics student at the University of Queensland.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable} data-scroll-behavior="smooth">
      <body className="relative min-h-dvh font-sans antialiased">
        <PcbTraces />
        <Navbar />
        {children}
        <Footer />
      </body>
    </html>
  );
}
