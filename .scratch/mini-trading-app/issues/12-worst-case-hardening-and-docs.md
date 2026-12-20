# 12: Worst-case and layout-shift hardening, then docs

**What to build:** The finished app is stress-tested, free of layout shift, reviewed, and documented so a reviewer can run, test and understand it in minutes.

**Blocked by:** 08, 09, 10, 11

**Status:** ready-for-agent

- [ ] A `/break-ui` pass feeds worst-case data (very long names, one-letter names, empty and very large lists, extreme and tiny prices, many simultaneous **Ticks**) behind a development-only toggle that does not ship; everything that breaks is fixed
- [ ] A layout-shift pass on slow connections at phone and desktop widths finds and fixes every shift
- [ ] A final bug-finding pass and a code review are run over the whole branch and their findings addressed; code is simplified
- [ ] The README explains how to run and test the app, summarises what was built, and lists known limitations and assumptions, linking the ADRs
- [ ] The full test suite, type-check and lint pass from a clean checkout with the documented commands
