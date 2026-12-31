import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Pinyon_Script } from "next/font/google";
import { Music } from "@/components/Music";
import { couple, music } from "@/content";
import "./globals.css";

const pinyon = Pinyon_Script({ variable: "--font-pinyon", weight: "400", subsets: ["latin"] });
const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  weight: ["500", "600"],
  style: ["normal", "italic"],
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: `${couple.groom} & ${couple.bride} — The Wedding`,
  description: `Join us as we celebrate the wedding of ${couple.groom} and ${couple.bride}.`,
};

export const viewport: Viewport = { themeColor: "#fbf6ec" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${pinyon.variable} ${cormorant.variable} antialiased`}>
      <body className="min-h-dvh">
        <main className="overflow-clip">{children}</main>
        <Music songs={music} />
      </body>
    </html>
  );
}
