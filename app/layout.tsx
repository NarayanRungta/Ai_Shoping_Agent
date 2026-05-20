import type { Metadata } from "next";
import { DM_Serif_Display, Urbanist } from "next/font/google";
import "./globals.css";

const display = DM_Serif_Display({
  weight: ["400"],
  variable: "--font-display",
  subsets: ["latin"],
});

const sans = Urbanist({
  variable: "--font-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Orbit Cart | AI Shopping Agent",
  description: "An end-to-end AI shopping agent that assembles curated baskets with explainable picks.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${sans.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
