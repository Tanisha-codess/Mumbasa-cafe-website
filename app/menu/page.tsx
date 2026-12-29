import type { Metadata } from "next";
import Menu from "@/components/Menu";

export const metadata: Metadata = { title: "Menu" };

export default function MenuPage() {
  return (
    <main id="top" className="page">
      <Menu />
    </main>
  );
}
