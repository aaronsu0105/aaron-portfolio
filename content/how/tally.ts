/**
 * Tally's "How it works": one purchase, followed to the cent.
 *
 * Every purchase, person and card here is made up. The rules are Tally's own,
 * rewritten in small pieces. Money is always whole cents. Beside each rule is
 * the Rust or server file it follows.
 */

export type Category = "Food" | "Transport";
export type Bonus = "dining" | "groceries" | "transit";

export type Purchase = {
  id: string;
  /** On the picker. */
  label: string;
  /** What the bank sends. */
  bankLine: string;
  date: string;
  items: { name: string; cents: number }[];
  notes?: string[];
  /** 13% where it applies. Groceries and transit passes have none. */
  taxCents: number;
  /** People to start with, you included. */
  people: number;
};

export const purchases: Purchase[] = [
  {
    id: "dinner",
    label: "Dinner",
    bankLine: "TST* NOODLE HOUSE RESTAURANT 0042",
    date: "Oct 18",
    items: [
      { name: "Beef noodle soup", cents: 1795 },
      { name: "Chili oil wontons", cents: 1249 },
      { name: "Scallion noodles", cents: 1399 },
      { name: "Crispy tofu", cents: 939 },
      { name: "Jasmine tea", cents: 300 },
    ],
    taxCents: 739,
    people: 3,
  },
  {
    id: "groceries",
    label: "Groceries",
    bankLine: "POS PURCHASE MAPLE STREET GROCERY 118",
    date: "Oct 21",
    items: [
      { name: "Jasmine rice", cents: 1399 },
      { name: "Coffee beans", cents: 1204 },
      { name: "Tofu, two packs", cents: 558 },
      { name: "Apples", cents: 526 },
      { name: "Eggs, a dozen", cents: 449 },
    ],
    taxCents: 0,
    people: 3,
  },
  {
    id: "transit",
    label: "Transit pass",
    bankLine: "CITY TRANSIT MONTHLY PASS 7781",
    date: "Oct 1",
    items: [{ name: "Monthly pass, October", cents: 8200 }],
    notes: ["Good from Oct 1 to 31", "All buses and trains"],
    taxCents: 0,
    people: 1,
  },
];

export const totalOf = (purchase: Purchase) =>
  purchase.items.reduce((sum, item) => sum + item.cents, purchase.taxCents);

/* Reading the bank line. merchant.rs and classifier.rs */

/** Names Tally already knows. A user can add or fix one, and it sticks. */
const aliases: [alias: string, name: string][] = [
  ["noodle house", "Noodle House"],
  ["maple street grocery", "Maple Street Grocery"],
  ["city transit", "City Transit"],
];
/** Letters and digits only, so "Uber*Eats" and "UBER EATS" are the same key. */
const key = (text: string) => text.toLowerCase().replace(/[^a-z0-9]/g, "");

/** The longest known name inside the bank line wins. */
export function merchantName(bankLine: string): string {
  const line = key(bankLine);
  const hits = aliases.filter(([alias]) => line.includes(key(alias)));
  hits.sort((a, b) => key(b[0]).length - key(a[0]).length);
  return hits[0]?.[1] ?? bankLine;
}

/** A small slice of the real word list, with how sure each word makes it. */
const words: [word: string, category: Category, sureness: number][] = [
  ["restaurant", "Food", 0.75],
  ["grocery", "Food", 0.75],
  ["cafe", "Food", 0.75],
  ["transit", "Transport", 0.75],
  ["parking", "Transport", 0.75],
  ["bus", "Transport", 0.5],
];
/** Any less sure than this and Tally asks instead of guessing. */
const SURE_ENOUGH = 0.6;

/** The longest matching word picks the category. */
export function categorize(bankLine: string): { word: string; category: Category } | null {
  const line = bankLine.toLowerCase();
  const hits = words.filter(([word]) => line.includes(word)).sort((a, b) => b[0].length - a[0].length);
  const best = hits[0];
  return best && best[2] >= SURE_ENOUGH ? { word: best[0], category: best[1] } : null;
}

/** Groceries are Food in the budget, but cards pay them their own rate. card_category_rules.json */
export function bonusFor(bankLine: string, category: Category): Bonus {
  if (category === "Transport") return "transit";
  return /grocery|supermarket|market/i.test(bankLine) ? "groceries" : "dining";
}

/** The bank line in pieces: what is kept, what is dropped, and the word that decided it. */
export function readLine(bankLine: string): { text: string; role: "keep" | "drop" | "decides" }[] {
  const name = merchantName(bankLine).toUpperCase().split(" ");
  const decides = categorize(bankLine)?.word.toUpperCase();
  return bankLine.split(" ").map((text) => ({
    text,
    role: text === decides ? "decides" : name.includes(text) ? "keep" : "drop",
  }));
}

/* The budget. dashboard.rs */

