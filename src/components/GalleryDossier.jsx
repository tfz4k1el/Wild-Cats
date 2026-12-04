import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';

const WIPE_SLASH_CLOSED = 'polygon(0% 0%, 0% 0%, -18% 100%, -18% 100%)';
const WIPE_SLASH_OPEN = 'polygon(0% 0%, 118% 0%, 100% 100%, -18% 100%)';
const WIPE_L_TO_R = 'inset(-4% 104% -4% -4%)';
const WIPE_T_TO_B = 'inset(-4% -4% 104% -4%)';
const WIPE_OPEN = 'inset(-4% -4% -4% -4%)';
const BTN_FILL_CLOSED = 'polygon(0% 0%, 0% 0%, -14% 100%, -14% 100%)';
const BTN_FILL_OPEN = 'polygon(0% 0%, 114% 0%, 100% 100%, -14% 100%)';

export default function GalleryDossier({ event, totalCount, onClose, onStep }) {
  const backdropRef = useRef(null);
  const frameRef = useRef(null);
  const mediaRef = useRef(null);
  const detailsRef = useRef(null);
  const closeBtnRef = useRef(null);
  const isClosingRef = useRef(false);

  const handleAnimatedClose = useCallback(() => {
    if (isClosingRef.current) return;
    isClosingRef.current = true;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !backdropRef.current) {
      onClose();
      return;
    }

    const tl = gsap.timeline({
      onComplete: () => {
        isClosingRef.current = false;
        onClose();
      },
    });

    tl.to([detailsRef.current, mediaRef.current], {
      clipPath: WIPE_L_TO_R,
      stagger: 0.03,
      duration: 0.16,
      ease: 'power3.in',
    }).to(
      backdropRef.current,
      {
        clipPath: WIPE_SLASH_CLOSED,
        duration: 0.2,
        ease: 'expo.in',
      },
      '-=0.08',
    );
  }, [onClose]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        handleAnimatedClose();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        onStep(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        onStep(-1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [onStep, handleAnimatedClose]);

  // Initial dossier open wipe + button fill wipes
  useLayoutEffect(() => {
    const backdrop = backdropRef.current;
    if (!backdrop) return;

    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const frameStroke = frameRef.current?.querySelector('.dossier-frame__stroke');
      const tl = gsap.timeline();

      tl.fromTo(
        backdrop,
        { clipPath: WIPE_SLASH_CLOSED },
        { clipPath: WIPE_SLASH_OPEN, duration: 0.42, ease: 'expo.out', clearProps: 'clipPath' },
      );

      if (frameStroke) {
        gsap.set(frameStroke, { strokeDasharray: 102, strokeDashoffset: 102 });
        tl.to(frameStroke, { strokeDashoffset: 0, duration: 0.5, ease: 'expo.out' }, '-=0.22');
      }

      const cleanups = [];
      backdrop.querySelectorAll('[data-dossier-btn]').forEach((btn) => {
        const fill = btn.querySelector('[data-dossier-fill]');
        if (!fill) return;
        gsap.set(fill, { clipPath: BTN_FILL_CLOSED });
        const onEnter = () => gsap.to(fill, { clipPath: BTN_FILL_OPEN, duration: 0.28, ease: 'expo.out' });
        const onLeave = () => gsap.to(fill, { clipPath: BTN_FILL_CLOSED, duration: 0.22, ease: 'power2.in' });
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

      return () => cleanups.forEach((fn) => fn());
    });

    return () => mm.revert();
  }, []);

  // Re-wipe media (first) and text (second) whenever the inspected event changes
  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const tl = gsap.timeline();
      tl.fromTo(
        mediaRef.current,
        { clipPath: WIPE_L_TO_R },
        { clipPath: WIPE_OPEN, duration: 0.48, ease: 'expo.out', clearProps: 'clipPath' },
      ).fromTo(
        detailsRef.current,
        { clipPath: WIPE_T_TO_B },
        { clipPath: WIPE_OPEN, duration: 0.38, ease: 'power3.out', clearProps: 'clipPath' },
        '-=0.24',
      );
    });

    return () => mm.revert();
  }, [event.id]);

  return (
    <div
      ref={backdropRef}
      className="gallery-dossier"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dossier-title"
      onClick={(e) => {
        if (e.target === backdropRef.current) handleAnimatedClose();
      }}
    >
      <div className="gallery-dossier__shell">
        <div className="gallery-dossier__inner">
          <div className="gallery-dossier__topbar">
            <div className="gallery-dossier__controls">
              <button
                type="button"
                className="gallery-dossier__nav-btn"
                data-dossier-btn
                onClick={() => onStep(-1)}
                aria-label="Previous event"
              >
                <span className="gallery-dossier__btn-fill" data-dossier-fill aria-hidden="true" />
                <span>[ ← PREV ]</span>
              </button>
              <button
                type="button"
                className="gallery-dossier__nav-btn"
                data-dossier-btn
                onClick={() => onStep(1)}
                aria-label="Next event"
              >
                <span className="gallery-dossier__btn-fill" data-dossier-fill aria-hidden="true" />
                <span>[ NEXT → ]</span>
              </button>
              <button
                ref={closeBtnRef}
                type="button"
                className="gallery-dossier__close"
                data-dossier-btn
                onClick={handleAnimatedClose}
                aria-label="Close event dossier"
              >
                <span className="gallery-dossier__btn-fill" data-dossier-fill aria-hidden="true" />
                <span>[ CLOSE × ]</span>
              </button>
            </div>
          </div>

          {/* Image First */}
          <div ref={mediaRef} className="gallery-dossier__media">
            <img src={event.image} alt={event.alt} />
          </div>

          {/* Text Second */}
          <div ref={detailsRef} className="gallery-dossier__body">
            <div className="gallery-dossier__headline">
              <span className="gallery-dossier__tag">
                [ {event.category} · {event.date} ]
              </span>
              <h2 id="dossier-title">{event.title}</h2>
              <p className="gallery-dossier__subtitle">{event.subtitle}</p>
              <p className="gallery-dossier__notes">{event.fieldNotes}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
