import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ATM Bank — Digital Banking Portal",
  description: "Full-stack banking application with authentication, transfers, and transaction history.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased bg-slate-950 text-slate-100 font-sans">
        {children}
      </body>
    </html>
  );
}
