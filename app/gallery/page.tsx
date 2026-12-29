import type { Metadata } from "next";
import { photos } from "@/lib/site";

export const metadata: Metadata = { title: "Gallery" };

export default function GalleryPage() {
  return (
    <main id="top" className="page">
        <section className="gallery">
          <h1>Gallery</h1>
          <ul>
            {photos.map((p) => (
              // eslint-disable-next-line @next/next/no-img-element -- already sized for the web
              <li key={p.src}><img src={p.src} alt={p.alt} /></li>
            ))}
          </ul>
        </section>
    </main>
  );
}
