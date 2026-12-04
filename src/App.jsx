import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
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

const GalleryPage = lazy(() => import('./components/GalleryPage.jsx'));
const ProjectsPage = lazy(() => import('./components/ProjectsPage.jsx'));
const ProjectDetailPage = lazy(() => import('./components/ProjectDetailPage.jsx'));

function parseRouteFromHash() {
  const hash = window.location.hash;
  if (hash === '#/gallery') return { page: 'gallery', detailSlug: null };
  if (hash === '#/projects') return { page: 'projects', detailSlug: null };
  if (hash.startsWith('#/gallery/')) {
    const slug = hash.slice('#/gallery/'.length).replace(/\/+$/, '');
    if (slug) return { page: 'gallery-detail', detailSlug: slug };
  }
  return { page: 'home', detailSlug: null };
}

export default function App() {
  const [route, setRoute] = useState(parseRouteFromHash);
  const { page, detailSlug } = route;
  const pendingAnchorRef = useRef(null);
  const appRef = useRef(null);

  useStudioAnimations(appRef, page);

  useEffect(() => {
    const hash = window.location.hash;
    if (hash && hash !== '#/gallery' && hash !== '#/projects' && !hash.startsWith('#/gallery/')) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
      window.scrollTo(0, 0);
    }

    const onHashChange = () => {
      const next = parseRouteFromHash();
      setRoute(next);
      if (next.page !== 'home') {
        window.scrollTo(0, 0);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const scrollToTarget = useCallback((target) => {
    if (!target || target === '#' || target === '#/') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const id = target.replace(/^#/, '');
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleNavigate = useCallback(
    (target, event) => {
      event?.preventDefault();

      if (target === '#/gallery' || target === '#/projects' || target?.startsWith('#/gallery/')) {
        if (window.location.hash !== target) {
          window.location.hash = target;
        }
        const nextRoute =
          target === '#/gallery'
            ? { page: 'gallery', detailSlug: null }
            : target === '#/projects'
              ? { page: 'projects', detailSlug: null }
              : { page: 'gallery-detail', detailSlug: target.slice('#/gallery/'.length) };
        setRoute(nextRoute);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      if (page !== 'home') {
        pendingAnchorRef.current = target;
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
        setRoute({ page: 'home', detailSlug: null });
        return;
      }

      scrollToTarget(target);
    },
    [page, scrollToTarget],
  );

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
      <Header currentPage={page} onNavigate={handleNavigate} />

      {page === 'gallery' ? (
        <Suspense fallback={<main className="projects-page" />}>
          <ProjectsPage onNavigate={handleNavigate} />
        </Suspense>
      ) : page === 'projects' ? (
        <Suspense fallback={<main className="gallery-page" />}>
          <GalleryPage onNavigate={handleNavigate} />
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
      <IconDefs />
    </div>
  );
}
