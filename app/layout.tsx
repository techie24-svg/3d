import type { Metadata } from "next";
import {
  Bebas_Neue,
  Dancing_Script,
  Fredoka,
  Noto_Sans_Devanagari,
  Pacifico,
  Playfair_Display,
  Poppins,
} from "next/font/google";
import { AnnouncementBar } from "@/components/AnnouncementBar";
import { SiteChrome } from "@/components/SiteChrome";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { WhatsAppFab } from "@/components/WhatsAppFab";
import "./globals.css";

const poppins = Poppins({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-poppins" });
const playfair = Playfair_Display({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-playfair" });
const pacifico = Pacifico({ subsets: ["latin"], weight: "400", variable: "--font-pacifico" });
const bebas = Bebas_Neue({ subsets: ["latin"], weight: "400", variable: "--font-bebas" });
const fredoka = Fredoka({ subsets: ["latin"], variable: "--font-fredoka" });
const dancing = Dancing_Script({ subsets: ["latin"], variable: "--font-dancing" });
const devanagari = Noto_Sans_Devanagari({
  subsets: ["devanagari", "latin"],
  weight: ["400", "700"],
  variable: "--font-devanagari",
});

export const metadata: Metadata = {
  title: "CustomPrint | Personalised 3D printed gifts made in India",
  description:
    "Design your own 3D printed gift. Add a name or photo, pick colours and fonts, and see a preview before you pay.",
};

const fontVariables = [
  poppins,
  playfair,
  pacifico,
  bebas,
  fredoka,
  dancing,
  devanagari,
]
  .map((f) => f.variable)
  .join(" ");

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${fontVariables} antialiased`}>
      <body className="flex min-h-screen flex-col font-sans">
        <SiteChrome
          top={
            <>
              <AnnouncementBar />
              <SiteHeader />
            </>
          }
          bottom={
            <>
              <SiteFooter />
              <WhatsAppFab />
            </>
          }
        >
          {children}
        </SiteChrome>
      </body>
    </html>
  );
}
