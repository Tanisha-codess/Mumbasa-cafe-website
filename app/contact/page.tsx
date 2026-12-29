import type { Metadata } from "next";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Contact" };

export default function ContactPage() {
  return (
    <main id="top" className="page">
        <section className="visit">
          <h1>Find us</h1>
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
  );
}
