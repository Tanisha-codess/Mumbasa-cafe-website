"use client";
import { useState } from "react";
import { menu } from "@/lib/site";

const tabs = Object.keys(menu);
export default function Menu() {
  const [tab, setTab] = useState(tabs[0]);
  const [q, setQ] = useState("");
  const term = q.trim().toLowerCase();
  const items = term
    ? Object.entries(menu).flatMap(([c, list]) => list.filter((i) => `${c} ${i.name} ${i.note ?? ""}`.toLowerCase().includes(term)))
    : menu[tab];
  return (
    <section id="menu" className="menu">
      <div className="menu-head">
        <h2>The menu</h2>
        <input id="menu-search" type="search" placeholder="Search dishes" aria-label="Search dishes" value={q} onChange={(e) => setQ(e.target.value)} />
        <div className="tabs" role="group" aria-label="Menu category">
          {tabs.map((t) => (
            <button key={t} aria-pressed={!term && t === tab} onClick={() => { setTab(t); setQ(""); }}>{t}</button>
          ))}
        </div>
      </div>
      <ul key={term ? "search" : tab} aria-live="polite">
        {items.map((i) => (
          <li key={i.name}>
            <h3>{i.name}</h3>{i.note && <p>{i.note}</p>}<span>₹{i.price}</span>
          </li>
        ))}
        {!items.length && <li className="empty"><p>Nothing matches “{q}”. Try “paneer” or “coffee”.</p></li>}
      </ul>
    </section>
  );
}
