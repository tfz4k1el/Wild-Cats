import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const WIPE_LEFT_TO_RIGHT = 'inset(-10% 105% -12% -10%)';
const WIPE_RIGHT_TO_LEFT = 'inset(0 0 0 100%)';
const WIPE_TOP_TO_BOTTOM = 'inset(-8% -8% 108% -8%)';
const WIPE_BOTTOM_TO_TOP = 'inset(100% 0 0 0)';
const WIPE_OPEN = 'inset(-10% -10% -12% -10%)';

export function useStudioAnimations(scopeRef, page) {
  useEffect(() => {
    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      if (page !== 'home') {
        // Subpages (gallery, projects) orchestrate their own lazy-mounted GSAP animations
        return;
      }

      // Hero: paint-roller / stencil wipes on layered collage
      gsap.fromTo(
        '.hero__bg',
        { clipPath: WIPE_LEFT_TO_RIGHT },
        { clipPath: WIPE_OPEN, duration: 0.75, ease: 'expo.out', clearProps: 'clipPath' },
      );
      gsap.fromTo(
        ['.hero__photo--mural', '.hero__photo--tee', '.hero__photo--hoodie'],
        { clipPath: WIPE_BOTTOM_TO_TOP },
        {
          clipPath: WIPE_OPEN,
          stagger: 0.12,
          duration: 0.65,
          delay: 0.15,
          ease: 'power4.out',
          clearProps: 'clipPath',
        },
      );
      gsap.fromTo(
        ['.hero__tagline', '.hero__scroll'],
        { clipPath: WIPE_LEFT_TO_RIGHT },
        {
          clipPath: WIPE_OPEN,
          stagger: 0.12,
          duration: 0.55,
          delay: 0.35,
          ease: 'power3.out',
          clearProps: 'clipPath',
        },
      );

      // Projects: bounding boxes wipe right-to-left, project images wipe opposite (left-to-right)
      gsap.utils.toArray('.band').forEach((band) => {
        gsap.fromTo(
          band,
          { clipPath: WIPE_RIGHT_TO_LEFT },
          {
            clipPath: WIPE_OPEN,
            duration: 0.85,
            ease: 'expo.out',
            clearProps: 'clipPath',
            scrollTrigger: { trigger: band, start: 'top 88%', once: true },
          },
        );
      });

      gsap.utils.toArray('.project').forEach((project) => {
        const burst = project.querySelector('.burst');
        const text = project.querySelector('.project__text');
        if (burst) {
          gsap.fromTo(
            burst,
            { clipPath: WIPE_LEFT_TO_RIGHT },
            {
              clipPath: WIPE_OPEN,
              duration: 0.85,
              ease: 'expo.out',
              clearProps: 'clipPath',
              scrollTrigger: { trigger: project, start: 'top 88%', once: true },
            },
          );
        }
        if (text) {
          gsap.fromTo(
            text,
            { clipPath: WIPE_RIGHT_TO_LEFT },
            {
              clipPath: WIPE_OPEN,
              duration: 0.7,
              delay: 0.1,
              ease: 'power3.out',
              clearProps: 'clipPath',
              scrollTrigger: { trigger: project, start: 'top 88%', once: true },
            },
          );
        }
      });

      gsap.fromTo(
        '.see-all',
        { clipPath: WIPE_RIGHT_TO_LEFT },
        {
          clipPath: WIPE_OPEN,
          duration: 0.55,
          ease: 'power4.out',
          clearProps: 'clipPath',
          scrollTrigger: { trigger: '.see-all', start: 'top 92%', once: true },
        },
      );

      const seeAllEl = document.querySelector('.see-all');
      if (seeAllEl) {
        const onSeeAllEnter = () => {
          gsap.fromTo(
            seeAllEl,
            { clipPath: WIPE_LEFT_TO_RIGHT },
            { clipPath: WIPE_OPEN, duration: 0.38, ease: 'expo.out', clearProps: 'clipPath' },
          );
        };
        seeAllEl.addEventListener('mouseenter', onSeeAllEnter);
        seeAllEl.addEventListener('focus', onSeeAllEnter);
      }

      // Let's Talk banner: top-to-bottom box wipe + left-to-right typography wipe
      gsap.fromTo(
        '.talk__box',
        { clipPath: WIPE_TOP_TO_BOTTOM },
        {
          clipPath: WIPE_OPEN,
          duration: 0.7,
          ease: 'power4.out',
          clearProps: 'clipPath',
          scrollTrigger: { trigger: '.talk', start: 'top 88%', once: true },
        },
      );
      gsap.fromTo(
        ['.talk__sub', '.talk__title'],
        { clipPath: WIPE_LEFT_TO_RIGHT },
        {
          clipPath: WIPE_OPEN,
          stagger: 0.1,
          duration: 0.6,
          delay: 0.12,
          ease: 'power3.out',
          clearProps: 'clipPath',
          scrollTrigger: { trigger: '.talk', start: 'top 88%', once: true },
        },
      );

      // Process: directional stencil wipes across the 3 skewed panels
      gsap.fromTo(
        ['.process__eyebrow', '.process__title'],
        { clipPath: WIPE_LEFT_TO_RIGHT },
        {
          clipPath: WIPE_OPEN,
          stagger: 0.08,
          duration: 0.55,
          ease: 'power3.out',
          clearProps: 'clipPath',
          scrollTrigger: { trigger: '.process', start: 'top 88%', once: true },
        },
      );
      gsap.fromTo(
        '.process__tile-stencil',
        { clipPath: WIPE_LEFT_TO_RIGHT },
        {
          clipPath: WIPE_OPEN,
          stagger: 0.12,
          duration: 0.72,
          ease: 'expo.out',
          clearProps: 'clipPath',
          scrollTrigger: { trigger: '.process__track', start: 'top 88%', once: true },
        },
      );

      // Services & Team: left-to-right / right-to-left text wipes + poster tile wipes
      gsap.fromTo(
        ['.services__intro h2', '.services__why', '.services__list li'],
        { clipPath: WIPE_LEFT_TO_RIGHT },
        {
          clipPath: WIPE_OPEN,
          stagger: 0.08,
          duration: 0.6,
          ease: 'power3.out',
          clearProps: 'clipPath',
          scrollTrigger: { trigger: '.services__top', start: 'top 88%', once: true },
        },
      );
      gsap.fromTo(
        '.services__about',
        { clipPath: WIPE_RIGHT_TO_LEFT },
        {
          clipPath: WIPE_OPEN,
          duration: 0.7,
          delay: 0.1,
          ease: 'power3.out',
          clearProps: 'clipPath',
          scrollTrigger: { trigger: '.services__top', start: 'top 88%', once: true },
        },
      );
      gsap.fromTo(
        '.services__story',
        { clipPath: WIPE_LEFT_TO_RIGHT },
        {
          clipPath: WIPE_OPEN,
          duration: 0.65,
          ease: 'power3.out',
          clearProps: 'clipPath',
          scrollTrigger: { trigger: '.services__bottom', start: 'top 88%', once: true },
        },
      );
      gsap.fromTo(
        '.team__grid figure',
        { clipPath: WIPE_TOP_TO_BOTTOM },
        {
          clipPath: WIPE_OPEN,
          stagger: { amount: 0.45, from: 'start' },
          duration: 0.55,
          ease: 'power4.out',
          clearProps: 'clipPath',
          scrollTrigger: { trigger: '.team', start: 'top 88%', once: true },
        },
      );
      gsap.fromTo(
        '.team .doodle',
        { clipPath: WIPE_LEFT_TO_RIGHT },
        {
          clipPath: WIPE_OPEN,
          stagger: 0.07,
          duration: 0.45,
          delay: 0.25,
          ease: 'power2.out',
          clearProps: 'clipPath',
          scrollTrigger: { trigger: '.team', start: 'top 88%', once: true },
        },
      );

      // Contact: stencil wipe on info & hand-cut form tiles
      gsap.fromTo(
        '.contact__info',
        { clipPath: WIPE_LEFT_TO_RIGHT },
        {
          clipPath: WIPE_OPEN,
          duration: 0.65,
          ease: 'power3.out',
          clearProps: 'clipPath',
          scrollTrigger: { trigger: '.contact', start: 'top 88%', once: true },
        },
      );
      gsap.fromTo(
        '.contact__field',
        { clipPath: WIPE_TOP_TO_BOTTOM },
        {
          clipPath: WIPE_OPEN,
          stagger: 0.09,
          duration: 0.6,
          ease: 'power4.out',
          clearProps: 'clipPath',
          scrollTrigger: { trigger: '.contact', start: 'top 88%', once: true },
        },
      );
      gsap.fromTo(
        '.contact__doodle',
        { clipPath: WIPE_LEFT_TO_RIGHT },
        {
          clipPath: WIPE_OPEN,
          stagger: 0.12,
          duration: 0.45,
          delay: 0.25,
          ease: 'power2.out',
          clearProps: 'clipPath',
          scrollTrigger: { trigger: '.contact', start: 'top 88%', once: true },
        },
      );
    }, scopeRef);

    return () => mm.revert();
  }, [scopeRef, page]);
}
