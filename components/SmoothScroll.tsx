"use client";
import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

/** One clock for everything: Lenis eases the scroll, GSAP's ticker drives Lenis. */
export default function SmoothScroll() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lenis = new Lenis({ lerp: calm ? 1 : 0.085, smoothWheel: !calm });
    const tick = (t: number) => lenis.raf(t * 1000);
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
      const target = a && document.querySelector<HTMLElement>(a.hash);
      if (!a || !target || e.metaKey || e.ctrlKey) return;
      e.preventDefault();
      history.replaceState(null, "", a.hash);
      lenis.scrollTo(target, { duration: calm ? 0 : 1.6, immediate: calm });
      if (a.hash === "#menu" && a.dataset.search !== undefined)
        document.getElementById("menu-search")?.focus({ preventScroll: true });
    };
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("click", onClick);
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);
  return null;
}
