import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { createPortal } from 'react-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrollSmoother } from 'gsap/ScrollSmoother';
import { GALLERY_EVENTS } from '../data/galleryEvents.js';
import { InkCloseStrokes } from './SvgDefs.jsx';

gsap.registerPlugin(ScrollTrigger, ScrollSmoother);

const PROJECTS_HREF = '#/projects';
const STENCIL_CLOSED = 'polygon(0% 0%, 0% 0%, -14% 100%, -14% 100%)';
const STENCIL_OPEN = 'polygon(0% 0%, 114% 0%, 100% 100%, -14% 100%)';
const WIPE_L_TO_R = 'inset(-12% 106% -12% -12%)';
const WIPE_R_TO_L = 'inset(-12% -12% -12% 106%)';
const WIPE_T_TO_B = 'inset(-12% -12% 106% -12%)';
const WIPE_OPEN = 'inset(-12% -12% -12% -12%)';

export default function EventDetailPage({ eventSlug, onNavigate }) {
  const pageRef = useRef(null);
  const closeRef = useRef(null);

  const event = useMemo(
    () => GALLERY_EVENTS.find((ev) => ev.id === eventSlug) || GALLERY_EVENTS[0],
    [eventSlug],
  );

  const isPortrait = event.layoutRole === 'step-tall' || event.layoutRole === 'tall-left';
  const mapsHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(event.place.mapsQuery)}`;

  useEffect(() => {
    ScrollSmoother.get()?.scrollTop(0);
    window.scrollTo(0, 0);
  }, [eventSlug]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key !== 'Escape') return;
      onNavigate?.(PROJECTS_HREF, e);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onNavigate]);

  // Stencil wipes on load, then scroll-driven wipes for the photo strip, location band & CTA
  useLayoutEffect(() => {
    const root = pageRef.current;
    if (!root) return;

    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo(
        closeRef.current?.querySelectorAll('.event-detail__close-stroke') || [],
        { strokeDasharray: 102, strokeDashoffset: 102 },
        { strokeDashoffset: 0, duration: 0.34, stagger: 0.08, delay: 0.15, ease: 'power3.out' },
      );

      gsap.fromTo(
        ['.event-detail__header', '.event-detail__story', '.event-detail__specs'],
        { clipPath: STENCIL_CLOSED },
        {
          clipPath: STENCIL_OPEN,
          stagger: 0.09,
          duration: 0.62,
          ease: 'expo.out',
          clearProps: 'clipPath',
        },
      );

      gsap.fromTo(
        ['.event-detail__hero-shadow', '.event-detail__hero-clip'],
        { clipPath: event.frame.wipeFromPolygon },
        { clipPath: event.frame.clipPolygon, duration: 0.7, delay: 0.08, ease: 'expo.out' },
      );

      const shots = gsap.utils.toArray('.event-detail__shot', root);
      if (shots.length) {
        gsap.fromTo(
          shots,
          { clipPath: WIPE_T_TO_B },
          {
            clipPath: WIPE_OPEN,
            stagger: 0.1,
            duration: 0.55,
            ease: 'power4.out',
            clearProps: 'clipPath',
            scrollTrigger: { trigger: '.event-detail__shots', start: 'top 88%', once: true },
          },
        );
      }

      gsap.fromTo(
        '.event-detail__place',
        { clipPath: WIPE_R_TO_L },
        {
          clipPath: WIPE_OPEN,
          duration: 0.72,
          ease: 'expo.out',
          clearProps: 'clipPath',
          scrollTrigger: { trigger: '.event-detail__place', start: 'top 88%', once: true },
        },
      );

      const ctaBox = root.querySelector('.gallery-cta__box');
      const ctaStroke = root.querySelector('.gallery-cta__stroke');
      if (ctaBox) {
        gsap.fromTo(
          '.gallery-cta__content',
          { clipPath: WIPE_L_TO_R },
          {
            clipPath: WIPE_OPEN,
            duration: 0.55,
            ease: 'expo.out',
            clearProps: 'clipPath',
            scrollTrigger: { trigger: ctaBox, start: 'top 90%', once: true },
          },
        );
      }
      if (ctaBox && ctaStroke) {
        gsap.set(ctaStroke, { strokeDasharray: 102, strokeDashoffset: 102 });
        gsap.to(ctaStroke, {
          strokeDashoffset: 0,
          duration: 0.65,
          ease: 'expo.out',
          scrollTrigger: { trigger: ctaBox, start: 'top 90%', once: true },
        });
      }

      const cleanups = [];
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

      ScrollTrigger.refresh();
      return () => cleanups.forEach((fn) => fn());
    }, root);

    return () => mm.revert();
  }, [event]);

  return (
    <main
      ref={pageRef}
      className={`event-detail${isPortrait ? ' event-detail--portrait' : ''}`}
      aria-label={`${event.title} — ${event.subtitle}`}
    >
      {/* Fixed close in the menu toggle's spot; portalled out of the smooth-scroll container so it stays pinned */}
      {createPortal(
        <a
          ref={closeRef}
          href={PROJECTS_HREF}
          className="event-detail__close"
          aria-label="Close and return to all projects"
          onClick={(e) => onNavigate?.(PROJECTS_HREF, e)}
        >
          <svg viewBox="0 0 48 44" fill="none" aria-hidden="true">
            <defs>
              <filter id="event-close-ink-filter" x="-16%" y="-16%" width="132%" height="132%">
                <feTurbulence type="fractalNoise" baseFrequency="0.11" numOctaves="2" seed="5" result="noise" />
                <feDisplacementMap in="SourceGraphic" in2="noise" scale="2.1" xChannelSelector="R" yChannelSelector="G" />
              </filter>
            </defs>
            <g filter="url(#event-close-ink-filter)">
              <InkCloseStrokes strokeClass="event-detail__close-stroke" />
            </g>
          </svg>
        </a>,
        document.body,
      )}

      <section className="event-detail__lead" aria-label="Project overview">
        <header className="event-detail__header">
          <p className="event-detail__meta">
            <span>{event.category}</span>
            <span className="event-detail__date">{event.date}</span>
          </p>
          <h1>{event.title}</h1>
          <p className="event-detail__subtitle">{event.subtitle}</p>
        </header>

        <figure className="event-detail__hero" style={{ aspectRatio: event.aspect }}>
          <span
            className="event-detail__hero-shadow"
            style={{ clipPath: event.frame.clipPolygon }}
            aria-hidden="true"
          />
          <div className="event-detail__hero-clip" style={{ clipPath: event.frame.clipPolygon }}>
            <img src={event.image} alt={event.alt} decoding="async" />
          </div>
        </figure>

        <div className="event-detail__story">
          <p className="event-detail__summary">{event.summary}</p>
          <p>{event.fieldNotes}</p>
        </div>

        <dl className="event-detail__specs">
          <div>
            <dt>WHEN</dt>
            <dd>{event.date}</dd>
          </div>
          <div>
            <dt>MEDIUM</dt>
            <dd>{event.medium}</dd>
          </div>
          <div>
            <dt>SCALE</dt>
            <dd>{event.scale}</dd>
          </div>
          <div>
            <dt>CREW</dt>
            <dd>{event.crew}</dd>
          </div>
        </dl>
      </section>

      <section className="event-detail__shots" aria-label="On-site details">
        <h2 className="event-detail__heading">ON SITE</h2>
        <div className="event-detail__shot-grid">
          {event.shots.map((shot, i) => (
            <figure key={shot.caption} className={`event-detail__shot event-detail__shot--${i + 1}`}>
              <div className="event-detail__shot-clip">
                <img
                  src={event.image}
                  alt={`${event.title} detail: ${shot.caption}`}
                  style={{
                    objectPosition: `${shot.x}% ${shot.y}%`,
                    transformOrigin: `${shot.x}% ${shot.y}%`,
                    transform: `scale(${shot.zoom})`,
                  }}
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <figcaption>{shot.caption}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="event-detail__place" aria-label="Location details">
        <div className="event-detail__place-band">
          <div className="event-detail__place-main">
            <h2 className="event-detail__heading">LOCATION</h2>
            <p className="event-detail__venue">{event.place.venue}</p>
            <address className="event-detail__address">
              {event.place.address.map((line) => (
                <span key={line}>{line}</span>
              ))}
            </address>
          </div>

          <div className="event-detail__place-side">
            <dl className="event-detail__place-facts">
              <div>
                <dt>THE SITE</dt>
                <dd>{event.place.site}</dd>
              </div>
              <div>
                <dt>GETTING THERE</dt>
                <dd>{event.place.access}</dd>
              </div>
            </dl>

            <a
              className="event-detail__map-link"
              data-gsap-fill-btn
              href={mapsHref}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span className="event-detail__map-fill" data-gsap-fill aria-hidden="true" />
              <span>[OPEN IN MAPS]</span>
            </a>
          </div>
        </div>
      </section>

      <section className="gallery-cta event-detail__cta" aria-label="Commission a project">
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
              <h2>WANT ONE OF THESE FOR YOUR SPACE?</h2>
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
                href={PROJECTS_HREF}
                onClick={(e) => onNavigate?.(PROJECTS_HREF, e)}
              >
                <span className="gallery-cta__btn-fill" data-gsap-fill aria-hidden="true" />
                <span>[ALL PROJECTS]</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
