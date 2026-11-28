import type { Metadata } from "next";
import {
  Bebas_Neue,
  Noto_Sans_Devanagari,
  Pacifico,
  Playfair_Display,
  Poppins,
} from "next/font/google";
import Link from "next/link";
import "./globals.css";

const poppins = Poppins({ subsets: ["latin"], weight: ["400", "600", "700"], variable: "--font-poppins" });
const playfair = Playfair_Display({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-playfair" });
const pacifico = Pacifico({ subsets: ["latin"], weight: "400", variable: "--font-pacifico" });
const bebas = Bebas_Neue({ subsets: ["latin"], weight: "400", variable: "--font-bebas" });
const devanagari = Noto_Sans_Devanagari({
  subsets: ["devanagari", "latin"],
  weight: ["400", "700"],
  variable: "--font-devanagari",
});

export const metadata: Metadata = {
  title: "CustomPrint | Personalised 3D printed gifts",
  description: "Design your own 3D printed gift: pick a font, colors, and your text or photo.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${poppins.variable} ${playfair.variable} ${pacifico.variable} ${bebas.variable} ${devanagari.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <header className="border-b border-black/5 bg-white/70 backdrop-blur">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
            <Link href="/" className="text-xl font-bold tracking-tight">
              CustomPrint
            </Link>
            <span className="text-sm text-black/60">Made in India</span>
          </div>
        </header>
        <main className="flex-1">{children}</main>
        <footer className="border-t border-black/5 py-8 text-center text-sm text-black/50">
          Made to order, 3D printed in India.
        </footer>
      </body>
    </html>
  );
}
