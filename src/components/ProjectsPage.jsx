import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrollSmoother } from 'gsap/ScrollSmoother';
import { MANGA_CANVAS, PROJECTS_LIST } from '../data/projectsData.js';

const STENCIL_CLOSED = 'polygon(0% 0%, 0% 0%, -14% 100%, -14% 100%)';
const STENCIL_OPEN = 'polygon(0% 0%, 114% 0%, 100% 100%, -14% 100%)';

export default function ProjectsPage({ onNavigate }) {
  const pageRef = useRef(null);
  const [hoveredId, setHoveredId] = useState(null);
  const [focusedId, setFocusedId] = useState(null);

  const activeId = hoveredId ?? focusedId;

  useEffect(() => {
    ScrollSmoother.get()?.scrollTop(0);
    window.scrollTo(0, 0);
    ScrollTrigger.refresh();
  }, []);

  // Graffiti stencil-mask wipe & brushstroke draw animations (zero fade, zero displacement)
  useLayoutEffect(() => {
    const root = pageRef.current;
    if (!root) return;

    const mm = gsap.matchMedia();
    const cleanups = [];

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo(
        '.manga-panel__stencil',
        { clipPath: STENCIL_CLOSED },
        {
          clipPath: STENCIL_OPEN,
          stagger: 0.055,
          duration: 0.6,
          ease: 'expo.out',
          clearProps: 'clipPath',
        },
      );

      gsap.fromTo(
        '.manga-panel__stroke--base',
        { strokeDasharray: 102, strokeDashoffset: 102 },
        {
          strokeDashoffset: 0,
          stagger: 0.055,
          duration: 0.72,
          delay: 0.06,
          ease: 'power3.out',
        },
      );

      root.querySelectorAll('[data-gsap-fill-btn]').forEach((btn) => {
        const fill = btn.querySelector('[data-gsap-fill]');
        if (!fill) return;
        gsap.set(fill, { clipPath: STENCIL_CLOSED });

        const onEnter = () => gsap.to(fill, { clipPath: STENCIL_OPEN, duration: 0.3, ease: 'expo.out' });
        const onLeave = () => gsap.to(fill, { clipPath: STENCIL_CLOSED, duration: 0.25, ease: 'power2.in' });

        btn.addEventListener('mouseenter', onEnter);
        btn.addEventListener('focus', onEnter);
        btn.addEventListener('mouseleave', onLeave);
        btn.addEventListener('blur', onLeave);
        cleanups.push(() => {
          btn.removeEventListener('mouseenter', onEnter);
          btn.removeEventListener('focus', onEnter);
          btn.removeEventListener('mouseleave', onLeave);
          btn.removeEventListener('blur', onLeave);
        });
      });
    });

    return () => {
      cleanups.forEach((fn) => fn());
      mm.revert();
    };
  }, []);

  return (
    <main ref={pageRef} className="projects-page" aria-label="Wild Catz Gallery">
      {/* Shared SVG filter for subtle organic brushstroke edge texture */}
      <svg className="projects-svg-defs" width="0" height="0" aria-hidden="true">
        <defs>
          <filter id="brush-stroke-filter" x="-6%" y="-6%" width="112%" height="112%">
            <feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="2" seed="11" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.6" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
      </svg>

      <header className="projects-page__header">
        <h1>GALLERY</h1>
      </header>

      <section className="manga-section" aria-label="Gallery grid">
        <div
          className={`manga-canvas${activeId ? ' manga-canvas--has-active' : ''}`}
          style={{ aspectRatio: `${MANGA_CANVAS.width} / ${MANGA_CANVAS.height}` }}
          onMouseLeave={() => setHoveredId(null)}
        >
          {PROJECTS_LIST.map((panel) => {
            const isActive = activeId === panel.id;
            const href = `#/gallery/${panel.id}`;
            return (
              <div key={panel.id} className="manga-slot">
                <a
                  href={href}
                  className={`manga-panel${isActive ? ' is-active' : ''}`}
                  style={{
                    '--p-left': panel.style.left,
                    '--p-top': panel.style.top,
                    '--p-width': panel.style.width,
                    '--p-height': panel.style.height,
                    '--p-clip': panel.clipPath,
                  }}
                  aria-label={`${panel.title} — ${panel.oneLiner}`}
                  onMouseEnter={() => setHoveredId(panel.id)}
                  onMouseLeave={() => setHoveredId((prev) => (prev === panel.id ? null : prev))}
                  onFocus={() => setFocusedId(panel.id)}
                  onBlur={() => setFocusedId((prev) => (prev === panel.id ? null : prev))}
                  onClick={(e) => onNavigate?.(href, e)}
                >
                  <div className="manga-panel__stencil">
                    <img
                      className="manga-panel__img"
                      src={panel.image}
                      alt={panel.alt}
                      style={{ objectPosition: panel.imagePosition }}
                      decoding="async"
                    />
                    {/* Always-on title for touch / compact layouts, where the hover label can't show */}
                    <span
                      className={`manga-panel__caption manga-panel__caption--${panel.caption.side}`}
                      style={{ '--cap-bottom': panel.caption.bottom }}
                      aria-hidden="true"
                    >
                      {panel.title}
                    </span>
                  </div>

                  <svg
                    className="manga-panel__frame"
                    viewBox={panel.viewBox}
                    preserveAspectRatio="none"
                    aria-hidden="true"
                  >
                    <path
                      className="manga-panel__stroke manga-panel__stroke--dry"
                      d={panel.dryBrushPath}
                      filter="url(#brush-stroke-filter)"
                      vectorEffect="non-scaling-stroke"
                    />
                    <path
                      className="manga-panel__stroke manga-panel__stroke--base"
                      d={panel.brushPath}
                      pathLength="100"
                      filter="url(#brush-stroke-filter)"
                      vectorEffect="non-scaling-stroke"
                    />
                    <path
                      className="manga-panel__stroke manga-panel__stroke--accent"
                      d={panel.brushPath}
                      pathLength="100"
                      filter="url(#brush-stroke-filter)"
                      vectorEffect="non-scaling-stroke"
                    />
                  </svg>
                </a>

                {isActive && (
                  <div
                    className={`manga-floating manga-floating--${panel.floatSide}`}
                    style={{ '--p-top': panel.style.top }}
                    aria-hidden="true"
                  >
                    <h2 className="manga-floating__title">{panel.title}</h2>
                    <p className="manga-floating__oneliner">{panel.oneLiner}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <section className="gallery-cta projects-page__cta" aria-label="Commission a project">
        <div className="gallery-cta__box">
          <svg className="gallery-cta__svg" viewBox="0 0 1200 220" preserveAspectRatio="none" aria-hidden="true">
            <path className="gallery-cta__shadow" d="M 18 16 L 1192 8 L 1184 214 L 10 208 Z" />
            <path
              className="gallery-cta__stroke"
              d="M 8 10 L 1186 2 L 1178 206 L 4 200 Z"
              pathLength="100"
              vectorEffect="non-scaling-stroke"
            />
          </svg>

          <div className="gallery-cta__content">
            <div className="gallery-cta__copy">
              <h2>HAVE A WALL OR DROP IN MIND?</h2>
            </div>

            <div className="gallery-cta__actions">
              <a
                className="gallery-cta__btn gallery-cta__btn--primary"
                data-gsap-fill-btn
                href="#contact"
                onClick={(e) => onNavigate?.('#contact', e)}
              >
                <span className="gallery-cta__btn-fill" data-gsap-fill aria-hidden="true" />
                <span>[START A PROJECT]</span>
              </a>
              <a
                className="gallery-cta__btn"
                data-gsap-fill-btn
                href="#/"
                onClick={(e) => onNavigate?.('#', e)}
              >
                <span className="gallery-cta__btn-fill" data-gsap-fill aria-hidden="true" />
                <span>[BACK TO HOME]</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
