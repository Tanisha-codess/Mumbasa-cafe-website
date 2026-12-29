"use client";
/* eslint-disable @next/next/no-img-element -- layers are pre-sized and must decode before the first scroll */
import Link from "next/link";
import { useRef, type CSSProperties } from "react";
import gsap from "gsap";
import { createPlayer } from "@/lib/frames";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { site } from "@/lib/site";
import { Arrow, Bag, Left, Right } from "./Icons";
import { Doodle, Sticker } from "./Stickers";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/** The drink is one pre-rendered sequence, 48 frames per page section (render/drink.py). */
const FRAMES = 241;
const IDS = ["top", "ingredients", "quality", "fresh", "stacked", "bite"];
const LABELS = ["Welcome", "Variety", "Fresh ingredients", "Best taste", "Food delivery", "Order"];
const frameSrc = (i: number) => `/drink/${String(i).padStart(3, "0")}.webp`;

export default function Craft() {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useGSAP(() => {
    const el = root.current!, cv = canvas.current!;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const spin = { f: 0 };
    // Phones take every other frame: half the download, and blending fills the gaps.
    const player = createPlayer(cv, FRAMES, frameSrc, matchMedia("(max-width: 760px)").matches ? 2 : 1);
    // The picture eases after the scroll position, so uneven wheel or finger steps still play evenly.
    let pos = 0;
    const play = (_: number, ms: number) => {
      pos = calm || Math.abs(spin.f - pos) < 0.02 ? spin.f : pos + (spin.f - pos) * (1 - Math.exp(-ms / 70));
      player.draw(pos);
    };
    gsap.ticker.add(play);

    // Entrance: the glass slides in from the right edge.
    if (!calm && scrollY < 40) {
      gsap.from(".roll", { xPercent: 80, rotation: 18, duration: 1.6, ease: "power3.out" });
      gsap.from(".hero .rise > span", { yPercent: 110, duration: 1.1, stagger: 0.09, delay: 0.25, ease: "power4.out" });
    }

    // The build: a single scrubbed timeline whose unit is "one section".
    const tl = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: {
        trigger: el, start: "top top", invalidateOnRefresh: true,
        end: () => `+=${el.offsetHeight - innerHeight}`, scrub: true,
      },
    });
    tl.to(spin, { f: FRAMES - 1, duration: 5 }, 0);
    // the shake, while the lid is on
    [-16, 18, -14, 12, -7, 0].forEach((rotation, i) =>
      tl.to(".tilt", { rotation, duration: 0.11, ease: "sine.inOut" }, 3.2 + i * 0.11));
    // It shrinks to fit the coaster, which belongs to the last section
    // and so travels at exactly page speed.
    tl.fromTo(".plate", { y: () => innerHeight * 1.2, scale: 0.72 }, { y: 0, scale: 0.72, duration: 1 }, 4)
      .to(".serve", { scale: 0.72, duration: 0.85, ease: "sine.inOut" }, 4.12)
      .fromTo(".floor", { opacity: 1 }, { opacity: 0, duration: 0.25 }, 4.5);

    // Callout lines draw themselves as their section arrives.
    gsap.utils.toArray<SVGElement>(".lines").forEach((l) =>
      gsap.fromTo(l, { clipPath: "inset(-2px -2px 100% -2px)" }, {
        clipPath: "inset(-2px -2px -2px -2px)", ease: "none",
        scrollTrigger: { trigger: l.closest("section"), start: "top 60%", end: "top top", scrub: true },
      }));

    // Progress dots.
    const dots = gsap.utils.toArray<HTMLElement>(".rail a");
    ScrollTrigger.create({
      trigger: el, start: "top top", end: "bottom bottom",
      onUpdate: (s) => {
        const n = Math.round(s.progress * 5);
        dots.forEach((x, i) => (i === n ? x.setAttribute("aria-current", "step") : x.removeAttribute("aria-current")));
      },
    });

    // The glass leans gently towards the pointer.
    let off = () => {};
    if (!calm && matchMedia("(hover: hover)").matches) {
      const x = gsap.quickTo(".lean", "x", { duration: 1.1, ease: "power3" });
      const y = gsap.quickTo(".lean", "y", { duration: 1.1, ease: "power3" });
      const move = (e: PointerEvent) => { x((e.clientX / innerWidth - 0.5) * 18); y((e.clientY / innerHeight - 0.5) * 12); };
      addEventListener("pointermove", move, { passive: true });
      off = () => removeEventListener("pointermove", move);
    }
    return () => { gsap.ticker.remove(play); player.destroy(); off(); };
  }, { scope: root });

  return (
    <div className="craft" ref={root}>
      <div className="stage" aria-hidden="true">
        <div className="drink">
          <img className="plate" src="/drink/coaster.webp" alt="" />
          <div className="serve"><div className="roll"><div className="lean">
            <div className="floor" />
            <div className="tilt"><canvas ref={canvas} width={800} height={800} /></div>
          </div></div></div>
        </div>
      </div>

      <div className="panels">
        <section id="top" className="panel hero">
          <Sticker name="burger" style={{ right: "7vw", top: "20svh" }} />
          <Sticker name="chai" className="phone" style={{ left: "43vw", top: "78svh" }} />
          <Sticker name="fries" style={{ left: "27vw", top: "80svh" }} />
          <Doodle name="burst" style={{ left: "46vw", top: "15svh" }} />
          <Doodle name="heart" style={{ right: "14vw", top: "66svh" }} />
          <p className="note" style={{ left: "calc(var(--pad) + 2.2vw)", top: "84svh", rotate: "-5deg" }}>scroll, we are<br />making you a drink ↓</p>
          <div className="copy">
            <p className="eyebrow rise"><span>Mumbasa Cafe, since 2021</span></p>
            <h1><span className="rise"><span>Community</span></span>{" "}<span className="rise"><span>driven</span></span></h1>
            <p className="lede">Chai, cold coffee, cheese-loaded fries and plenty more. Pull up a chair in Indore or Pune.</p>
            <div className="actions">
              <Link href="/menu" className="pill">See the menu <Arrow /></Link>
              <Link href="/contact" className="pill ghost">Find an outlet</Link>
            </div>
          </div>
          <Link className="step prev" href="/contact" aria-label="Our outlets"><Left /></Link>
          <a className="step next" href="#ingredients" aria-label="See what we offer"><Right /></a>
        </section>

        <section id="ingredients" className="panel chalk">
          <Sticker name="maggi" className="phone" style={{ left: "7vw", top: "24svh" }} />
          <Sticker name="pizza" style={{ right: "9vw", top: "30svh", "--r": "10deg" } as CSSProperties} />
          <Doodle name="star" style={{ left: "27vw", top: "33svh" }} />
          <Doodle name="loop" style={{ left: "22vw", top: "78svh" }} />
          <h2>Variety of foods</h2>
          <div className="chalk-note left">
            Ramen, pasta, subs
            <svg viewBox="0 0 120 130"><path d="M88 14C40 4 14 44 26 82c8 24 34 36 62 28M74 98l16 11-13 14" /></svg>
          </div>
          <div className="chalk-note right">
            <svg viewBox="0 0 120 90"><path d="M14 40c14-24 74-32 92-8M14 40c4 14 88 10 92-8M14 40l2 26c10 16 82 12 90-8V32M34 48c16 6 40 4 56-4" /></svg>
            Shakes and mojitos
          </div>
        </section>

        <section id="quality" className="panel salmon">
          <Sticker name="sandwich" className="phone" style={{ right: "11vw", top: "38svh", "--r": "9deg" } as CSSProperties} />
          <Doodle name="star" style={{ left: "31vw", top: "18svh" }} />
          <p className="note" style={{ left: "26vw", top: "82svh", rotate: "-4deg" }}>maska bun to<br />bruschetta!</p>
          <div className="copy">
            <p className="eyebrow">Our strength</p>
            <h2>Fresh <br />ingredients</h2>
            <p className="lede">Toasts, subs, sandwiches and healthy bowls, made for big flavour and happy plates.</p>
            <Link href="/menu" className="pill">See the menu</Link>
          </div>
          <svg className="lines" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M100 6H34V94H78" /></svg>
          <span className="tag t1">Hygiene first</span><span className="tag chip">Quality without compromise</span>
        </section>

        <section id="fresh" className="panel fresh">
          <Sticker name="donut" className="phone" style={{ right: "10vw", top: "30svh", "--r": "12deg" } as CSSProperties} />
          <Sticker name="maggi" style={{ left: "30vw", top: "79svh" }} />
          <Doodle name="heart" style={{ left: "29vw", top: "20svh" }} />
          <div className="copy">
            <p className="eyebrow">Flavour</p>
            <h2>Best <br />taste</h2>
            <p className="lede">Indori masala sandwich, old school chili paneer or a Lotus Biscoff shake. Pick your mood.</p>
          </div>
          <svg className="lines" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M30 8H94V70H60" /></svg>
          <span className="tag t1">Delectable desserts</span>
        </section>

        <section id="stacked" className="panel stacked">
          <Sticker name="pizza" className="phone" style={{ right: "9vw", top: "32svh", "--r": "14deg" } as CSSProperties} />
          <Sticker name="fries" style={{ left: "31vw", top: "78svh", "--r": "-10deg" } as CSSProperties} />
          <Doodle name="loop" style={{ left: "27vw", top: "22svh" }} />
          <div className="copy">
            <p className="eyebrow">To your doorstep</p>
            <h2>Food <br />delivery</h2>
            <p className="lede">Couch day? Order online and we will bring the comfort to your door, hot and tasty.</p>
          </div>
          <svg className="lines" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M96 6H22V40M40 22H96V88H50" /></svg>
          <ul className="recipe"><li>Variety</li><li>Freshness</li><li>Taste</li><li>Delivery</li></ul>
        </section>

        <section id="bite" className="panel bite">
          <Sticker name="donut" style={{ right: "14vw", top: "24svh", "--r": "10deg" } as CSSProperties} />
          <Sticker name="burger" style={{ left: "19vw", top: "66svh" }} />
          <Doodle name="burst" style={{ right: "29vw", top: "20svh" }} />
          <div className="copy">
            <p className="eyebrow">Pocket friendly</p>
            <h2>Come hungry</h2>
            <p className="lede">Bring your people. Good food, friendly prices and a table waiting.</p>
            <a href={site.orderUrl} className="pill">Order yours</a>
          </div>
          <a className="step prev" href="#stacked" aria-label="Previous section"><Left /></a>
          <Link className="step next" href="/menu" aria-label="Go to the menu"><Right /></Link>
        </section>
      </div>

      <div className="hud">
        <nav className="rail" aria-label="Sections">
          {IDS.map((id, i) => <a key={id} href={`#${id}`} aria-label={LABELS[i]} aria-current={i ? undefined : "step"} />)}
        </nav>
        <a href={site.orderUrl} className="pill float"><Bag /> Order now <Arrow /></a>
      </div>
    </div>
  );
}
