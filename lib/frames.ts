/**
 * Plays an image sequence on a canvas without stutter:
 * files are fetched once, decoded off the main thread just ahead of where the reader is,
 * and neighbouring frames are cross-faded so motion does not step.
 */
export function createPlayer(canvas: HTMLCanvasElement, count: number, src: (i: number) => string, step = 1) {
  const AHEAD = 20, KEEP = 32, KEY = 24; // in frames; every KEY-th stays decoded as a fallback for big jumps
  const ctx = canvas.getContext("2d")!;
  const files: (Blob | undefined)[] = [];
  const bitmaps = new Map<number, ImageBitmap>();
  const decoding = new Set<number>();
  let alive = true, centre = 0, drawn = "";

  const wanted = (i: number) => i % KEY === 0 || Math.abs(i - centre) <= AHEAD * step;

  const decode = async (i: number) => {
    const file = files[i];
    if (!file || bitmaps.has(i) || decoding.has(i)) return;
    decoding.add(i);
    try {
      const bmp = await createImageBitmap(file);
      if (alive) bitmaps.set(i, bmp);
      else bmp.close();
    } catch {
      // a broken frame is skipped; its neighbours cover for it
    }
    decoding.delete(i);
    if (alive) paint();
  };

  const nearest = (i: number) => {
    for (let d = 0; d < count; d += step) {
      const bmp = bitmaps.get(i - d) ?? bitmaps.get(i + d);
      if (bmp) return bmp;
    }
  };

  let position = 0;
  const paint = () => {
    const a = Math.floor(position / step) * step;
    const b = Math.min(a + step, count - 1);
    const t = b > a ? (position - a) / (b - a) : 0;
    const first = bitmaps.get(a), second = bitmaps.get(b);
    const exact = first && second;
    const one = exact ? first : nearest(Math.round(position / step) * step);
    if (!one) return;
    const key = exact ? `${a}:${t.toFixed(2)}` : `~${a}:${bitmaps.size}`;
    if (key === drawn) return;
    drawn = key;
    const { width: w, height: h } = canvas;
    ctx.globalCompositeOperation = "copy";
    ctx.globalAlpha = exact ? 1 - t : 1;
    ctx.drawImage(one, 0, 0, w, h);
    if (exact && t > 0) {
      ctx.globalCompositeOperation = "lighter"; // adds the two up to a true cross-fade, transparency included
      ctx.globalAlpha = t;
      ctx.drawImage(second, 0, 0, w, h);
    }
  };

  const refresh = () => {
    const mid = Math.round(position / step) * step;
    if (mid === centre && bitmaps.size) return;
    centre = mid;
    for (const [i, bmp] of bitmaps) {
      if (i % KEY && Math.abs(i - centre) > KEEP * step) { bmp.close(); bitmaps.delete(i); }
    }
    for (let d = 0; d <= AHEAD * step; d += step) {
      if (centre + d < count) decode(centre + d);
      if (centre - d >= 0) decode(centre - d);
    }
  };

  // Coarse to fine, a few at a time, so the whole story can be scrubbed early.
  const queue: number[] = [];
  const queued = new Set<number>();
  for (const gap of [KEY, 8, 4, 2, 1]) {
    for (let i = 0; i < count; i += gap * step) if (!queued.has(i)) { queued.add(i); queue.push(i); }
  }
  if (!queued.has(count - 1)) queue.splice(1, 0, count - 1);
  let next = 0;
  const worker = async () => {
    while (alive && next < queue.length) {
      const i = queue[next++];
      try {
        const res = await fetch(src(i));
        if (!res.ok) continue;
        files[i] = await res.blob();
      } catch {
        continue;
      }
      if (alive && wanted(i)) decode(i);
    }
  };
  for (let n = 0; n < 6; n++) worker();

  return {
    draw(at: number) {
      position = Math.max(0, Math.min(count - 1, at));
      refresh();
      paint();
    },
    destroy() {
      alive = false;
      bitmaps.forEach((b) => b.close());
      bitmaps.clear();
    },
  };
}
