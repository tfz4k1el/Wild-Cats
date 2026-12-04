import SocialLinks from './SocialLinks.jsx';
import { FOOTER_PRIMARY_LINKS, FOOTER_SECONDARY_LINKS } from '../data/navigation.js';

export default function Footer({ onNavigate }) {
  return (
    <footer className="footer">
      <div className="footer__brand">
        <a className="footer__logo" href="#" lang="hi" onClick={(e) => onNavigate?.('#', e)}>अर्बनिया</a>
        <p>FOLLOW US</p>
        <SocialLinks className="socials--footer" />
      </div>
      <ul className="footer__links">
        {FOOTER_PRIMARY_LINKS.map(({ label, href }) => (
          <li key={label}>
            <a href={href} onClick={(e) => onNavigate?.(href, e)}>{label}</a>
          </li>
        ))}
      </ul>
      <ul className="footer__links footer__links--2">
        {FOOTER_SECONDARY_LINKS.map(({ label, href }) => (
          <li key={label}>
            <a href={href} onClick={(e) => onNavigate?.(href, e)}>{label}</a>
          </li>
        ))}
      </ul>
      <div className="footer__legal">
        <a href="#">PRIVACY POLICY</a>
        <a href="#">TERMS &amp; CONDITIONS</a>
      </div>
      <p className="footer__copy">© 2026 WILD CATZ STUDIO — URBANIA</p>
    </footer>
  );
}
