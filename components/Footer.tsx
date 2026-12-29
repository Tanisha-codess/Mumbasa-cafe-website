import Link from "next/link";
import { Doodle, Sticker } from "@/components/Stickers";
import { site } from "@/lib/site";

const pages = [["/", "Home"], ["/menu", "Menu"], ["/about", "About"], ["/gallery", "Gallery"], ["/contact", "Contact"]] as const;

export default function Footer() {
  return (
    <footer className="footer">
      <div className="awning" aria-hidden="true" />

      <div className="foot-hello">
        <Sticker name="chai" className="f1" />
        <p className="note">one more cup?<Doodle name="heart" /></p>
        <h2>See you at the counter</h2>
        <div className="actions">
          <a href={site.orderUrl} className="pill">Order online</a>
          <Link href="/contact" className="pill ghost">Find an outlet</Link>
        </div>
        <Sticker name="donut" className="f2" />
      </div>

      <div className="foot-cols">
        <nav aria-label="Footer">
          <h3>Explore</h3>
          {pages.map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}
        </nav>
        <div>
          <h3>Drop by</h3>
          {site.branches.map((b) => <a key={b.name} href={b.map}>{b.name}</a>)}
        </div>
        <div>
          <h3>Say hello</h3>
          {site.contacts.map((c) => <a key={c.phone} href={`tel:${c.phone.replaceAll(" ", "")}`}>{c.phone}</a>)}
          <a href={site.instagram}>Instagram</a>
        </div>
      </div>

      <svg className="foot-word" viewBox="0 0 1000 176" role="img" aria-label={site.name}>
        <text x="0" y="170" textLength="1000" lengthAdjust="spacingAndGlyphs">MUMBASA</text>
      </svg>

      <div className="foot-base">
        <span>© {site.owner}</span>
        <span>{site.tagline}</span>
        <a href={site.privacyUrl}>Privacy policy</a>
        <a href="#top">Back to top ↑</a>
      </div>
    </footer>
  );
}
