import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Pinyon_Script } from "next/font/google";
import { Music } from "@/components/Music";
import { SwipeBack } from "@/components/SwipeBack";
import { couple, date, photos, siteUrl, venue } from "@/content";
import "./globals.css";

const pinyon = Pinyon_Script({ variable: "--font-pinyon", weight: "400", subsets: ["latin"] });
const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  weight: ["500", "600"],
  style: ["normal", "italic"],
  subsets: ["latin"],
});

const names = `${couple.groom} & ${couple.bride}`;

// Next copies the title and description of each page into its link preview.
export const metadata: Metadata = {
  metadataBase: siteUrl ? new URL(siteUrl) : undefined,
  title: `${names} — The Wedding`,
  description: `Join us as we celebrate the wedding of ${couple.groom} and ${couple.bride} on ${date.long} at ${venue.name}, ${venue.address}.`,
  openGraph: { type: "website", siteName: `${names} — The Wedding`, images: [{ url: photos.share, alt: names }] },
};

export const viewport: Viewport = { themeColor: "#fbf6ec" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${pinyon.variable} ${cormorant.variable} antialiased`}>
      <body className="min-h-dvh">
        <main className="overflow-clip">{children}</main>
        <Music />
        <SwipeBack />
      </body>
    </html>
  );
}
