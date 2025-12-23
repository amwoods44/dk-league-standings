import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DK League Standings",
  description: "DraftKings-style fantasy league standings tracker",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased min-h-screen">
        <main className="max-w-6xl mx-auto px-4 pb-12">
          {children}
        </main>
      </body>
    </html>
  );
}

