import type { Metadata } from "next";
import { UpdateChecker } from "@/components/UpdateChecker";
import { Analytics } from "@vercel/analytics/next";
import { DM_Sans, Newsreader, Outfit } from "next/font/google";
import "katex/dist/katex.min.css";
import "./globals.css";

const inter = DM_Sans({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

// Outfit is the geometric, Futura-style face behind every heading and the
// sidebar (globals.css maps --font-sans to it). Removing it drops the whole
// site back to the system font.
const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

const newsreader = Newsreader({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-newsreader",
  display: "swap",
  // Newsreader optical sizing makes it perfect for editorial interfaces
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.b2bwithkwamina.com"),
  title: "B2BwKwamina",
  applicationName: "B2BwKwamina",
  description: "The premium interactive university learning platform for the college of engineering.",
  appleWebApp: { title: "B2BwKwamina" },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    shortcut: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${newsreader.variable} ${outfit.variable}`} suppressHydrationWarning>
      <body className="antialiased selection:bg-[#F8DFC2] selection:text-black">
        {children}
        <Analytics />
        <UpdateChecker />
      </body>
    </html>
  );
}
