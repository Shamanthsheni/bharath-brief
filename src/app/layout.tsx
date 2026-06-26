import type { Metadata } from "next";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Bharat Brief — India's Problem Intelligence Platform",
    template: "%s | Bharat Brief",
  },
  description:
    "Real startup problems from India. Sourced daily from news, government data, and communities. Actionable briefs with market size and validation steps.",
  keywords: [
    "India problems", "startup ideas India", "problem intelligence",
    "market research India", "social impact", "rural India",
  ],
  authors: [{ name: "Bharat Brief" }],
  openGraph: {
    title: "Bharat Brief — India's Problem Intelligence Platform",
    description: "Real startup problems from India, structured for solvers.",
    url: "https://bharatbrief.vercel.app",
    siteName: "Bharat Brief",
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Bharat Brief",
    description: "India's Open Problem Intelligence Platform",
  },
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://bharatbrief.vercel.app"),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body
        className="min-h-full flex flex-col"
        style={{ fontFamily: "var(--font-body)" }}
      >
        <Nav />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
