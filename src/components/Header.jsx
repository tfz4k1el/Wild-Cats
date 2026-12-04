import { useEffect, useState } from 'react';
import { ScrollSmoother } from 'gsap/ScrollSmoother';
import { ALL_NAV_LINKS, NAV_LEFT_LINKS, NAV_RIGHT_LINKS } from '../data/navigation.js';

export default function Header({ currentPage = 'home', onNavigate }) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 60);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth > 1024) setMenuOpen(false);
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('resize', onResize);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    ScrollSmoother.get()?.paused(menuOpen);
    return () => {
      document.body.style.overflow = '';
      ScrollSmoother.get()?.paused(false);
    };
  }, [menuOpen]);

  const handleLinkClick = (href, e) => {
    setMenuOpen(false);
    onNavigate?.(href, e);
  };

  const headerClass = [
    'site-header',
    isScrolled && !menuOpen ? 'site-header--scrolled' : '',
    menuOpen ? 'site-header--open' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <header className={headerClass}>
      <nav className="nav nav--left" aria-label="Primary navigation">
        {NAV_LEFT_LINKS.map(({ label, href }) => {
          const isCurrent =
            ((currentPage === 'gallery' || currentPage === 'gallery-detail') && href === '#/gallery') ||
            (currentPage === 'projects' && href === '#projects');
          return (
            <a
              key={label}
              href={href}
              aria-current={isCurrent ? 'page' : undefined}
              className={isCurrent ? 'is-active' : undefined}
              onClick={(e) => handleLinkClick(href, e)}
            >
              {label}
            </a>
          );
        })}
      </nav>

      <a className="logo" href="#" onClick={(e) => handleLinkClick('#', e)}>
        Wild Catz
      </a>

      <nav className="nav nav--right" aria-label="Studio navigation">
        {NAV_RIGHT_LINKS.map(({ label, href }) => (
          <a key={label} href={href} onClick={(e) => handleLinkClick(href, e)}>
            {label}
          </a>
        ))}
      </nav>

      <button
        type="button"
        className="nav-toggle"
        aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
        aria-expanded={menuOpen}
        aria-controls="mobile-nav"
        onClick={() => setMenuOpen((open) => !open)}
      >
        <span className="nav-toggle__line" />
        <span className="nav-toggle__line" />
        <span className="nav-toggle__line" />
      </button>

      <nav
        id="mobile-nav"
        className={`mobile-nav${menuOpen ? ' mobile-nav--open' : ''}`}
        aria-label="Mobile and tablet navigation"
        aria-hidden={!menuOpen}
      >
        {ALL_NAV_LINKS.map(({ label, href }) => (
          <a
            key={label}
            href={href}
            tabIndex={menuOpen ? 0 : -1}
            onClick={(e) => handleLinkClick(href, e)}
          >
            {label}
          </a>
        ))}
      </nav>
    </header>
  );
}
