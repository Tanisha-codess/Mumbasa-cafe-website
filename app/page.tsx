import Link from "next/link";
import Craft from "@/components/Craft";
import Reviews from "@/components/Reviews";
import { Doodle, Sticker, type StickerName } from "@/components/Stickers";
import { menu, site } from "@/lib/site";
import "./home.css";

const slug = (title: string) => title.toLowerCase().replace(/[^a-z]+/g, "-");
const dishes = menu.flatMap((s) => s.items);
// Names and prices come from the menu data, so they cannot drift from the menu page.
const dish = (name: string) => dishes.find((d) => d.name === name)!;

const cravings: { title: string; line: string; section: string; sticker: StickerName; picks: string[] }[] = [
  { title: "Chai & coffee", line: "For long conversations.", section: "Hot, with milk", sticker: "chai", picks: ["Chai (Ilaichi/Adrak)", "Cappuccino", "Flat White"] },
  { title: "Cold & creamy", line: "For warm afternoons.", section: "Shakes", sticker: "coffee", picks: ["Classic Cold Coffee", "Oreo Shake", "Lotus Biscoff Shake"] },
  { title: "Between bread", line: "For serious hunger.", section: "Sandwiches", sticker: "sandwich", picks: ["Indori Masala Sandwich", "Paneer Makhni Sandwich", "Mumbasa Club Special"] },
  { title: "Cheesy business", line: "For sharing. Or not.", section: "Pizzas", sticker: "pizza", picks: ["Cheese Margherita Pizza", "Spicy Paneer Pizza", "Mac n Cheese"] },
  { title: "Slurp season", line: "For comfort in a bowl.", section: "Maggi", sticker: "maggi", picks: ["Classic Masala Maggi", "Punjabi Tadka Maggi", "Korean Styled Ramen"] },
  { title: "Sweet ending", line: "For one more reason to stay.", section: "Desserts", sticker: "donut", picks: ["Choco Brownie with Ice Cream", "Churros", "Instant Donuts"] },
];

const ticker = ["Mumbaiya Vada-Pao", "Peri Fries", "Vietnamese Express", "Paneer Kathi Roll", "Butter Pav Bhaji", "Blue Ocean Mojito", "Falafel Sub", "Churros"];

const facts = [
  ["2021", "Pouring since"],
  ["3", "Outlets in Indore and Pune"],
  [`${dishes.length}`, "Things on the menu"],
  [`₹${dish("Chai (Ilaichi/Adrak)").price}`, "Where chai starts"],
];

export default function Home() {
  return (
    <main className="home">
      <Craft />

      <div className="ticker" aria-hidden="true">
        <div>
          {[...ticker, ...ticker].map((t, i) => <span key={i}>{t}<Doodle name="star" /></span>)}
        </div>
      </div>

      <section className="cravings">
        <header>
          <p className="eyebrow">From our kitchen</p>
          <h2>What are you <span className="marked">craving?<Doodle name="squiggle" /></span></h2>
          <p>Desi favourites, café classics and a few global detours. Pick a mood and dig in.</p>
        </header>
        <ul>
          {cravings.map((c) => (
            <li key={c.title}>
              <Sticker name={c.sticker} />
              <h3>{c.title}</h3>
              <p>{c.line}</p>
              <dl>
                {c.picks.map((p) => <div key={p}><dt>{p}</dt><dd>₹{dish(p).price}</dd></div>)}
              </dl>
              <Link href={`/menu#${slug(c.section)}`}>See more<span className="sr-only"> {c.title}</span> →</Link>
            </li>
          ))}
        </ul>
        <Link href="/menu" className="pill">Open the full menu</Link>
      </section>

      <section className="hangout">
        <Sticker name="burger" className="s1" />
        <Sticker name="fries" className="s2" />
        <p className="eyebrow">About us</p>
        <h2>Come for the coffee, stay for the company</h2>
        <p>
          We are an absolute “Community Driven” café. Since 2021, {site.name} has been a place for good food at
          pocket-friendly prices, easy conversations and creative exchanges, in spaces with a cool, urban vibe.
        </p>
        <ul className="facts">
          {facts.map(([n, label]) => <li key={label}><strong>{n}</strong><span>{label}</span></li>)}
        </ul>
        <Link href="/about" className="pill">Our story</Link>
      </section>

      <Reviews />

      <section className="tables">
        <header>
          <h2>Find your table</h2>
          <p className="note">three spots, one vibe<Doodle name="arrow" /></p>
        </header>
        <ul>
          {site.branches.map((b) => (
            <li key={b.name}>
              <h3>{b.name}</h3>
              <p>{b.address}</p>
              <a href={b.map}>Get directions →</a>
            </li>
          ))}
        </ul>
        <div className="order-in">
          <Sticker name="coffee" />
          <p>Staying in today?<br />We will come to you.</p>
          <a href={site.orderUrl} className="pill">Order online</a>
        </div>
      </section>
    </main>
  );
}
