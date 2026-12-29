import type { Metadata, Viewport } from "next";
import { Figtree, Libre_Caslon_Condensed, Outfit, Patrick_Hand_SC } from "next/font/google";
import Footer from "@/components/Footer";
import Nav from "@/components/Nav";
import SmoothScroll from "@/components/SmoothScroll";
import { site } from "@/lib/site";
import "./globals.css";

const display = Libre_Caslon_Condensed({ subsets: ["latin"], variable: "--f-display", adjustFontFallback: false, fallback: ["Times New Roman", "serif"] });
const body = Figtree({ subsets: ["latin"], variable: "--f-body" });
const logo = Outfit({ subsets: ["latin"], variable: "--f-logo" });
const chalk = Patrick_Hand_SC({ subsets: ["latin"], weight: "400", variable: "--f-chalk" });

export const metadata: Metadata = { title: { default: `${site.name} | Community driven café in Indore and Pune`, template: `%s | ${site.name}` }, description: site.tagline };
export const viewport: Viewport = { themeColor: "#f4ecdf" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${logo.variable} ${chalk.variable}`}>
      <body>
        <SmoothScroll />
        <Nav />
        {children}
        <Footer />
      </body>
    </html>
  );
}
