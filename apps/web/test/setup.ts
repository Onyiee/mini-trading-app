import "@testing-library/jest-dom/vitest";
import { cleanup, configure } from "@testing-library/react";
import { toast } from "sonner";
import { createElement } from "react";
import { afterEach, vi } from "vitest";

// NumberFlow is a custom element that jsdom cannot run; its rolling digits are checked in a real browser.
vi.mock("@number-flow/react", () => ({
  default: ({ value, locales, format }: { value: number; locales?: string; format?: Intl.NumberFormatOptions }) =>
    createElement("span", null, new Intl.NumberFormat(locales, format).format(value)),
}));

// Cold starts (first run, CI) compile everything at once; the default 1s is too tight for async queries.
configure({ asyncUtilTimeout: 4000 });

afterEach(() => {
  cleanup();
  toast.dismiss();
});

// jsdom has no layout engine; recharts only needs this to exist.
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

// Sonner reads this to follow the colour scheme.
if (typeof window !== "undefined") {
  // Sonner captures the pointer on its toasts; jsdom has no such API.
  Element.prototype.setPointerCapture ??= () => {};
  Element.prototype.releasePointerCapture ??= () => {};
  Element.prototype.hasPointerCapture ??= () => false;
  window.matchMedia ??= ((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener() {},
    removeEventListener() {},
    addListener() {},
    removeListener() {},
    dispatchEvent: () => false,
  })) as typeof window.matchMedia;
}
