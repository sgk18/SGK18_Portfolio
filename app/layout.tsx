import type { Metadata } from "next";
import { Handjet, Hanken_Grotesk, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import LenisProvider from "@/components/providers/LenisProvider";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-heading",
  display: "swap",
});

const handjet = Handjet({
  subsets: ["latin"],
  variable: "--font-handjet",
  display: "swap",
});

const hanken = Hanken_Grotesk({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Suryachalam V M | Full-stack product engineer",
  description:
    "Portfolio of Suryachalam V M, a full-stack product engineer in Bengaluru who builds web and mobile products end to end.",
  keywords: ["Software Engineer", "Full Stack Developer", "React", "Next.js", "Portfolio"],
  authors: [{ name: "Suryachalam V M" }],
  icons: {
    icon: [
      { url: "/logo.png", sizes: "any", type: "image/png" },
      { url: "/logo.png", sizes: "32x32", type: "image/png" },
      { url: "/logo.png", sizes: "16x16", type: "image/png" },
    ],
    shortcut: "/logo.png",
    apple: "/logo.png",
  },
  manifest: "/site.webmanifest",
  openGraph: {
    title: "Suryachalam V M | Full-stack product engineer",
    description: "Web and mobile products, built end to end in Bengaluru.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${handjet.variable} ${hanken.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable}`} suppressHydrationWarning>
      <body className="min-h-screen bg-paper text-ink font-sans antialiased">
        <LenisProvider />
        {children}
      </body>
    </html>
  );
}

