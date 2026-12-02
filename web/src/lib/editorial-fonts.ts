import { Inter, Playfair_Display } from "next/font/google";

/** The landing's type pair, shared by every surface that wears the editorial look (landing, app shell, public pages). */
export const serif = Playfair_Display({ subsets: ["latin", "vietnamese"], variable: "--font-serif-loaded", display: "swap", style: ["normal", "italic"] });
export const inter = Inter({ subsets: ["latin", "vietnamese"], variable: "--font-inter-loaded", display: "swap" });
export const editorialFonts = `${serif.variable} ${inter.variable}`;
