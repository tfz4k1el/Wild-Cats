import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrollSmoother } from 'gsap/ScrollSmoother';
import { PROJECTS_LIST } from '../data/projectsData.js';

const STENCIL_CLOSED = 'polygon(0% 0%, 0% 0%, -14% 100%, -14% 100%)';
const STENCIL_OPEN = 'polygon(0% 0%, 114% 0%, 100% 100%, -14% 100%)';

export default function ProjectDetailPage({ projectSlug, onNavigate }) {
  const pageRef = useRef(null);

  const projectIndex = useMemo(() => {
    const idx = PROJECTS_LIST.findIndex((p) => p.id === projectSlug);
    return idx === -1 ? 0 : idx;
  }, [projectSlug]);

  const project = PROJECTS_LIST[projectIndex];
  const prevProject = PROJECTS_LIST[(projectIndex - 1 + PROJECTS_LIST.length) % PROJECTS_LIST.length];
  const nextProject = PROJECTS_LIST[(projectIndex + 1) % PROJECTS_LIST.length];

  useEffect(() => {
    ScrollSmoother.get()?.scrollTop(0);
    window.scrollTo(0, 0);
    ScrollTrigger.refresh();
  }, [projectSlug]);

  // Graffiti stencil-mask wipes and brushstroke frame draw (no fade, no displacement)
  useLayoutEffect(() => {
    const root = pageRef.current;
    if (!root) return;

    const mm = gsap.matchMedia();
    const cleanups = [];

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo(
        ['.project-detail__header', '.project-detail__hero-stencil'],
        { clipPath: STENCIL_CLOSED },
        {
          clipPath: STENCIL_OPEN,
          stagger: 0.08,
          duration: 0.65,
          ease: 'expo.out',
          clearProps: 'clipPath',
        },
      );

      gsap.fromTo(
        '.project-detail__hero-stroke',
        { strokeDasharray: 102, strokeDashoffset: 102 },
        { strokeDashoffset: 0, duration: 0.8, delay: 0.1, ease: 'power3.out' },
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
  }, [projectSlug]);

  return (
    <main ref={pageRef} className="project-detail" aria-label={project.title}>
      <svg className="projects-svg-defs" width="0" height="0" aria-hidden="true">
        <defs>
          <filter id="detail-brush-filter" x="-6%" y="-6%" width="112%" height="112%">
            <feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="2" seed="7" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.8" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
      </svg>

      <div className="project-detail__topbar">
        <a
          href="#/gallery"
          className="project-detail__back"
          data-gsap-fill-btn
          onClick={(e) => onNavigate?.('#/gallery', e)}
        >
          <span className="project-detail__btn-fill" data-gsap-fill aria-hidden="true" />
          <span>← BACK TO GALLERY</span>
        </a>

        <span className="project-detail__counter">
          {project.indexLabel} / 0{PROJECTS_LIST.length}
        </span>
      </div>

      <header className="project-detail__header">
        <h1>{project.title}</h1>
        <p className="project-detail__lead">{project.oneLiner}</p>
      </header>

      <figure className="project-detail__hero">
        <div className="project-detail__hero-stencil">
          <img
            src={project.image}
            alt={project.alt}
            style={{ objectPosition: project.imagePosition }}
            decoding="async"
          />
        </div>
        <svg
          className="project-detail__hero-frame"
          viewBox="0 0 1200 640"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            className="project-detail__hero-stroke"
            d="M 4 5 L 1196 3 L 1194 636 L 6 634 Z"
            pathLength="100"
            filter="url(#detail-brush-filter)"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      </figure>

      <section className="project-detail__body" aria-label="Project overview and specifications">
        <div className="project-detail__story">
          <p>{project.overview}</p>
          <p>{project.details}</p>
        </div>

        <dl className="project-detail__specs">
          <div>
            <dt>CLIENT</dt>
            <dd>{project.client}</dd>
          </div>
          <div>
            <dt>LOCATION</dt>
            <dd>{project.location}</dd>
          </div>
          <div>
            <dt>MEDIUM</dt>
            <dd>{project.medium}</dd>
          </div>
          <div>
            <dt>SCALE</dt>
            <dd>{project.scale}</dd>
          </div>
          <div>
            <dt>YEAR</dt>
            <dd>{project.year}</dd>
          </div>
        </dl>
      </section>

      <nav className="project-detail__pager" aria-label="More gallery works">
        <a
          href={`#/gallery/${prevProject.id}`}
          className="project-detail__pager-link"
          data-gsap-fill-btn
          onClick={(e) => onNavigate?.(`#/gallery/${prevProject.id}`, e)}
        >
          <span className="project-detail__btn-fill" data-gsap-fill aria-hidden="true" />
          <span className="project-detail__pager-label">← PREV // {prevProject.indexLabel}</span>
          <span className="project-detail__pager-title">{prevProject.title}</span>
        </a>

        <a
          href="#contact"
          className="project-detail__pager-link project-detail__pager-link--cta"
          data-gsap-fill-btn
          onClick={(e) => onNavigate?.('#contact', e)}
        >
          <span className="project-detail__btn-fill" data-gsap-fill aria-hidden="true" />
          <span className="project-detail__pager-label">COMMISSION</span>
          <span className="project-detail__pager-title">[START A PROJECT]</span>
        </a>

        <a
          href={`#/gallery/${nextProject.id}`}
          className="project-detail__pager-link project-detail__pager-link--next"
          data-gsap-fill-btn
          onClick={(e) => onNavigate?.(`#/gallery/${nextProject.id}`, e)}
        >
          <span className="project-detail__btn-fill" data-gsap-fill aria-hidden="true" />
          <span className="project-detail__pager-label">NEXT // {nextProject.indexLabel} →</span>
          <span className="project-detail__pager-title">{nextProject.title}</span>
        </a>
      </nav>
    </main>
  );
}
