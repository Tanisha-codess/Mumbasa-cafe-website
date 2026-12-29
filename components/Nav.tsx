"use client";
import { useEffect, useState } from "react";
import { site } from "@/lib/site";
import { Search } from "./Icons";

const LINKS = [["top", "Home"], ["menu", "Menu"], ["story", "About"], ["gallery", "Gallery"], ["visit", "Contact"]] as const;

export default function Nav() {
  const [active, setActive] = useState("top");
  const [open, setOpen] = useState(false);
  useEffect(() => {
    let raf = 0;
    const read = () => {
      raf = 0;
      let now = "top";
      for (const [id] of LINKS) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= innerHeight * 0.4) now = id;
      }
      setActive(now);
    };
    const on = () => { raf ||= requestAnimationFrame(read); };
    on();
    addEventListener("scroll", on, { passive: true });
    return () => { removeEventListener("scroll", on); cancelAnimationFrame(raf); };
  }, []);
  return (
    <header className="nav" data-open={open || undefined}>
      <a href="#top" className="logo" aria-label={`${site.name}, home`}>
        {/* eslint-disable-next-line @next/next/no-img-element -- small static logo */}
        <img src="/logo.png" alt="" width={104} height={40} />
      </a>
      <nav id="site-nav" aria-label="Main">
        {LINKS.map(([id, label]) => (
          <a key={id} href={`#${id}`} aria-current={active === id ? "true" : undefined} onClick={() => setOpen(false)}>{label}</a>
        ))}
      </nav>
      <div className="nav-end">
        <a href="#menu" data-search="" className="icon-link" aria-label="Search the menu"><Search /></a>
        <a href="#visit" className="nav-hours">Our outlets</a>
        <a href={site.orderUrl} className="pill small">Order</a>
        <button className="burger" aria-expanded={open} aria-controls="site-nav" aria-label="Toggle navigation" onClick={() => setOpen(!open)}><i /><i /></button>
      </div>
    </header>
  );
}
