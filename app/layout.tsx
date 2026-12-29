import type { Metadata } from "next";
import { Courier_Prime, Inter } from "next/font/google";
import "./globals.css";

// Inter for the interface, Courier Prime for script text (it looks like a real screenplay).
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const courier = Courier_Prime({
  variable: "--font-courier",
  subsets: ["latin"],
  weight: ["400", "700"],
});

export const metadata: Metadata = {
  // Share-preview images need a full web address. This is the live demo's home.
  metadataBase: new URL("https://coact-rehearse.vercel.app"),
  title: "Coact Rehearse",
  description: "An AI reader for actors' self-tapes.",
  openGraph: {
    title: "Coact Rehearse",
    description: "An AI reader for actors' self-tapes.",
    siteName: "Coact Rehearse",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${courier.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
