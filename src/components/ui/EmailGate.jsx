import { useState } from 'react';
import GradientButton from './GradientButton';
import { rememberUnlocked } from '../../gateStorage';

/**
 * Email capture that also unlocks the section behind it.
 *
 * Honest about what it is: a doorway, not a lock. The site is static, so
 * anything the browser can eventually show is public to anyone who looks hard
 * enough. What this does buy is that the content is not in the main bundle
 * (see the dynamic import in Thinking.jsx) and a passer-by will not read it by
 * scrolling. Recruiters who want in, get in, and leave an address.
 *
 * The address goes wherever `endpoint` points; nothing is stored by this site.
 */

export default function EmailGate({ copy, onUnlock }) {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [state, setState] = useState('idle');
  const [error, setError] = useState(null);

  const submit = async (event) => {
    event.preventDefault();
    setError(null);

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('That does not look like an email address.');
      return;
    }

    setState('sending');
    try {
      if (copy.endpoint) {
        const response = await fetch(copy.endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ email, name, source: 'thinking' }),
        });
        if (!response.ok) throw new Error(`The form service returned ${response.status}`);
      }

      rememberUnlocked();
      setState('done');
      onUnlock();
    } catch (submitError) {
      // Never trap someone behind a broken form: let them in and say so.
      rememberUnlocked();
      setState('done');
      onUnlock();
      setError(
        `Your address did not send (${submitError.message}), but the section is open.`
      );
    }
  };

  return (
    <div className="mt-12 md:mt-16 rounded-3xl border border-stroke bg-surface/40 p-6 sm:p-10">
      <div className="mx-auto max-w-md text-center">
        <p className="text-xs uppercase tracking-[0.3em] text-text-primary/50">
          {copy.eyebrow}
        </p>
        <h3 className="mt-4 text-2xl md:text-3xl font-display italic text-text-primary">
          {copy.lead} <span className="not-italic font-body">{copy.italic}</span>
        </h3>
        <p className="mt-4 text-sm leading-relaxed text-text-primary/70">
          {copy.subtext}
        </p>

        <form onSubmit={submit} className="mt-7 flex flex-col gap-3">
          <label className="sr-only" htmlFor="gate-name">
            Your name
          </label>
          <input
            id="gate-name"
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Name (optional)"
            autoComplete="name"
            className="w-full rounded-full border border-stroke bg-bg px-5 py-3 text-sm text-text-primary placeholder:text-text-primary/35 outline-none focus:border-text-primary/40"
          />

          <label className="sr-only" htmlFor="gate-email">
            Your email
          </label>
          <input
            id="gate-email"
            type="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@company.com"
            autoComplete="email"
            className="w-full rounded-full border border-stroke bg-bg px-5 py-3 text-sm text-text-primary placeholder:text-text-primary/35 outline-none focus:border-text-primary/40"
          />

          <div className="mt-1 flex justify-center">
            <GradientButton
              as="button"
              type="submit"
              variant="solid"
              className={state === 'sending' ? 'pointer-events-none opacity-70' : ''}
            >
              {state === 'sending' ? 'Sending' : copy.buttonLabel}
            </GradientButton>
          </div>
        </form>

        {error && (
          <p className="mt-4 text-xs text-amber-300/90">{error}</p>
        )}

        <p className="mt-5 text-[11px] leading-relaxed text-text-primary/40">
          {copy.note}
        </p>
      </div>
    </div>
  );
}
