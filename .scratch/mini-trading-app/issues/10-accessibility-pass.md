# 10: Accessibility pass

**What to build:** The whole app can be used with a keyboard and a screen reader, meets contrast requirements, works with large tap targets on touch, and respects reduced motion.

**Blocked by:** 05, 07

**Status:** ready-for-agent

- [ ] Every control is reachable and operable by keyboard, with a visible focus indicator
- [ ] Landmarks, headings, labels and live regions give a screen reader the same information as the screen, including prices, direction, **Star** state, the chart and the connection state
- [ ] All text meets 4.5:1 contrast on its background; direction is never conveyed by colour alone
- [ ] Touch targets are at least 44px on touch devices
- [ ] Reduced-motion preference disables animation
- [ ] An automated accessibility scan runs in the browser smoke journeys for all three screens and passes
