import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import "./globals.css";

const outfit = Outfit({
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "SentX Codex | Hedera NFT Gallery",
  description: "A premium NFT gallery for the Dummy Generator collection on Hedera Hashgraph.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${outfit.className} antialiased`}
      suppressHydrationWarning
    >
      <body>{children}</body>
    </html>
  );
}
