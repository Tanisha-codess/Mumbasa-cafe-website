const P = { width: 18, height: 18, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;
export const Arrow = () => <svg {...P}><path d="M4 12h16M14 6l6 6-6 6" /></svg>;
export const Left = () => <svg {...P}><path d="M15 5l-7 7 7 7" /></svg>;
export const Right = () => <svg {...P}><path d="M9 5l7 7-7 7" /></svg>;
export const Search = () => <svg {...P}><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4.5 4.5" /></svg>;
export const Bag = () => <svg {...P}><path d="M5 8h14l-1 12H6L5 8zM9 8a3 3 0 016 0" /></svg>;
