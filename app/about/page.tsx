import type { Metadata } from "next";
import Reviews from "@/components/Reviews";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "About us" };

export default function AboutPage() {
  return (
    <main id="top" className="page">
      <section className="story">
          <p className="eyebrow">About us</p>
          <h1 className="story-line">A contemporary haven for style, culture and connection.</h1>
          <div className="story-body">
            <p>
              {site.tagline} Established in 2021, with three chic outlets in Indore and Pune, {site.name} has
              quickly become a lifestyle destination where modern sophistication meets vibrant energy. Each space
              is designed to reflect a cool, urban vibe, ideal for meaningful conversations, creative exchanges
              and unforgettable moments.
            </p>
            <p>
              Our vision is to expand across India, bringing our signature blend of class, taste and
              affordability to every corner of the country, while upholding the highest standards of hygiene
              and quality.
            </p>
          </div>
        </section>
      <Reviews />
    </main>
  );
}
