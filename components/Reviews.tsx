import { reviews } from "@/lib/site";

export default function Reviews() {
  return (
    <section className="reviews">
      <h2>Guests say</h2>
      <ul>
        {reviews.map((r) => (
          <li key={r.name}><blockquote>{r.text}</blockquote><p>{r.name}</p></li>
        ))}
      </ul>
    </section>
  );
}
