# 11: Purposeful motion

**What to build:** Motion that helps the person follow what changed, and nothing else: a price-change flash, a rolling number, the **Star** toggle, the chart's **Period** change, and route transitions. Every animation is interruptible, never blocks interaction, and is off under reduced motion.

**Blocked by:** 07

**Status:** ready-for-agent

- [ ] Each of the five animations exists, uses composite-only properties where possible, and has a stated purpose
- [ ] Triggering any of them again mid-animation, or leaving mid-animation, never jumps, restarts oddly or ignores input
- [ ] No animation runs under reduced motion, and no information depends on one
- [ ] Rapid live **Ticks** do not cause layout shift or dropped frames
- [ ] The motion is reviewed against the animation skills' criteria and any findings are fixed
