// DESIGN.md patterns written down once. Heights: 40px (button-primary), 44px for touch pointers.
const control = "inline-flex h-10 items-center justify-center gap-2 rounded-md text-sm font-semibold pointer-coarse:h-11";

/** button-primary: the one yellow action on a screen. */
export const primaryButton = `${control} bg-primary px-6 text-on-primary`;

/** button-secondary-on-dark, with the hairline that separates it from a card. */
export const secondaryButton = `${control} border border-hairline px-4 text-body hover:bg-elevated`;

/** A toggle in a row of toggles (nav, filters, periods). Callers add their own horizontal padding. */
export const tabButton = (active: boolean) => `${control} ${active ? "bg-elevated text-body" : "text-muted-strong hover:text-body"}`;

/** markets-table-card / price-chart-card: flat surface, 12px corners. */
export const card = "rounded-xl bg-card";
export const cardPadding = "p-4 sm:p-6";
