import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollSmoother } from 'gsap/ScrollSmoother';
import { ALL_NAV_LINKS, NAV_LEFT_LINKS, NAV_RIGHT_LINKS } from '../data/navigation.js';

export default function Header({ currentPage = 'home', onNavigate }) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isCompact, setIsCompact] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth <= 1024 : false,
  );
  const [menuOpen, setMenuOpen] = useState(false);
  const toggleRef = useRef(null);
  const tlRef = useRef(null);
  const prevStateRef = useRef({ showToggle: false, menuOpen: false });

  const showToggle = isCompact || isScrolled || menuOpen;

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 60);
    const onResize = () => setIsCompact(window.innerWidth <= 1024);
    onScroll();
    onResize();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    ScrollSmoother.get()?.paused(menuOpen);
    return () => {
      document.body.style.overflow = '';
      ScrollSmoother.get()?.paused(false);
    };
  }, [menuOpen]);

  // Hand-drawn ink stroke animation for hamburger & close icons
  useLayoutEffect(() => {
    const btn = toggleRef.current;
    if (!btn) return;

    const burgerStrokes = btn.querySelectorAll('.nav-toggle__burger .nav-toggle__stroke');
    const closeStrokes = btn.querySelectorAll('.nav-toggle__close .nav-toggle__stroke');
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    tlRef.current?.kill();

    if (reduced) {
      gsap.set(burgerStrokes, { strokeDasharray: 102, strokeDashoffset: showToggle && !menuOpen ? 0 : 102 });
      gsap.set(closeStrokes, { strokeDasharray: 102, strokeDashoffset: menuOpen ? 0 : 102 });
      return;
    }

    const tl = gsap.timeline();
    tlRef.current = tl;
    const prev = prevStateRef.current;
    prevStateRef.current = { showToggle, menuOpen };

    gsap.set([...burgerStrokes, ...closeStrokes], { strokeDasharray: 102 });

    if (menuOpen) {
      if (prev.showToggle && !prev.menuOpen) {
        tl.to(burgerStrokes, {
          strokeDashoffset: -102,
          duration: 0.18,
          stagger: 0.03,
          ease: 'power2.in',
        });
      } else {
        gsap.set(burgerStrokes, { strokeDashoffset: 102 });
      }

      tl.fromTo(
        closeStrokes,
        { strokeDashoffset: 102 },
        {
          strokeDashoffset: 0,
          duration: 0.34,
          stagger: 0.08,
          ease: 'power3.out',
        },
        prev.showToggle && !prev.menuOpen ? '-=0.04' : 0,
      );
    } else if (showToggle) {
      if (prev.menuOpen) {
        tl.to(closeStrokes, {
          strokeDashoffset: -102,
          duration: 0.16,
          stagger: 0.03,
          ease: 'power2.in',
        });
      } else {
        gsap.set(closeStrokes, { strokeDashoffset: 102 });
      }

      tl.fromTo(
        burgerStrokes,
        { strokeDashoffset: 102 },
        {
          strokeDashoffset: 0,
          duration: 0.34,
          stagger: 0.06,
          ease: 'power3.out',
        },
        prev.menuOpen ? '-=0.04' : 0,
      );
    } else {
      if (prev.menuOpen) {
        tl.to(closeStrokes, { strokeDashoffset: -102, duration: 0.16, ease: 'power2.in' });
      } else {
        gsap.set(closeStrokes, { strokeDashoffset: 102 });
      }
      if (prev.showToggle && !prev.menuOpen) {
        tl.to(burgerStrokes, { strokeDashoffset: -102, duration: 0.16, ease: 'power2.in' }, 0);
      } else {
        gsap.set(burgerStrokes, { strokeDashoffset: 102 });
      }
    }

    return () => {
      tl.kill();
    };
  }, [showToggle, menuOpen]);

  const handleLinkClick = (href, e) => {
    setMenuOpen(false);
    onNavigate?.(href, e);
  };

  const isLinkCurrent = (href) =>
    ((currentPage === 'gallery' || currentPage === 'gallery-detail') && href === '#/gallery') ||
    (currentPage === 'projects' && href === '#projects');

  const headerClass = [
    'site-header',
    isScrolled && !isCompact && !menuOpen ? 'site-header--collapsed' : '',
    menuOpen ? 'site-header--open' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <>
      <header className={headerClass}>
        <nav className="nav nav--left" aria-label="Primary navigation">
          {NAV_LEFT_LINKS.map(({ label, href }) => {
            const isCurrent = isLinkCurrent(href);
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
      </header>

      <button
        ref={toggleRef}
        type="button"
        className={[
          'nav-toggle',
          showToggle ? 'nav-toggle--visible' : '',
          menuOpen ? 'nav-toggle--open' : '',
        ]
          .filter(Boolean)
          .join(' ')}
        aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
        aria-expanded={menuOpen}
        aria-controls="nav-drawer"
        aria-hidden={!showToggle}
        tabIndex={showToggle ? 0 : -1}
        onClick={() => setMenuOpen((open) => !open)}
      >
        <svg className="nav-toggle__svg" viewBox="0 0 48 44" fill="none" aria-hidden="true">
          <defs>
            <filter id="nav-ink-filter" x="-16%" y="-16%" width="132%" height="132%">
              <feTurbulence type="fractalNoise" baseFrequency="0.11" numOctaves="2" seed="5" result="noise" />
              <feDisplacementMap in="SourceGraphic" in2="noise" scale="2.1" xChannelSelector="R" yChannelSelector="G" />
            </filter>
          </defs>

          <g className="nav-toggle__burger" filter="url(#nav-ink-filter)">
            <path className="nav-toggle__stroke nav-toggle__stroke--main" d="M 5 11.5 Q 20 8 43 11" pathLength="100" />
            <path className="nav-toggle__stroke nav-toggle__stroke--dry" d="M 9 13.8 Q 25 11.2 38 13" pathLength="100" />
            <path className="nav-toggle__stroke nav-toggle__stroke--main" d="M 4 22.5 Q 24 24.5 44 20.5" pathLength="100" />
            <path className="nav-toggle__stroke nav-toggle__stroke--main" d="M 7 34 Q 23 30.5 41 34" pathLength="100" />
            <path className="nav-toggle__stroke nav-toggle__stroke--dry" d="M 11 36 Q 26 33.2 37 35.5" pathLength="100" />
          </g>

          <g className="nav-toggle__close" filter="url(#nav-ink-filter)">
            <path className="nav-toggle__stroke nav-toggle__stroke--main" d="M 9 9 Q 23 22.5 39 35" pathLength="100" />
            <path className="nav-toggle__stroke nav-toggle__stroke--dry" d="M 12 7.5 Q 25 20 36.5 33" pathLength="100" />
            <path className="nav-toggle__stroke nav-toggle__stroke--main" d="M 39 8 Q 23 22 8 36" pathLength="100" />
            <path className="nav-toggle__stroke nav-toggle__stroke--dry" d="M 41 10.5 Q 26 23.5 11 34.5" pathLength="100" />
          </g>
        </svg>
      </button>

      <div
        className={`nav-backdrop${menuOpen ? ' nav-backdrop--open' : ''}`}
        aria-hidden="true"
        onClick={() => setMenuOpen(false)}
      />

      <nav
        id="nav-drawer"
        className={`nav-drawer${menuOpen ? ' nav-drawer--open' : ''}`}
        aria-label="Site navigation"
        aria-hidden={!menuOpen}
      >
        <a
          className="nav-drawer__brand"
          href="#"
          tabIndex={menuOpen ? 0 : -1}
          onClick={(e) => handleLinkClick('#', e)}
        >
          Wild Catz
        </a>

        <div className="nav-drawer__links">
          {ALL_NAV_LINKS.map(({ label, href }) => {
            const isCurrent = isLinkCurrent(href);
            return (
              <a
                key={label}
                href={href}
                tabIndex={menuOpen ? 0 : -1}
                aria-current={isCurrent ? 'page' : undefined}
                className={isCurrent ? 'is-active' : undefined}
                onClick={(e) => handleLinkClick(href, e)}
              >
                {label}
              </a>
            );
          })}
        </div>
      </nav>
    </>
  );
}
