/**
 * Whether this browser has already opened the gated section.
 *
 * In its own module so the component file exports only a component, which is
 * what fast refresh requires.
 */

const STORAGE_KEY = 'portfolio:thinking-unlocked';

export function readUnlocked() {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === 'yes';
  } catch {
    // Private windows and blocked storage: the door still opens, it just does
    // not stay open across a reload.
    return false;
  }
}

export function rememberUnlocked() {
  try {
    window.localStorage.setItem(STORAGE_KEY, 'yes');
  } catch {
    /* nothing to do */
  }
}
