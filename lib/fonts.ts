import { Bricolage_Grotesque, Figtree } from "next/font/google";

const heading = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-bricolage",
  display: "swap",
});

const body = Figtree({
  subsets: ["latin"],
  variable: "--font-figtree",
  display: "swap",
});

export const fontVariables = `${heading.variable} ${body.variable}`;
