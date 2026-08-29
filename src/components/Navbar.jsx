import { useEffect, useState } from 'react';
import site from '../site.json';

// `essential` links stay visible on the narrowest screens; the rest are hidden
// below sm, where four links push the pill wider than the viewport.
const LINKS = site.nav.map((link, i) => ({
  label: link.label,
  id: link.href.replace('#', ''),
  essential: i < 2,
}));

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState('home');

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 100);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Track which section owns the upper third of the viewport.
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      { rootMargin: '-20% 0px -70% 0px', threshold: 0 }
    );

    LINKS.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  const scrollTo = (event, id) => {
    event.preventDefault();
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 flex justify-center pt-4 md:pt-6 px-4">
      <div
        className={`inline-flex items-center rounded-full backdrop-blur-md border border-white/10 bg-surface px-2 py-2 transition-shadow duration-300 ${
          scrolled ? 'shadow-md shadow-black/10' : ''
        }`}
      >
        <a
          href="#home"
          onClick={(e) => scrollTo(e, 'home')}
          aria-label="Home"
          className="group relative w-9 h-9 rounded-full p-px transition-transform duration-300 hover:scale-110"
        >
          <span
            aria-hidden="true"
            className="absolute inset-0 rounded-full"
            style={{
              background: 'linear-gradient(90deg, #89AACC 0%, #4E85BF 100%)',
            }}
          />
          <span
            aria-hidden="true"
            className="absolute inset-0 rounded-full opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            style={{
              background: 'linear-gradient(90deg, #4E85BF 0%, #89AACC 100%)',
            }}
          />
          <span className="relative flex h-full w-full items-center justify-center rounded-full bg-bg font-display italic text-[13px] text-text-primary">
            AS
          </span>
        </a>

        <span className="hidden sm:block w-px h-5 bg-stroke mx-1" />

        {LINKS.map((link) => (
          <a
            key={link.id}
            href={`#${link.id}`}
            onClick={(e) => scrollTo(e, link.id)}
            className={`text-xs sm:text-sm rounded-full px-3 sm:px-4 py-1.5 sm:py-2 transition-colors duration-200 ${
              link.essential ? '' : 'hidden sm:block'
            } ${
              active === link.id
                ? 'text-text-primary bg-stroke/50'
                : 'text-muted hover:text-text-primary hover:bg-stroke/50'
            }`}
          >
            {link.label}
          </a>
        ))}

        <span className="hidden sm:block w-px h-5 bg-stroke mx-1" />

        {/* Discoverability for the palette; the shortcut works regardless. */}
        <kbd className="hidden md:flex items-center gap-0.5 rounded-md border border-stroke px-1.5 py-1 text-[10px] text-text-primary/40">
          ⌘K
        </kbd>

        <a
          href="#contact"
          onClick={(e) => scrollTo(e, 'contact')}
          className="group relative text-xs sm:text-sm rounded-full"
        >
          <span
            aria-hidden="true"
            className="accent-gradient-animated pointer-events-none absolute rounded-full opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            style={{ inset: '-2px' }}
          />
          <span className="relative z-10 flex items-center gap-1 rounded-full bg-surface backdrop-blur-md px-3 sm:px-4 py-1.5 sm:py-2 text-text-primary">
            Say hi
            <span aria-hidden="true">↗</span>
          </span>
        </a>
      </div>
    </nav>
  );
}
