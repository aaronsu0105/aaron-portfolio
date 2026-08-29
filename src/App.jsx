import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Analytics } from '@vercel/analytics/react';
import LoadingScreen from './sections/LoadingScreen';
import Navbar from './components/Navbar';
import CommandPalette from './components/ui/CommandPalette';
import Hero from './sections/Hero';
import SelectedWorks from './sections/SelectedWorks';
import Journal from './sections/Journal';
import Experience from './sections/Experience';
import Skills from './sections/Skills';
import Thinking from './sections/Thinking';
import Holdings from './sections/Holdings';
import Stats from './sections/Stats';
import Contact from './sections/Contact';
import MediaPanel from './components/dev/MediaPanel';

export default function App() {
  const [isLoading, setIsLoading] = useState(true);

  // Hold the page at the top while the loader runs so the GSAP hero entrance
  // plays from a known scroll position.
  useEffect(() => {
    document.body.style.overflow = isLoading ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isLoading]);

  return (
    <>
      <AnimatePresence>
        {isLoading && <LoadingScreen onComplete={() => setIsLoading(false)} />}
      </AnimatePresence>

      {!isLoading && (
        <motion.main
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, ease: [0.25, 0.1, 0.25, 1] }}
          className="bg-bg text-text-primary"
        >
          <Navbar />
          <CommandPalette />
          <Hero />
          <SelectedWorks />
          <Journal />
          <Experience />
          <Skills />
          <Thinking />
          {/*
            Visual playground is parked until there are photos for it. Nothing
            was deleted: src/sections/Explorations.jsx, src/generative.js and
            src/gallery.json are all still here. To bring it back, restore the
            import and this line:
              import Explorations from './sections/Explorations';
              <Explorations />
            and point the "View all" actions below back at #explorations.
          */}
          <Holdings />
          <Stats />
          <Contact />
        </motion.main>
      )}

      {import.meta.env.DEV && <MediaPanel />}

      {/* Aggregate only: page views, referrers, countries. No cookies, and it
          cannot tell you who an individual visitor is. */}
      <Analytics />
    </>
  );
}
