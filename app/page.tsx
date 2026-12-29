import Link from "next/link";
import Craft from "@/components/Craft";
import Reviews from "@/components/Reviews";
import { site } from "@/lib/site";

export default function Home() {
  return (
    <main>
      <Craft />
      <section className="story">
        <p className="eyebrow">About us</p>
        <h2 className="story-line">A contemporary haven for style, culture and connection.</h2>
        <div className="story-body">
          <p>
            {site.tagline} Established in 2021, with three chic outlets in Indore and Pune, {site.name} has
            quickly become a lifestyle destination where modern sophistication meets vibrant energy.
          </p>
          <Link href="/about" className="pill">More about us</Link>
        </div>
      </section>
      <Reviews />
    </main>
  );
}
