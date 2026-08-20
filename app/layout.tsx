import type { Metadata } from "next";
import { Sora, Inter, Ubuntu_Mono } from "next/font/google";
import "./globals.css";
import SmoothScrollProvider from "@/components/SmoothScrollProvider";
import GrainOverlay from "@/components/GrainOverlay";
import Nav from "@/components/Nav";
import ScrollProgress from "@/components/ScrollProgress";
import CursorTrail from "@/components/CursorTrail";

const sora = Sora({
  variable: "--font-sora",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const ubuntuMono = Ubuntu_Mono({
  variable: "--font-ubuntu-mono",
  subsets: ["latin"],
  weight: ["400", "700"],
});

export const metadata: Metadata = {
  title: "Verascope — autonomous research agent",
  description:
    "Plans, searches real sources, and verifies every claim against them with an independent NLI model before writing a cited report — with a live faithfulness score, not a promise.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${sora.variable} ${inter.variable} ${ubuntuMono.variable} h-full`}>
      <body className="min-h-full flex flex-col bg-void text-paper font-body antialiased">
        <SmoothScrollProvider>
          <GrainOverlay />
          <ScrollProgress />
          <CursorTrail />
          <Nav />
          {children}
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
