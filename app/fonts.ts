import { Bricolage_Grotesque, Inter } from "next/font/google";

// Self-hosted by next/font: no request to Google in the browser and no layout shift.
export const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
export const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-bricolage",
  display: "swap",
  axes: ["opsz"],
});
