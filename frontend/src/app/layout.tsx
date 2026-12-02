import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Lead Follow-Up Tracker",
  description: "Track customer enquiries, follow-up dates, and overdue activities.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="bg-stone-100 text-zinc-900 antialiased selection:bg-zinc-900 selection:text-white">
        {children}
      </body>
    </html>
  );
}
