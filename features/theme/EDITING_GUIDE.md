# Changing the website theme

Start here. Most changes need only `engine.ts`; no page markup needs editing.

**Design constraint:** preserve the original layout, styling, controls and animation style unless the user explicitly requests a design change. Do not add an Appearance panel or a second chat launcher. The existing Clippy input remains the entry point; validated `Theme:` requests apply directly. Default styles in `app/globals.css` are the original design. Theme CSS overrides are opt-in, not global restyling.

**Animation clarification:** keep all original animations, including Clippy speech typing and the floating input's spring expansion/collapse. Preserve their timing and appearance. Optimize scheduling, duplicate work and cleanup; do not replace animated UI with static elements or add global animation suppression. Existing component-level accessibility behavior stays as originally implemented.

1. `engine.ts`: default tokens, four presets, contrast validation and CSS variable compilation.
2. `schema.ts`: strict allowed values. Unknown keys and executable values are rejected.
3. `registry.ts`: compact model-facing catalog and example response.
4. `theme.css`: presentation rules for the tokens and registered sections.
5. `ThemeProvider.tsx`: preview, apply, persistence, undo, reset and cross-tab synchronization.

Example model response:

```json
{"schemaVersion":1,"status":"ok","patch":{"preset":"ocean","tokens":{"radius":"large","bodyFont":"sans"},"sections":{"projects":{"density":"compact"}}}}
```

Use `ThemeScope` with the existing IDs: hero, about, experience, skills, projects, github, contact, resume, navigation, chat. React renders the five movable sections in `theme.order`. Do not manipulate DOM order, inject style strings, execute model output, or add arbitrary selectors. Logos, project images and the PDF retain their own colors.

Colors must be opaque six-digit hex values. Text and muted text must contrast with every surface by at least 4.5:1. Set `onAccent` for filled buttons. A preset resets previous overrides; subsequent token/section patches merge with the current state. Hero, contact, resume and chat cannot be hidden. Internal state helpers do not require additional visible controls.

To add a capability, update the schema, engine/compiler, catalog, CSS renderer and tests together. Do not advertise a capability that has no renderer. Keep enum choices small so a small model can return valid patches. The original AI model remains the default; do not change model configuration unless requested.

Run `npm run typecheck`, `npm run lint`, `npm test`, and `npm run build`. In a browser check each preset, multiple applied patches plus reload, cancel, undo, reset, mobile layout, keyboard focus and reduced motion. Model-quality benchmarking requires provider credentials and is separate from schema correctness.
