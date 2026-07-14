import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "C360 · Loan Comparison Tool",
  description:
    "Prototype — Loan Comparison & Refinancing Recommendation widget for the Connect360 broker dashboard",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      {/* suppressHydrationWarning: browser extensions inject attributes into <body> before hydration */}
      <body className="antialiased" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
