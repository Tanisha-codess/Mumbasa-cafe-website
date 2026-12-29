import Craft from "@/components/Craft";
import Menu from "@/components/Menu";
import Nav from "@/components/Nav";
import SmoothScroll from "@/components/SmoothScroll";
import { site } from "@/lib/site";

export default function Home() {
  return (
    <>
      <SmoothScroll />
      <Nav />
      <main>
        <Craft />
        <Menu />
        <section id="story" className="story">
          <p className="eyebrow">Our story</p>
          <p className="story-line">
            One bagel, toasted dark. Then one good thing at a time, until it needs both hands.
          </p>
          <p className="story-body">
            {site.name} keeps the counter open so you can watch every layer go on. Sit in with a
            coffee, or take it with you while it is still warm.
          </p>
        </section>
        <section id="visit" className="visit">
          <h2>Come hungry</h2>
          <dl>
            <div>
              <dt>Find us</dt>
              {site.address.map((l) => <dd key={l}>{l}</dd>)}
            </div>
            <div>
              <dt>Open</dt>
              {site.hours.map((h) => <dd key={h.days}>{h.days}<br />{h.time}</dd>)}
            </div>
            {(site.phone || site.email || site.instagram) && (
              <div>
                <dt>Say hello</dt>
                {site.phone && <dd><a href={`tel:${site.phone}`}>{site.phone}</a></dd>}
                {site.email && <dd><a href={`mailto:${site.email}`}>{site.email}</a></dd>}
                {site.instagram && <dd><a href={site.instagram}>Instagram</a></dd>}
              </div>
            )}
          </dl>
        </section>
      </main>
      <footer className="footer">
        <span className="logo">{site.logo}</span>
        <span>{site.tagline}</span>
        <a href="#top">Back to top</a>
      </footer>
    </>
  );
}
