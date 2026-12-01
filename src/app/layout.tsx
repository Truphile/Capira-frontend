import type { Metadata } from "next";
import { Shell } from "@/components/Shell";
import "./globals.css";

export const metadata: Metadata = {
  title: "Capira — RWA Tokenization & Yield Distribution Engine",
  description:
    "Institutional lifecycle orchestration for Stellar-based Real-World Assets: minting, compliance guard, snapshots, bulk disbursement, and double-entry accounting.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