/** Spent in each category this month. The same example month as the screenshots. */
export const month: Record<Category, { limitCents: number; allCents: number }> = {
  Food: { limitCents: 38000, allCents: 23315 },
  Transport: { limitCents: 12500, allCents: 8575 },
};

export function budgetWith(category: Category, cents: number) {
  const { limitCents, allCents } = month[category];
  return {
    limitCents,
    beforeCents: allCents - cents,
    afterCents: allCents,
    leftCents: limitCents - allCents,
  };
}

/* The card. card_optimizer.rs */

export type Card = { id: string; name: string; base: number; bonuses: Partial<Record<Bonus, number>> };

/** Made up cards. Rates are hundredths of a percent, so 150 is 1.5%. */
export const cards: Card[] = [
  { id: "everyday", name: "Everyday", base: 150, bonuses: {} },
  { id: "pantry", name: "Pantry", base: 50, bonuses: { groceries: 250 } },
  { id: "night", name: "Night Out", base: 50, bonuses: { dining: 350 } },
];

export type Offer = { card: Card; rate: number; backCents: number };

/** Base rate plus the bonus, rounded to the cent. */
export const offerFrom = (card: Card, bonus: Bonus, cents: number): Offer => {
  const rate = card.base + (card.bonuses[bonus] ?? 0);
  return { card, rate, backCents: Math.round((cents * rate) / 10000) };
};

/** The most cents back wins. On a tie the earlier card stays. */
export function bestCard(bonus: Bonus, cents: number): { best: Offer; offers: Offer[] } {
  const offers = cards.map((card) => offerFrom(card, bonus, cents));
  return { offers, best: offers.reduce((top, offer) => (offer.backCents > top.backCents ? offer : top)) };
}

/* The split. split_evenly in squad.rs */

export const people = ["You", "Priya", "Leo", "Sam", "Ana"];

/** Whole cents each. Whatever is left over goes out one cent at a time, from the top of the list. */
export function splitEvenly(totalCents: number, count: number): { cents: number; extra: boolean }[] {
  if (count <= 0) return [];
  const each = Math.trunc(totalCents / count);
  const left = Math.abs(totalCents % count);
  const cent = totalCents < 0 ? -1 : 1;
  return Array.from({ length: count }, (_, i) => ({ cents: i < left ? each + cent : each, extra: i < left }));
}

/** "64.21" */
export const plain = (cents: number) =>
  `${cents < 0 ? "-" : ""}${Math.floor(Math.abs(cents) / 100)}.${String(Math.abs(cents) % 100).padStart(2, "0")}`;
export const dollars = (cents: number) => `$${plain(cents)}`;
export const percent = (rate: number) => `${rate / 100}%`;

/* Plus. readEntitlementState in functions/play-entitlement.js */

const TODAY = Date.UTC(2026, 9, 22);

export type PlusCase = {
  id: string;
  label: string;
  /** What Google Play answers. Left out when there is no purchase to ask about. */
  play?: {
    state: "ACTIVE" | "IN_GRACE_PERIOD" | "CANCELED" | "ON_HOLD" | "EXPIRED";
    until: string;
    expiry: number;
  };
  why: string;
};

export const plusCases: PlusCase[] = [
  {
    id: "paid",
    label: "Paid up",
    play: { state: "ACTIVE", until: "Nov 12", expiry: Date.UTC(2026, 10, 12) },
    why: "Google Play says it's active and paid until Nov 12, so Plus is on.",
  },
  {
    id: "cancelled",
    label: "Cancelled early",
    play: { state: "CANCELED", until: "Nov 12", expiry: Date.UTC(2026, 10, 12) },
    why: "Cancelling only stops the next payment. This month is already paid for, so Plus stays on until Nov 12.",
  },
  {
    id: "hold",
    label: "Payment stuck",
    play: { state: "ON_HOLD", until: "Nov 12", expiry: Date.UTC(2026, 10, 12) },
    why: "Google Play put the subscription on hold, so Plus is off until the payment goes through.",
  },
  {
    id: "phone",
    label: "Only the phone says so",
    why: "There's no purchase for Google Play to confirm. The phone can ask, but it can't stamp its own ticket.",
  },
];

/** Paid for, and the paid time is not over. */
export const hasPlus = ({ play }: PlusCase) =>
  !!play && ["ACTIVE", "IN_GRACE_PERIOD", "CANCELED"].includes(play.state) && play.expiry > TODAY;

export const tallyWords = {
  pick: "Pick a purchase and follow it, to the cent.",
  example: "Example receipt",
  bank: "Your bank sends this",
  reads: "Tally reads this",
  drops: "The noise gets crossed out. The highlighted word picks the category. If Tally isn't sure, it asks.",
  card: "The card to pay with",
  cardNote: "Built and tested, but not switched on in the app yet.",
  plusTitle: "The phone can't say you paid",
  plusBody:
    "Tally Plus is a subscription that isn't on sale yet. Only the server can stamp the ticket, and it asks Google Play first.",
};
