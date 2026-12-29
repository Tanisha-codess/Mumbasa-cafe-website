# Mumbasa Cafe

Next.js, GSAP ScrollTrigger and Lenis. A cold coffee builds as you scroll: ice, milk, a shake, then the finished glass. Content comes from mumbasacafe.com. Pages: `/`, `/menu`, `/about`, `/gallery`, `/contact`.

    npm install
    npm run dev

- `lib/site.ts`: outlets, contacts, reviews, photos, menu and prices. Edit this first.
- `components/Craft.tsx`: the scroll build. It plays the frames in `public/drink/`, 24 per page section.
- `app/globals.css`: colours and the drink's size and position, at the top of the file.
- `public/drink/`: the rendered frames. `render/drink.py` (Blender, bpy 4.5, Python 3.11) makes them and `render/grade.py` converts them to WebP.
