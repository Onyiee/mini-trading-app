# AGENTS.md

## Design system (required)

All agents working in this repo MUST read and follow [DESIGN.md](./DESIGN.md) before creating or modifying any UI, styling, layout, copy tone, or visual asset.

- Treat `DESIGN.md` as the single source of truth for colors, typography, spacing, components, and theming (dark/light). Use its tokens; do not invent new colors, fonts, or spacing values.
- If a request conflicts with `DESIGN.md`, flag the conflict to the user instead of silently deviating.
- If `DESIGN.md` is missing a needed token or component, propose an addition to it rather than hard-coding a one-off.
- Reference visuals live in `inspirations/`; use them for context only; `DESIGN.md` takes precedence.
