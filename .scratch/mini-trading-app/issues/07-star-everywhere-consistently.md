# 07: Star everywhere, consistently

**What to build:** The **Star** control works the same on the list, the detail page and the **Watchlist**, and its state is always identical on all three, including across open browser tabs. Starring gives brief feedback and can be undone.

**Blocked by:** 04, 06

**Status:** ready-for-agent

- [ ] The detail page has a labelled Watch control that reflects and changes the same state as the list and the **Watchlist**
- [ ] A change made in one place is visible in the others immediately, without a reload
- [ ] A change made in one tab appears in other open tabs of the same **Client**
- [ ] Starring and un-starring each show a brief confirmation; un-starring offers Undo that restores the **Stock**
- [ ] Integration tests cover consistency across all three screens, cross-tab sync, and undo
