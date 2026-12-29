import { site } from "@/lib/site";

export default function Footer() {
  return (
    <footer className="footer">
      <span className="logo">MUMBASA</span>
      <span>© {site.owner}</span>
      <span>{site.tagline}</span>
      <a href={site.privacyUrl}>Privacy policy</a>
      <a href="#top">Back to top</a>
    </footer>
  );
}
