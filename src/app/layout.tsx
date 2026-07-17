import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/app/components/Navbar";
import SessionWrapper from "@/app/components/SessionWrapper";

export const metadata: Metadata = {
  title: "Stock App",
  description: "Track your stocks",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-gray-950 text-white min-h-screen">
        <SessionWrapper>
          <Navbar />
          {children}
        </SessionWrapper>
      </body>
    </html>
  );
}