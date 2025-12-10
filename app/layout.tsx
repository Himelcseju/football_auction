import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import LiveAuctionBanner from "@/components/LiveAuctionBanner";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Football Player Live Auction System",
  description: "Real-time live auction system for football players",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <LiveAuctionBanner />
        {children}
      </body>
    </html>
  );
}

