import Craft from "@/components/Craft";
import Menu from "@/components/Menu";
import Nav from "@/components/Nav";
import SmoothScroll from "@/components/SmoothScroll";
import { photos, reviews, site } from "@/lib/site";

export default function Home() {
  return (
    <>
      <SmoothScroll />
      <Nav />
      <main>
        <Craft />
        <Menu />
        <section id="story" className="story">
          <p className="eyebrow">About us</p>
          <p className="story-line">A contemporary haven for style, culture and connection.</p>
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
        <section id="gallery" className="gallery">
          <h2>Gallery</h2>
          <ul>
            {photos.map((p) => (
              // eslint-disable-next-line @next/next/no-img-element -- already sized for the web
              <li key={p.src}><img src={p.src} alt={p.alt} loading="lazy" /></li>
            ))}
          </ul>
        </section>
        <section className="reviews">
          <h2>Guests say</h2>
          <ul>
            {reviews.map((r) => (
              <li key={r.name}><blockquote>{r.text}</blockquote><p>{r.name}</p></li>
            ))}
          </ul>
        </section>
        <section id="visit" className="visit">
          <h2>Find us</h2>
          <dl>
            {site.branches.map((b) => (
              <div key={b.name}>
                <dt>{b.name}</dt>
                <dd>{b.address}</dd>
                <dd><a href={b.map}>Get directions</a></dd>
              </div>
            ))}
            <div>
              <dt>Say hello</dt>
              {site.contacts.map((c) => (
                <dd key={c.phone}>{c.name}<br /><a href={`tel:${c.phone.replaceAll(" ", "")}`}>{c.phone}</a></dd>
              ))}
              <dd><a href={site.instagram}>Instagram</a></dd>
            </div>
          </dl>
        </section>
      </main>
      <footer className="footer">
        <span className="logo">MUMBASA</span>
        <span>© {site.owner}</span>
        <span>{site.tagline}</span>
        <a href={site.privacyUrl}>Privacy policy</a>
        <a href="#top">Back to top</a>
      </footer>
    </>
  );
}
