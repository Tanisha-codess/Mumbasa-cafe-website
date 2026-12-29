"use client";
import { useEffect, useRef, useState } from "react";
import { menu } from "@/lib/site";

const groups = [...new Set(menu.map((s) => s.group))];
const slug = (title: string) => title.toLowerCase().replace(/[^a-z]+/g, "-");

export default function Menu() {
  const [q, setQ] = useState("");
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (location.hash === "#menu-search") input.current?.focus();
  }, []);
  const term = q.trim().toLowerCase();
  const sections = menu
    .map((s) => ({
      ...s,
      items: s.items.filter((i) => `${s.group} ${s.title} ${i.name} ${i.note ?? ""}`.toLowerCase().includes(term)),
    }))
    .filter((s) => s.items.length);

  return (
    <section className="menu">
      <div className="menu-head">
        <h1>The menu</h1>
        <input ref={input} id="menu-search" type="search" placeholder="Search dishes" aria-label="Search dishes" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <nav className="jump" aria-label="Menu sections" data-lenis-prevent-horizontal="">
        {sections.map((s) => <a key={s.title} href={`#${slug(s.title)}`}>{s.title}</a>)}
      </nav>
      {groups.map((g) => {
        const list = sections.filter((s) => s.group === g);
        return list.length ? (
          <div key={g} className="menu-group">
            <h2>{g}</h2>
            <div className="menu-cols">
              {list.map((s) => (
                <section key={s.title} id={slug(s.title)}>
                  <h3>{s.title}</h3>
                  {s.note && <p className="menu-note">{s.note}</p>}
                  <ul>
                    {s.items.map((i) => (
                      <li key={i.name}>
                        <span>{i.name}{i.note && <small>{i.note}</small>}</span>
                        <span>₹{i.price}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          </div>
        ) : null;
      })}
      <p aria-live="polite">{!sections.length && `Nothing matches “${q}”. Try “paneer” or “coffee”.`}</p>
    </section>
  );
}
