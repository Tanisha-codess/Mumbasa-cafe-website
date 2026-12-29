# Mumbasa Cafe

Next.js, GSAP ScrollTrigger and Lenis. A bagel builds itself layer by layer as you scroll. Content comes from mumbasacafe.com. Pages: `/`, `/menu`, `/about`, `/gallery`, `/contact`.

    npm install
    npm run dev

- `lib/site.ts`: outlets, contacts, reviews, photos, menu and prices. Edit this first.
- `components/Craft.tsx`: the scroll build. `DROPS` sets when each layer falls and lands.
- `app/globals.css`: colours and the bagel's size and position, at the top of the file.
- `public/bagel/`: the rendered layers. `render/` holds the Blender scripts (bpy 4.5) that made them.
