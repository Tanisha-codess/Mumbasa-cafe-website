"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { site } from "@/lib/site";
import { Search } from "./Icons";

const LINKS = [["/", "Home"], ["/menu", "Menu"], ["/about", "About"], ["/gallery", "Gallery"], ["/contact", "Contact"]] as const;

export default function Nav() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <header className="nav" data-open={open || undefined}>
      <Link href="/" className="logo" aria-label={`${site.name}, home`} onClick={close}>
        {/* eslint-disable-next-line @next/next/no-img-element -- small static logo */}
        <img src="/logo.png" alt="" width={104} height={40} />
      </Link>
      <nav id="site-nav" aria-label="Main">
        {LINKS.map(([href, label]) => (
          <Link key={href} href={href} aria-current={path === href ? "page" : undefined} onClick={close}>{label}</Link>
        ))}
      </nav>
      <div className="nav-end">
        <Link href="/menu#menu-search" className="icon-link" aria-label="Search the menu" onClick={() => { close(); document.getElementById("menu-search")?.focus(); }}><Search /></Link>
        <Link href="/contact" className="nav-hours" onClick={close}>Our outlets</Link>
        <a href={site.orderUrl} className="pill small">Order</a>
        <button className="burger" aria-expanded={open} aria-controls="site-nav" aria-label="Toggle navigation" onClick={() => setOpen(!open)}><i /><i /></button>
      </div>
    </header>
  );
}
