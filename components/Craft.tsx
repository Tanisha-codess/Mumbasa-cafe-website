"use client";
/* eslint-disable @next/next/no-img-element -- layers are pre-sized and must decode before the first scroll */
import Link from "next/link";
import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { site } from "@/lib/site";
import { Arrow, Bag, Left, Right } from "./Icons";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const FRAMES = 40;
const PARTS = [1, 2, 3, 4, 5];
const IDS = ["top", "ingredients", "quality", "fresh", "stacked", "bite"];
const LABELS = ["Welcome", "Variety", "Fresh ingredients", "Best taste", "Food delivery", "Order"];
const frameSrc = (i: number) => `/bagel/spin/${String(i).padStart(3, "0")}.webp`;

/** When each falling layer enters and lands, in sections scrolled (1 = second section fills the screen). */
const DROPS: Record<number, [number, number]> = {
  1: [0.35, 0.92],
  2: [1.3, 1.92],
  3: [2.2, 2.68],
  4: [2.62, 3.08],
  5: [3.3, 3.95],
};

export default function Craft() {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useGSAP(() => {
    const el = root.current!, cv = canvas.current!, ctx = cv.getContext("2d")!;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const spin = { f: 0 };
    let shown = -1;

    // Hero rotation: draw the nearest decoded frame, so a slow network never blanks the bagel.
    const imgs: (HTMLImageElement | undefined)[] = [];
    const draw = () => {
      let i = Math.round(spin.f);
      while (i > 0 && !imgs[i]) i--;
      const img = imgs[i];
      if (!img || i === shown) return;
      shown = i;
      ctx.clearRect(0, 0, cv.width, cv.height);
      ctx.drawImage(img, 0, 0, cv.width, cv.height);
    };
    let alive = true;
    const load = async (i: number) => {
      const im = new Image();
      im.src = frameSrc(i);
      try { await im.decode(); } catch { return; }
      if (!alive) return;
      imgs[i] = im;
      draw();
    };
    load(0).then(() => { for (let i = 1; i < FRAMES; i++) load(i); });

    // Entrance: the bagel rolls in from the right edge.
    if (!calm && scrollY < 40) {
      gsap.from(".roll", { xPercent: 95, rotation: 150, duration: 1.7, ease: "power3.out" });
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
    tl.to(spin, { f: FRAMES - 1, duration: 0.8, ease: "sine.inOut", onUpdate: draw }, 0)
      .fromTo(".tilt", { rotation: -16 }, { rotation: 0, duration: 0.85, ease: "sine.inOut" }, 0);
    for (const k of PARTS) {
      const [a, b] = DROPS[k];
      const part = `.part-${k}`, d = b - a;
      tl.set(part, { autoAlpha: 1 }, a)
        .fromTo(part, { y: () => -innerHeight * 0.95, rotation: k % 2 ? -14 : 12 },
          { y: 0, rotation: 0, duration: d, ease: "power1.in" }, a)
        .to(`.stack-${k}`, { opacity: 1, duration: 0.05 }, b - 0.045)
        .set(part, { autoAlpha: 0 }, b + 0.02)
        // the pile gives a little under each landing
        .to(".squash", { scaleY: 0.975, scaleX: 1.012, duration: 0.05, ease: "power2.out" }, b)
        .to(".squash", { scaleY: 1, scaleX: 1, duration: 0.13, ease: "sine.inOut" }, b + 0.05);
    }
    // It shrinks to fit the plate, which belongs to the last section
    // and so travels at exactly page speed.
    tl.fromTo(".plate", { y: () => innerHeight * 1.2, scale: 0.72 }, { y: 0, scale: 0.72, duration: 1 }, 4)
      .to(".serve", { scale: 0.72, duration: 0.85, ease: "sine.inOut" }, 4.12)
      .fromTo(".floor", { opacity: 1 }, { opacity: 0, duration: 0.25 }, 4.5)
      .to({}, { duration: 0.001 }, 4.999);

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

    // The bagel leans gently towards the pointer.
    let off = () => {};
    if (!calm && matchMedia("(hover: hover)").matches) {
      const x = gsap.quickTo(".lean", "x", { duration: 1.1, ease: "power3" });
      const y = gsap.quickTo(".lean", "y", { duration: 1.1, ease: "power3" });
      const move = (e: PointerEvent) => { x((e.clientX / innerWidth - 0.5) * 18); y((e.clientY / innerHeight - 0.5) * 12); };
      addEventListener("pointermove", move, { passive: true });
      off = () => removeEventListener("pointermove", move);
    }
    return () => { alive = false; off(); };
  }, { scope: root });

  return (
    <div className="craft" ref={root}>
      <div className="stage" aria-hidden="true">
        <div className="bagel">
          <img className="plate" src="/bagel/plate.webp" alt="" />
          <div className="serve"><div className="roll"><div className="lean">
            <div className="floor" />
            <div className="squash"><div className="tilt">
              <canvas ref={canvas} width={1000} height={1000} />
              {PARTS.map((k) => <img key={k} className={`stack stack-${k}`} src={`/bagel/stack_${k}.webp`} alt="" />)}
            </div></div>
            {PARTS.map((k) => <img key={k} className={`part part-${k}`} src={`/bagel/part_${k}.webp`} alt="" />)}
          </div></div></div>
        </div>
      </div>

      <div className="panels">
        <section id="top" className="panel hero">
          <div className="copy">
            <p className="eyebrow rise"><span>Mumbasa Cafe, since 2021</span></p>
            <h1><span className="rise"><span>Community</span></span>{" "}<span className="rise"><span>driven</span></span></h1>
            <Link href="/menu" className="pill">See the menu <Arrow /></Link>
          </div>
          <Link className="step prev" href="/contact" aria-label="Our outlets"><Left /></Link>
          <a className="step next" href="#ingredients" aria-label="See what we offer"><Right /></a>
        </section>

        <section id="ingredients" className="panel chalk">
          <h2>Variety of foods</h2>
          <div className="chalk-note left">
            Global cuisines
            <svg viewBox="0 0 120 130"><path d="M88 14C40 4 14 44 26 82c8 24 34 36 62 28M74 98l16 11-13 14" /></svg>
          </div>
          <div className="chalk-note right">
            <svg viewBox="0 0 120 90"><path d="M14 40c14-24 74-32 92-8M14 40c4 14 88 10 92-8M14 40l2 26c10 16 82 12 90-8V32M34 48c16 6 40 4 56-4" /></svg>
            Signature drinks
          </div>
        </section>

        <section id="quality" className="panel salmon">
          <div className="copy">
            <p className="eyebrow">Our strength</p>
            <h2>Fresh <br />ingredients</h2>
            <p className="lede">Key to delicious meals, vibrant flavors and culinary excellence.</p>
            <Link href="/menu" className="pill">See the menu</Link>
          </div>
          <svg className="lines" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M100 6H34V94H78" /></svg>
          <span className="tag t1">Hygiene first</span><span className="tag chip">Quality without compromise</span>
        </section>

        <section id="fresh" className="panel fresh">
          <div className="copy">
            <p className="eyebrow">Flavour</p>
            <h2>Best <br />taste</h2>
            <p className="lede">Where flavors harmonize, satisfying every craving.</p>
          </div>
          <svg className="lines" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M30 8H94V70H60" /></svg>
          <span className="tag t1">Delectable desserts</span>
        </section>

        <section id="stacked" className="panel stacked">
          <div className="copy">
            <p className="eyebrow">To your doorstep</p>
            <h2>Food <br />delivery</h2>
            <p className="lede">Convenient, hot and tasty, bringing comfort to your door.</p>
          </div>
          <svg className="lines" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M96 6H22V40M40 22H96V88H50" /></svg>
          <ul className="recipe"><li>Variety</li><li>Freshness</li><li>Taste</li><li>Delivery</li></ul>
        </section>

        <section id="bite" className="panel bite">
          <div className="copy">
            <p className="eyebrow">Pocket friendly</p>
            <h2>Come hungry</h2>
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
