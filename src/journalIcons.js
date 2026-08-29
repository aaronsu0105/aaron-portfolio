/**
 * Icon names available to journal entries, and the keyword rules that pick one
 * when an entry has not set `icon` itself.
 *
 * Kept out of the component file so that file exports only a component, which
 * is what fast refresh requires.
 */

export const JOURNAL_ICON_NAMES = [
  'market',
  'softball',
  'camera',
  'dna',
  'certificate',
  'book',
  'code',
  'spark',
];

// First match wins, so put the more specific words first.
const RULES = [
  [/market|stock|equit|trad|ticker|portfolio/i, 'market'],
  [/softball|baseball|team|captain|league|sport/i, 'softball'],
  [/photo|camera|lens|visual|archive|film/i, 'camera'],
  [/biotech|bioinformat|health|genom|clinical|lab|science/i, 'dna'],
  [/licen[cs]|certif|exam|course|securities|designation/i, 'certificate'],
  [/read|writ|note|journal|essay|book/i, 'book'],
  [/code|software|build|ship|app|protocol|dev/i, 'code'],
];

/** Best icon for an entry: an explicit choice, else inferred from the title. */
export function iconForEntry(entry = {}) {
  if (entry.icon && JOURNAL_ICON_NAMES.includes(entry.icon)) return entry.icon;

  // The title is checked on its own first. Searching title and description
  // together lets a stray word in the body outvote the subject: a photography
  // entry that happens to mention "portfolio" would come back as a chart.
  const byTitle = RULES.find(([pattern]) => pattern.test(entry.title ?? ''));
  if (byTitle) return byTitle[1];

  const byBody = RULES.find(([pattern]) => pattern.test(entry.description ?? ''));
  return byBody ? byBody[1] : 'spark';
}
