import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrollSmoother } from 'gsap/ScrollSmoother';
import { GALLERY_EVENTS } from '../data/galleryEvents.js';
import { PinkBandSvg } from './GallerySvg.jsx';
import GalleryDossier from './GalleryDossier.jsx';
import doodleCrown from '../assets/svg/doodle-crown.svg';
import doodleStar from '../assets/svg/doodle-star.svg';
import doodleCircle from '../assets/svg/doodle-circle.svg';
import doodleRight from '../assets/svg/doodle-right.svg';
import doodleTriangle from '../assets/svg/doodle-triangle.svg';

gsap.registerPlugin(ScrollTrigger, ScrollSmoother);

const WIPE_L_TO_R = 'inset(-12% 106% -12% -12%)';
const WIPE_R_TO_L = 'inset(-12% -12% -12% 106%)';
const WIPE_T_TO_B = 'inset(-12% -12% 106% -12%)';
const WIPE_OPEN = 'inset(-12% -12% -12% -12%)';
const POLY_WIPE_CLOSED = 'polygon(0% 0%, 0% 0%, -14% 100%, -14% 100%)';
const POLY_WIPE_OPEN = 'polygon(0% 0%, 114% 0%, 100% 100%, -14% 100%)';
const SHADOW_REST_CLIP = 'inset(87% -2% -4% -2%)';
const SHADOW_HOVER_CLIP = 'inset(-4% -4% -6% -4%)';

function EventCard({ event, variant = 'dark', onInspect, extraClass = '', doodles = null }) {
  const cardRef = useRef(null);
  const hoverTlRef = useRef(null);

  useLayoutEffect(() => {
    const card = cardRef.current;
    if (!card) return;

    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const shadow = card.querySelector('.event-frame__shadow');
      const accentStroke = card.querySelector('.event-frame__stroke--accent');

      if (shadow) gsap.set(shadow, { clipPath: SHADOW_REST_CLIP });
      if (accentStroke) gsap.set(accentStroke, { strokeDasharray: 102, strokeDashoffset: 102 });

      const tl = gsap.timeline({ paused: true });
      if (shadow) {
        tl.to(shadow, { clipPath: SHADOW_HOVER_CLIP, duration: 0.34, ease: 'expo.out' }, 0);
      }
      if (accentStroke) {
        tl.to(accentStroke, { strokeDashoffset: 0, duration: 0.42, ease: 'power3.out' }, 0);
      }

      hoverTlRef.current = tl;
    });

    return () => {
      hoverTlRef.current = null;
      mm.revert();
    };
  }, [variant]);

  const handleEnter = () => hoverTlRef.current?.play();
  const handleLeave = () => hoverTlRef.current?.reverse();

  return (
    <article
      ref={cardRef}
      id={`event-${event.indexLabel}`}
      data-event-index={event.indexLabel}
      data-wipe-from={event.frame.wipeFromPolygon}
      data-wipe-to={event.frame.clipPolygon}
      className={['event-card', `event-card--${variant}`, extraClass].filter(Boolean).join(' ')}
    >
      <button
        type="button"
        className="event-card__trigger"
        onClick={(e) => onInspect(event.id, e.currentTarget)}
        onMouseEnter={handleEnter}
        onMouseLeave={handleLeave}
        onFocus={handleEnter}
        onBlur={handleLeave}
        aria-label={`Inspect event ${event.indexLabel}: ${event.title} — ${event.subtitle}`}
      >
        {/* 1. IMAGE FIRST */}
        <div
          className="event-card__media"
          style={{ aspectRatio: event.aspect }}
        >
          <div className="event-card__photo-clip">
            <img
              className="event-card__img"
              src={event.image}
              alt={event.alt}
              decoding="async"
            />
          </div>

          {doodles}
        </div>

        {/* 2. TEXT SECOND */}
        <div className="event-card__body">
          <div className="event-card__meta">
            <span className="event-card__date">{event.date}</span>
          </div>

          <h2 className="event-card__title">
            <span>{event.title}</span>
          </h2>

          <p className="event-card__summary">{event.summary}</p>
          <p className="event-card__location">{event.location}</p>
        </div>
      </button>
    </article>
  );
}

