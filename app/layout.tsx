import "@fontsource/instrument-sans/latin-400.css";
import "@fontsource/instrument-sans/latin-600.css";
import "@fontsource/instrument-serif/latin-400.css";
import "./globals.css";
import { brand } from "./brand";
export const metadata = {
  title: brand.name + " — " + brand.tag,
  description:
    "Discover complete outfits and build a personal edit in DRESLA Studio.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
