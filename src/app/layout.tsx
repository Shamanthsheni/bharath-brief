import type { Metadata } from "next";
import { Manrope, Fraunces, Poppins } from "next/font/google";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import "./globals.css";

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-manrope",
  display: "swap",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-fraunces",
  display: "swap",
});

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-poppins",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Bharat Brief — India's Open Problem Intelligence Platform",
    template: "%s | Bharat Brief",
  },
  description:
    "Discover real-world challenges across India through news, government data, and communities. Explore research-backed problem briefs and identify opportunities worth solving.",
  keywords: [
    "India problems", "startup ideas India", "problem intelligence",
    "market research India", "social impact", "open intelligence",
  ],
  authors: [{ name: "Bharat Brief" }],
  openGraph: {
    title: "Bharat Brief — India's Open Problem Intelligence Platform",
    description: "India has problems. We find the opportunities.",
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
    <html lang="en" className={`h-full antialiased ${manrope.variable} ${fraunces.variable} ${poppins.variable}`}>
      <body className="min-h-full flex flex-col font-sans bg-[#FAF8F5]">
        <Nav />
        <main className="flex-1 bg-[#FAF8F5]">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