export default function GalleryPage({ onNavigate }) {
  const pageRef = useRef(null);
  const triggerElRef = useRef(null);
  const [inspectedId, setInspectedId] = useState(null);
  const [activeProgressIndex, setActiveProgressIndex] = useState('01');

  const inspectedEvent = useMemo(
    () => GALLERY_EVENTS.find((ev) => ev.id === inspectedId) || null,
    [inspectedId],
  );

  const handleInspect = useCallback((id, element) => {
    triggerElRef.current = element || null;
    setInspectedId(id);
  }, []);

  const handleCloseDossier = useCallback(() => {
    setInspectedId(null);
    requestAnimationFrame(() => {
      triggerElRef.current?.focus();
    });
  }, []);

  const handleStepDossier = useCallback(
    (delta) => {
      if (!inspectedId) return;
      const idx = GALLERY_EVENTS.findIndex((ev) => ev.id === inspectedId);
      if (idx === -1) return;
      const nextIdx = (idx + delta + GALLERY_EVENTS.length) % GALLERY_EVENTS.length;
      setInspectedId(GALLERY_EVENTS[nextIdx].id);
    },
    [inspectedId],
  );

  // Scroll-driven GSAP wipes + stroke drawing progress for events, pink band, ruler & CTA
  useLayoutEffect(() => {
    const root = pageRef.current;
    if (!root) return;

    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const cards = gsap.utils.toArray('.event-card', root);

      // Update active ruler index based on which card is closest to viewport focal zone
      const syncActiveRuler = () => {
        if (!cards.length) return;
        if (window.scrollY < 48) {
          setActiveProgressIndex(cards[0].getAttribute('data-event-index') || '01');
          return;
        }
        const focalY = window.innerHeight * 0.44;
        let bestIdx = cards[0].getAttribute('data-event-index') || '01';
        let bestDist = Infinity;
        for (const card of cards) {
          const rect = card.getBoundingClientRect();
          const centerY = rect.top + rect.height * 0.42;
          const dist = Math.abs(centerY - focalY);
          if (dist < bestDist) {
            bestDist = dist;
            bestIdx = card.getAttribute('data-event-index') || bestIdx;
          }
        }
        setActiveProgressIndex(bestIdx);
      };

      // Scroll progress ruler line drawing progress + pin + active node sync
      const rulerTrack = root.querySelector('.gallery-ruler__fill');
      const rulerEl = root.querySelector('.gallery-ruler');
      const gridScope = root.querySelector('.gallery-archive');
      if (rulerEl && gridScope && window.innerWidth > 900) {
        ScrollTrigger.create({
          trigger: gridScope,
          start: 'top 118px',
          end: 'bottom 80%',
          pin: rulerEl,
          pinSpacing: false,
        });
      }
      if (rulerTrack && gridScope) {
        gsap.set(rulerTrack, { strokeDasharray: 100, strokeDashoffset: 100 });
        gsap.to(rulerTrack, {
          strokeDashoffset: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: gridScope,
            start: 'top 55%',
            end: 'bottom 80%',
            scrub: 0.2,
            onUpdate: syncActiveRuler,
          },
        });
      }
      syncActiveRuler();

      // Diagonal Pink Band wipe + hand-inked border drawing progress
      const bandFill = root.querySelector('.gallery-band__fill');
      const bandEdge = root.querySelector('.gallery-band__edge');
      const bandShards = root.querySelectorAll('.gallery-band__shard');
      const bandSection = root.querySelector('.gallery-band');

      if (bandSection && bandFill) {
        gsap.fromTo(
          bandFill,
          { clipPath: WIPE_R_TO_L },
          {
            clipPath: WIPE_OPEN,
            duration: 0.72,
            ease: 'expo.out',
            clearProps: 'clipPath',
            scrollTrigger: { trigger: bandSection, start: 'top 88%', once: true },
          },
        );
      }
      if (bandSection && bandEdge) {
        gsap.set(bandEdge, { strokeDasharray: 102, strokeDashoffset: 102 });
        gsap.to(bandEdge, {
          strokeDashoffset: 0,
          duration: 0.82,
          ease: 'expo.out',
          scrollTrigger: { trigger: bandSection, start: 'top 88%', once: true },
        });
      }
      if (bandSection && bandShards.length) {
        gsap.fromTo(
          bandShards,
          { clipPath: WIPE_L_TO_R },
          {
            clipPath: WIPE_OPEN,
            stagger: 0.1,
            duration: 0.4,
            delay: 0.2,
            ease: 'power3.out',
            clearProps: 'clipPath',
            scrollTrigger: { trigger: bandSection, start: 'top 88%', once: true },
          },
        );
      }

      // Per-event card wipe (image first, shadow synced, text second)
      cards.forEach((card, i) => {
        const media = card.querySelector('.event-card__photo-clip');
        const shadow = card.querySelector('.event-frame__shadow');
        const wipeFrom = card.getAttribute('data-wipe-from');
        const wipeTo = card.getAttribute('data-wipe-to');
        const body = card.querySelector('.event-card__body');
        const doodles = card.querySelectorAll('.gallery-doodle');

        const isAboveFold = i < 2;
        const tl = gsap.timeline(
          isAboveFold
            ? { delay: 0.08 + i * 0.08 }
            : { scrollTrigger: { trigger: card, start: 'top 88%', once: true } },
        );

        if (media && wipeFrom && wipeTo) {
          tl.fromTo(
            media,
            { clipPath: wipeFrom },
            { clipPath: wipeTo, duration: 0.56, ease: 'expo.out' },
            0,
          );
        }
        if (shadow) {
          tl.fromTo(
            shadow,
            { clipPath: 'inset(87% 102% -4% -2%)' },
            { clipPath: SHADOW_REST_CLIP, duration: 0.56, ease: 'expo.out' },
            0,
          );
        }
        if (body) {
          tl.fromTo(
            body,
            { clipPath: WIPE_T_TO_B },
            { clipPath: WIPE_OPEN, duration: 0.44, ease: 'power3.out', clearProps: 'clipPath' },
            0.2,
          );
        }
        if (doodles.length) {
          tl.fromTo(
            doodles,
            { clipPath: WIPE_L_TO_R },
            {
              clipPath: WIPE_OPEN,
              stagger: 0.06,
              duration: 0.36,
              ease: 'power2.out',
              clearProps: 'clipPath',
            },
            0.24,
          );
        }
      });

      // Bottom CTA box wipe & border draw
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
      if (ctaStroke) {
        gsap.set(ctaStroke, { strokeDasharray: 102, strokeDashoffset: 102 });
        gsap.to(ctaStroke, {
          strokeDashoffset: 0,
          duration: 0.65,
          ease: 'expo.out',
          scrollTrigger: { trigger: ctaBox, start: 'top 90%', once: true },
        });
      }

      // GSAP hover wipes for CTA buttons
      const cleanups = [];
      root.querySelectorAll('[data-gsap-fill-btn]').forEach((btn) => {
        const fill = btn.querySelector('[data-gsap-fill]');
        if (!fill) return;
        gsap.set(fill, { clipPath: POLY_WIPE_CLOSED });

        const onEnter = () => {
          gsap.to(fill, { clipPath: POLY_WIPE_OPEN, duration: 0.3, ease: 'expo.out' });
        };
        const onLeave = () => {
          gsap.to(fill, { clipPath: POLY_WIPE_CLOSED, duration: 0.25, ease: 'power2.in' });
        };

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
  }, []);

  // GSAP wipe for active scroll ruler node indicator
  useLayoutEffect(() => {
    const root = pageRef.current;
    if (!root) return;

    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      root.querySelectorAll('.gallery-ruler__node').forEach((node) => {
        const fill = node.querySelector('.gallery-ruler__node-fill');
        if (!fill) return;
        const isCurrent = node.classList.contains('is-current');
        gsap.to(fill, {
          clipPath: isCurrent ? POLY_WIPE_OPEN : POLY_WIPE_CLOSED,
          duration: 0.28,
          ease: 'expo.out',
        });
      });
    });

    return () => mm.revert();
  }, [activeProgressIndex]);

  useEffect(() => {
    ScrollSmoother.get()?.scrollTop(0);
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    ScrollSmoother.get()?.paused(Boolean(inspectedEvent));
    return () => ScrollSmoother.get()?.paused(false);
  }, [inspectedEvent]);

  const handleRulerJump = (indexLabel) => {
    const el = document.getElementById(`event-${indexLabel}`);
    if (!el) return;
    const smoother = ScrollSmoother.get();
    if (smoother) {
      smoother.scrollTo(el, true, 'center center');
    } else {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const event1 = GALLERY_EVENTS[0];
  const event2 = GALLERY_EVENTS[1];
  const event3 = GALLERY_EVENTS[2];
  const event4 = GALLERY_EVENTS[3];
  const event5 = GALLERY_EVENTS[4];

  return (
    <main ref={pageRef} className="gallery-page" aria-label="Wild Catz Events Gallery">
      <div className="gallery-archive">
        {/* Sticky GSAP Scroll-Drawing Progress Ruler */}
        <aside className="gallery-ruler" aria-label="Event sequence progress">
          <div className="gallery-ruler__track-wrap">
            <svg className="gallery-ruler__svg" viewBox="0 0 4 400" preserveAspectRatio="none" aria-hidden="true">
              <line className="gallery-ruler__bg" x1="2" y1="0" x2="2" y2="400" vectorEffect="non-scaling-stroke" />
              <line
                className="gallery-ruler__fill"
                x1="2"
                y1="0"
                x2="2"
                y2="400"
                pathLength="100"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
            <ul className="gallery-ruler__nodes">
              {GALLERY_EVENTS.map((ev) => (
                <li key={ev.id}>
                  <button
                    type="button"
                    className={`gallery-ruler__node${activeProgressIndex === ev.indexLabel ? ' is-current' : ''}`}
                    onClick={() => handleRulerJump(ev.indexLabel)}
                    aria-label={`Jump to event ${ev.indexLabel}: ${ev.title}`}
                  >
                    <span className="gallery-ruler__node-fill" aria-hidden="true" />
                    <span className="gallery-ruler__node-label">{ev.indexLabel}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </aside>

        {/* Row 1: Asymmetric pair on black canvas */}
        <section className="gallery-row gallery-row--top" aria-label="Events 01 and 02">
          <EventCard event={event1} variant="dark" onInspect={handleInspect} extraClass="event-card--lead" />
          <EventCard event={event2} variant="dark" onInspect={handleInspect} extraClass="event-card--stepped" />
        </section>

        {/* Row 2: Signature Slanted Pink Band Spotlight (Event 03) */}
        <section className="gallery-band" aria-label="Featured Event 03">
          <PinkBandSvg />

          {/* Gutter doodles strictly at outer margins of pink band */}
          <img className="gallery-doodle gallery-doodle--circle" src={doodleCircle} alt="" aria-hidden="true" />
          <img className="gallery-doodle gallery-doodle--right" src={doodleRight} alt="" aria-hidden="true" />

          <div className="gallery-band__inner">
            <EventCard
              event={event3}
              variant="pink"
              onInspect={handleInspect}
              extraClass="event-card--spotlight"
              doodles={
                <>
                  <img className="gallery-doodle gallery-doodle--crown" src={doodleCrown} alt="" aria-hidden="true" />
                  <img className="gallery-doodle gallery-doodle--star" src={doodleStar} alt="" aria-hidden="true" />
                </>
              }
            />
          </div>
        </section>

        {/* Row 3: Reversed Asymmetric pair on black canvas */}
        <section className="gallery-row gallery-row--bottom" aria-label="Events 04 and 05">
          <EventCard event={event4} variant="dark" onInspect={handleInspect} extraClass="event-card--tall-left" />
          <EventCard
            event={event5}
            variant="dark"
            onInspect={handleInspect}
            extraClass="event-card--stepped"
            doodles={
              <img className="gallery-doodle gallery-doodle--triangle" src={doodleTriangle} alt="" aria-hidden="true" />
            }
          />
        </section>
      </div>

      {/* Bottom Studio Commission CTA */}
      <section className="gallery-cta" aria-label="Commission a project or event">
        <div className="gallery-cta__box">
          <svg className="gallery-cta__svg" viewBox="0 0 1200 220" preserveAspectRatio="none" aria-hidden="true">
            <path
              className="gallery-cta__shadow"
              d="M 18 16 L 1192 8 L 1184 214 L 10 208 Z"
            />
            <path
              className="gallery-cta__stroke"
              d="M 8 10 L 1186 2 L 1178 206 L 4 200 Z"
              pathLength="100"
              vectorEffect="non-scaling-stroke"
            />
          </svg>

          <div className="gallery-cta__content">
            <div className="gallery-cta__copy">
              <h2>BOOK THE COLLECTIVE FOR YOUR SPACE</h2>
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

      {inspectedEvent &&
        createPortal(
          <GalleryDossier
            event={inspectedEvent}
            totalCount={GALLERY_EVENTS.length}
            onClose={handleCloseDossier}
            onStep={handleStepDossier}
          />,
          document.body,
        )}
    </main>
  );
}
