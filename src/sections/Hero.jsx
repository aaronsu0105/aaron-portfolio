import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
// three.js is ~400KB of the bundle and exists for one background, so it loads
// after the page has painted rather than blocking it. The poster underneath
// means the hero is never empty while that happens.
const CellField = lazy(() => import('../components/ui/CellField'));
import GradientButton from '../components/ui/GradientButton';
import site from '../site.json';

const COPY = site.hero;
const ROLES = COPY.roles;

// "A {role} lives in {location}." split so the role can animate in place.
const [BEFORE_ROLE, AFTER_ROLE] = COPY.sentence.split('{role}');

export default function Hero() {
  const scope = useRef(null);
  const [roleIndex, setRoleIndex] = useState(0);

  useEffect(() => {
    const id = window.setInterval(
      () => setRoleIndex((i) => (i + 1) % ROLES.length),
      2000
    );
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      tl.from('.name-reveal', { opacity: 0, y: 50, duration: 1.2, delay: 0.1 });
      tl.from(
        '.blur-in',
        {
          opacity: 0,
          filter: 'blur(10px)',
          y: 20,
          duration: 1,
          stagger: 0.1,
        },
        0.3
      );
    }, scope);
    return () => ctx.revert();
  }, []);

  const scrollTo = (event, id) => {
    event.preventDefault();
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section
      id="home"
      ref={scope}
      className="relative min-h-screen w-full overflow-hidden flex items-center justify-center"
    >
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute inset-0 hero-poster" aria-hidden="true" />
        <Suspense fallback={null}>
          <CellField />
        </Suspense>
        <div className="absolute inset-0 bg-black/45" />
        <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-bg to-transparent" />
      </div>

      <div className="relative z-10 flex flex-col items-center text-center px-6 pt-28 pb-24">
        <span className="blur-in text-xs text-muted uppercase tracking-[0.3em] mb-8">
          {COPY.eyebrow}
        </span>

        <h1
          className="name-reveal text-6xl md:text-8xl lg:text-9xl font-display italic leading-[0.9] tracking-tight text-white mb-6"
          style={{
            // The cell behind is luminous, so the name needs its own weight of
            // shadow to sit in front of it rather than blend into it.
            textShadow:
              '0 2px 30px rgba(0,0,0,0.85), 0 1px 4px rgba(0,0,0,0.9)',
          }}
        >
          {COPY.name}
        </h1>

        <p
          className="blur-in text-lg md:text-xl text-text-primary/85 mb-4"
          style={{ textShadow: '0 1px 12px rgba(0,0,0,0.8)' }}
        >
          {BEFORE_ROLE}
          <span
            key={roleIndex}
            className="font-display italic text-white animate-role-fade-in inline-block"
          >
            {ROLES[roleIndex]}
          </span>
          {AFTER_ROLE.replace('{location}', COPY.location)}
        </p>

        <p
          className="blur-in text-sm md:text-base text-text-primary/70 max-w-md mb-12"
          style={{ textShadow: '0 1px 10px rgba(0,0,0,0.8)' }}
        >
          {COPY.description}
        </p>

        <div className="blur-in inline-flex flex-wrap justify-center gap-4">
          <GradientButton
            variant="solid"
            href="#work"
            onClick={(e) => scrollTo(e, 'work')}
          >
            {COPY.primaryLabel}
          </GradientButton>
          <GradientButton
            href="#contact"
            onClick={(e) => scrollTo(e, 'contact')}
          >
            {COPY.secondaryLabel}
            <span aria-hidden="true">↗</span>
          </GradientButton>
        </div>
      </div>

      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-3">
        <span className="text-xs text-text-primary/60 uppercase tracking-[0.2em]">
          {COPY.scrollLabel}
        </span>
        <span className="relative block w-px h-10 bg-stroke overflow-hidden">
          <span className="accent-gradient absolute inset-x-0 h-1/2 animate-scroll-down" />
        </span>
      </div>
    </section>
  );
}
