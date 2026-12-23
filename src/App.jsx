import { Suspense, lazy, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrollSmoother } from 'gsap/ScrollSmoother';
import { useStudioAnimations } from './hooks/useStudioAnimations.js';
import { BurstDefs, IconDefs } from './components/SvgDefs.jsx';
import Header from './components/Header.jsx';
import Hero from './components/Hero.jsx';
import Projects from './components/Projects.jsx';
import Talk from './components/Talk.jsx';
import Process from './components/Process.jsx';
import Services from './components/Services.jsx';
import Contact from './components/Contact.jsx';
import Footer from './components/Footer.jsx';

gsap.registerPlugin(ScrollTrigger, ScrollSmoother);

const GalleryPage = lazy(() => import('./components/GalleryPage.jsx'));
const ProjectsPage = lazy(() => import('./components/ProjectsPage.jsx'));
const EventDetailPage = lazy(() => import('./components/EventDetailPage.jsx'));
const ProjectDetailPage = lazy(() => import('./components/ProjectDetailPage.jsx'));

const HOME_ROUTE = { page: 'home', detailSlug: null };

// Returns the sub-page route for a "#/..." hash, or null for home / in-page anchors
function matchSubPage(hash) {
  if (!hash) return null;
  if (hash === '#/gallery') return { page: 'gallery', detailSlug: null };
  if (hash === '#/projects') return { page: 'projects', detailSlug: null };
  if (hash.startsWith('#/gallery/')) {
    const slug = hash.slice('#/gallery/'.length).replace(/\/+$/, '');
    if (slug) return { page: 'gallery-detail', detailSlug: slug };
  }
  if (hash.startsWith('#/projects/')) {
    const slug = hash.slice('#/projects/'.length).replace(/\/+$/, '');
    if (slug) return { page: 'event-detail', detailSlug: slug };
  }
  return null;
}

function parseRouteFromHash() {
  return matchSubPage(window.location.hash) || HOME_ROUTE;
}

// Remembers which event sub-page the projects page was reached from, so it can reopen at that card
function withReturnSlug(next, prev) {
  return {
    ...next,
    returnSlug: next.page === 'projects' && prev?.page === 'event-detail' ? prev.detailSlug : null,
  };
}

export default function App() {
  const [route, setRoute] = useState(parseRouteFromHash);
  const { page, detailSlug, returnSlug } = route;
  const pendingAnchorRef = useRef(null);
  const appRef = useRef(null);
  const smootherRef = useRef(null);
  const routeRef = useRef(route);

  // Applies a route change once; returns false when already on that route
  const goTo = useCallback((next) => {
    const prev = routeRef.current;
    if (prev.page === next.page && prev.detailSlug === next.detailSlug) return false;
    const resolved = withReturnSlug(next, prev);
    routeRef.current = resolved;
    setRoute(resolved);
    return true;
  }, []);

  useStudioAnimations(appRef, page);

  // GSAP ScrollSmoother across the app (respects reduced motion)
  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      smootherRef.current = ScrollSmoother.create({
        wrapper: '#smooth-wrapper',
        content: '#smooth-content',
        smooth: 1.15,
        smoothTouch: 0.1,
        effects: true,
      });

      return () => {
        smootherRef.current?.kill();
        smootherRef.current = null;
      };
    });

    return () => mm.revert();
  }, []);

  useEffect(() => {
    const hash = window.location.hash;
    if (hash && !matchSubPage(hash)) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
      window.scrollTo(0, 0);
    }

    const onHashChange = () => {
      const next = parseRouteFromHash();
      // Hash changes triggered by handleNavigate are already applied; only react to real route changes
      if (goTo(next) && next.page !== 'home') {
        smootherRef.current?.scrollTop(0);
        window.scrollTo(0, 0);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [goTo]);

  const scrollToTarget = useCallback((target) => {
    const smoother = smootherRef.current || ScrollSmoother.get();
    if (!target || target === '#' || target === '#/') {
      if (smoother) {
        smoother.scrollTo(0, true);
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }
    const id = target.replace(/^#/, '');
    const el = document.getElementById(id);
    if (el) {
      if (smoother) {
        smoother.scrollTo(el, true, 'top 96px');
      } else {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  }, []);

  const handleNavigate = useCallback(
    (target, event) => {
      event?.preventDefault();

      const subPage = matchSubPage(target);
      if (subPage) {
        if (window.location.hash !== target) {
          window.location.hash = target;
        }
        goTo(subPage);
        smootherRef.current?.scrollTop(0);
        window.scrollTo(0, 0);
        return;
      }

      if (page !== 'home') {
        pendingAnchorRef.current = target;
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
        goTo(HOME_ROUTE);
        return;
      }

      scrollToTarget(target);
    },
    [page, scrollToTarget, goTo],
  );

  useEffect(() => {
    const rafId = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
    return () => cancelAnimationFrame(rafId);
  }, [page, detailSlug]);

  useEffect(() => {
    if (page === 'home' && pendingAnchorRef.current) {
      const target = pendingAnchorRef.current;
      pendingAnchorRef.current = null;
      let timerId = 0;
      const rafId = requestAnimationFrame(() => {
        ScrollTrigger.refresh();
        timerId = window.setTimeout(() => {
          scrollToTarget(target);
          ScrollTrigger.update();
        }, 40);
      });
      return () => {
        cancelAnimationFrame(rafId);
        clearTimeout(timerId);
      };
    }
  }, [page, scrollToTarget]);

  return (
    <div ref={appRef}>
      <BurstDefs />
      {page !== 'event-detail' && <Header currentPage={page} onNavigate={handleNavigate} />}

      <div id="smooth-wrapper">
        <div id="smooth-content">
          {page === 'gallery' ? (
            <Suspense fallback={<main className="projects-page" />}>
              <ProjectsPage onNavigate={handleNavigate} />
            </Suspense>
          ) : page === 'projects' ? (
            <Suspense fallback={<main className="gallery-page" />}>
              <GalleryPage onNavigate={handleNavigate} returnSlug={returnSlug} />
            </Suspense>
          ) : page === 'event-detail' ? (
            <Suspense fallback={<main className="event-detail" />}>
              <EventDetailPage eventSlug={detailSlug} onNavigate={handleNavigate} />
            </Suspense>
          ) : page === 'gallery-detail' ? (
            <Suspense fallback={<main className="project-detail" />}>
              <ProjectDetailPage projectSlug={detailSlug} onNavigate={handleNavigate} />
            </Suspense>
          ) : (
            <>
              <Hero />
              <Projects onNavigate={handleNavigate} />
              <Talk onNavigate={handleNavigate} />
              <Process />
              <Services />
              <Contact />
            </>
          )}

          <Footer onNavigate={handleNavigate} />
        </div>
      </div>

      <IconDefs />
    </div>
  );
}
