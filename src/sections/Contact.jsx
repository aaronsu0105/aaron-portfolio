import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import HlsVideo from '../components/ui/HlsVideo';
import GradientButton from '../components/ui/GradientButton';
import SocialIcon from '../components/ui/SocialIcon';
import site from '../site.json';

const HLS_SOURCE =
  'https://stream.mux.com/Aa02T7oM1wH5Mk5EEVDYhbZ1ChcdhRsS2m1NYyx4Ua1g.m3u8';

const COPY = site.contact;
const EMAIL = COPY.email;
const SOCIALS = site.socials;

const MARQUEE_WORD = `${COPY.marquee} • `;

export default function Contact() {
  const trackRef = useRef(null);

  useLayoutEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return undefined;

    const ctx = gsap.context(() => {
      gsap.to(trackRef.current, {
        xPercent: -50,
        duration: 40,
        ease: 'none',
        repeat: -1,
      });
    });
    return () => ctx.revert();
  }, []);

  return (
    <footer
      id="contact"
      className="relative bg-bg pt-16 md:pt-20 pb-8 md:pb-12 overflow-hidden"
    >
      <div className="absolute inset-0 overflow-hidden">
        <HlsVideo
          src={HLS_SOURCE}
          className="absolute top-1/2 left-1/2 min-w-full min-h-full object-cover -translate-x-1/2 -translate-y-1/2 scale-y-[-1]"
        />
        <div className="absolute inset-0 bg-black/60" />
        <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-bg to-transparent" />
      </div>

      <div className="relative z-10">
        <div className="overflow-hidden py-6">
          <div ref={trackRef} className="flex w-max whitespace-nowrap">
            {/* Two identical halves so the -50% loop is seamless. */}
            {[0, 1].map((half) => (
              <span
                key={half}
                className="text-3xl md:text-5xl font-display italic text-text-primary/25"
              >
                {MARQUEE_WORD.repeat(10)}
              </span>
            ))}
          </div>
        </div>

        <div className="max-w-[1200px] mx-auto px-6 md:px-10 lg:px-16 flex flex-col items-center text-center py-16 md:py-24">
          <span className="text-xs text-text-primary/60 uppercase tracking-[0.3em] mb-6">
            {COPY.eyebrow}
          </span>
          <h2
            className="text-4xl md:text-6xl lg:text-7xl leading-[1.05] tracking-tight text-white mb-8"
            style={{ textShadow: '0 2px 24px rgba(0,0,0,0.85)' }}
          >
            {COPY.lead} <span className="font-display italic">{COPY.italic}</span>
          </h2>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <GradientButton variant="solid" href={`mailto:${EMAIL}`}>
              {EMAIL}
              <span aria-hidden="true">↗</span>
            </GradientButton>

            {/* For a recruiter, "email me" is a task and "grab 15 minutes" is a
                click. Hidden until a booking URL is set. */}
            {COPY.bookingUrl && (
              <GradientButton
                href={COPY.bookingUrl}
                target="_blank"
                rel="noreferrer"
              >
                {COPY.bookingLabel || 'Book a call'}
                <span aria-hidden="true">↗</span>
              </GradientButton>
            )}
          </div>
        </div>

        <div className="max-w-[1200px] mx-auto px-6 md:px-10 lg:px-16">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-6 border-t border-stroke pt-8">
            <div className="flex items-center gap-6">
              {SOCIALS.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target={social.href.startsWith('http') ? '_blank' : undefined}
                  rel="noreferrer"
                  aria-label={social.label}
                  className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-text-primary/70 hover:text-text-primary transition-colors duration-200"
                >
                  <SocialIcon name={social.icon} />
                  {social.label}
                </a>
              ))}
            </div>

            <div className="flex items-center gap-3">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 animate-pulse-dot" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>
              <span className="text-xs uppercase tracking-[0.2em] text-text-primary/70">
                {COPY.availability}
              </span>
            </div>
          </div>

          <p className="mt-8 text-center text-xs text-muted/50">
            © {new Date().getFullYear()} {COPY.footer}
          </p>
        </div>
      </div>
    </footer>
  );
}
