# Theme architecture for small AI models and easy code maintenance

Proposed design; accompanies [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md). This specifies future interfaces, not currently implemented behavior.

## Core approach

The model converts natural language to a small JSON patch using documented names. A deterministic application engine validates that patch, calculates a complete theme and renders it through CSS variables and React props. The model does not inspect HTML, generate selectors, execute JavaScript, edit source files or fetch the DOM structure from Pinecone.

The same public contract supports an in-site assistant, a manual theme editor, preset buttons and an AI coding agent editing a theme file. Presets are the easiest path for small models; patches provide precision.

```mermaid
flowchart LR
  Request[Visitor request] --> Context[Compact capability catalog + current values]
  Context --> Model[Configured small model]
  Model --> Validate[Schema + policy validation]
  Validate --> Preview[Preview candidate theme]
  Preview --> Apply[Apply transaction]
  Apply --> State[Versioned ThemeState]
  State --> CSS[CSS variables]
  State --> React[React layout variants]
  State --> Storage[Validated local persistence]
  State --> Undo[Undo and reset]
```

## File structure

```text
app/
  layout.tsx                         server metadata, fonts, provider shell
  page.tsx                           route composition
  api/theme/route.ts                 validated API adapter
components/
  sections/                         reusable sections, not route imports
  ui/                               Button, Field, Card, Dialog, Status
data/
  portfolio/                        factual content, separate from appearance
  themes/
    night-desk.json                  current appearance, default
    light-paper.json
    ocean.json
    monochrome.json
features/
  theme/
    schema.ts                       single runtime schema + inferred TS types
    defaults.ts                     complete deterministic default state
    registry.ts                     targets, allowed fields, enums, descriptions
    reducer.ts                      pure apply/undo/reset transitions
    validate.ts                     schema + semantic/accessibility checks
    compile.ts                      validated tokens -> CSS variable values
    persistence.ts                  versioned read/write/migration
    ThemeProvider.tsx               state, scoped preview and transactions
    ThemeControls.tsx               preview/apply/cancel/undo/reset
    ThemeScope.tsx                  registered section/component overrides
    model/
      prompt.ts                     generated compact catalog + examples
      interpret.ts                  provider call, response parsing, one repair
    fixtures/                       requests, valid patches, rejection cases
    README.md                       public API and examples
  chat/                             chat state/UI; calls theme public API
  contact/                          forms and email state/UI
lib/server/
  providers/openrouter.ts           shared timeout/schema-aware client
  api/                              validation, CORS, errors, limits
styles/
  tokens.css                        default semantic variables
  primitives.css                    shared surfaces/buttons/fields
  variants.css                      explicit layout/density/motion variants
docs/
  AI_EDITING_GUIDE.md                where to make each kind of change
```

Keep theme client code independent of server provider imports. `schema`, `registry`, reducer and compiler are pure and independently testable. JSON presets use the same schema as saved full themes. No second handwritten TypeScript contract drifting from the runtime schema.

## 1. Semantic tokens

Use names describing purpose rather than today's color or effect:

| Group | Initial controls | Allowed values |
|---|---|---|
| Colors | background, surface, surfaceRaised, text, textMuted, accent, onAccent, border, focus | Opaque `#RRGGBB` colors |
| Typography | bodyFont, headingFont, headingScale | Preloaded font IDs; small/medium/large scale |
| Shape | radius, shadow | none/small/medium/large; none/soft/strong |
| Spacing | density, sectionSpacing | compact/comfortable/spacious |
| Layout | contentWidth | narrow/standard/wide |
| Motion | level | none/reduced/full, capped by system preference |

Keep success/error semantics and recovery controls outside arbitrary overrides initially. Derive hover, disabled and translucent surface values consistently. Validate contrast on effective foreground/background pairs, including accent/onAccent; use solid underlays where effects make contrast unpredictable. If colors fail, return a useful validation message rather than silently changing the requested palette.

Fonts resolve to a preloaded catalog. No remote font URL, arbitrary CSS string, `url()`, calc expression or unbounded numeric value is accepted. Expand supported values only with a renderer and tests.

During migration, map existing `ocean-*` tokens to the new variables so components can change incrementally. Convert Tailwind colors to variable-based values with explicit alpha support; do not generate dynamic Tailwind class strings at runtime. Gradients/glows use semantic variables too. Remove migration aliases only when all active consumers are converted.

## 2. Stable targets and capabilities

Register targets with a small ID, short description and allowed fields:

| Target | Purpose | Supported overrides |
|---|---|---|
| site | Global appearance | Global tokens, preset |
| hero | Introduction/profile | alignment, mediaPosition, surface, heading color |
| about | Bio | surface, heading color, density, visible |
| experience | Timeline | surface, density, visible |
| skills | Skill categories | grid variant, surface, visible |
| projects | Project collection | grid variant, card variant, surface, visible |
| github | Contribution activity | surface, visible |
| contact | Composer | surface, heading color, density |
| resume | Resume page | contentWidth, surface |
| navigation | Main menu | compact/standard presentation, visible |
| chat | Chat surface/cards | surface, density, radius |

The catalog is a starting contract; implementation must map every field to an actual component prop or CSS variable. Unsupported fields cannot enter the registry. Use optional `data-theme-id` only for diagnostics/tests; behavior never depends on AI-generated selectors.

Protection rules: hero and a contact path remain available; theme recovery and the standard chat launcher cannot be hidden. If navigation is hidden, a protected navigation/recovery control remains accessible. Reordering is limited to movable landing sections (`about`, `experience`, `skills`, `projects`, `github`); hero remains first and contact remains last. Full permutations prevent accidental duplicates/dropped sections. Standalone route URLs are unaffected.

Visibility/order controls are introduced only after the basic token engine works. New requests outside these capabilities return unsupported/clarification, not code.

## 3. Patch contract

Proposed request:

```json
{
  "prompt": "Make the site dark blue with rounded cards and compact project spacing",
  "schemaVersion": 1,
  "baseRevision": 7,
  "currentTheme": {
    "preset": "night-desk",
    "overrides": {}
  }
}
```

`currentTheme` is a validated compact summary of appearance, never HTML, email history or arbitrary page text. The server treats it as untrusted data. The actual user state stays client-side unless account syncing is added separately.

Model output:

```json
{
  "schemaVersion": 1,
  "status": "ok",
  "patch": {
    "preset": "ocean",
    "tokens": {
      "radius": "large"
    },
    "sections": {
      "projects": {
        "density": "compact"
      }
    }
  }
}
```

Clarification output:

```json
{
  "schemaVersion": 1,
  "status": "clarification",
  "question": "Should the blue accent apply to the whole site or just project cards?"
}
```

Unsupported output:

```json
{
  "schemaVersion": 1,
  "status": "unsupported",
  "message": "I can change colors, fonts, spacing and supported layouts. Editing contact details is outside theme controls."
}
```

Use a strict discriminated schema: unknown keys, duplicate JSON keys, unknown targets, invalid enums, excessive nesting and oversized bodies are rejected. Keep the schema simple; duplicate keys require a parser check before ordinary JSON parsing loses them. Cap patch size and the number of targets. Only `ok` responses may contain a patch. The server adds request ID/base revision to its response envelope; the model does not manage concurrency metadata.

Patch rules:

- Omitted fields preserve their existing effective values.
- Setting `preset` starts from that preset's full defaults and clears previous overrides before applying the patch. The preview explicitly shows the resulting changes.
- Without `preset`, merge supplied fields onto the current state; arrays such as section order replace atomically after full-permutation validation.
- A documented null value may clear an optional section override back to inheritance; it is never accepted for a required global token.
- Validate the entire effective theme before applying any part. Failure leaves the current state untouched.
- Derive the change summary from the validated diff, not unsupported model claims.

## 4. Deterministic application

`ThemeState` contains schema version, preset ID, global overrides, section overrides, section order and a monotonically increasing revision. A pure reducer produces candidate state; the compiler emits only known CSS variables and variant props.

Apply values through a theme wrapper/root style object and scoped component wrappers. Render section order from data with stable keys. Never use `eval`, Function constructors, `innerHTML`, arbitrary `setAttribute`, DOM reparenting or freeform style insertion for AI themes.

Portals inherit the global theme; scoped dialogs receive the logical owner's scope explicitly. Inactive/closed sections do not need to exist in the DOM for a theme to remain valid. A component registry resolves available controls across both the landing page and standalone routes.

Protect content and behavior: a theme cannot edit email recipients, URLs, facts, event handlers, security state or form validation. Form data must survive theme changes because component identity/keys do not change with a theme revision.

## 5. Preview, persistence and recovery

1. Generate and validate a candidate snapshot from the current revision.
2. Preview it without changing persisted committed state. Existing forms and modal state remain intact.
3. Apply commits exactly once, increments revision and adds one undo entry; Cancel discards the candidate.
4. Drop or require a new preview for late responses whose base revision differs from the current revision. Reset, undo or newer requests invalidate older pending requests.
5. Store a bounded versioned full state with validated values, not executable operations or human-readable history. Validate on both load and write.
6. Catch unavailable/quota-exceeded localStorage; keep the current session usable and explain that saving failed.
7. Undo restores a previous snapshot; Reset clears overrides and uses night-desk defaults. Both work without network, model, mascot or navigation.
8. Add bounded cross-tab synchronization using storage events and explicit revision/source metadata; a remote update cancels stale previews instead of silently merging conflicting edits.
9. Avoid a hydration mismatch by server-rendering known defaults. Load saved state after hydration with transitions temporarily suppressed. If eliminating the initial flash becomes necessary, use an application-owned validated bootstrap implementation; never embed model code.

Keep a last-known-valid state and independent recovery styling. Invalid/unknown-version legacy saves restore defaults with a short notice. Do not replay the old saved move/class/attribute operations. Updating a preset must have an explicit migration/version policy so a saved theme does not change unpredictably.

## 6. Make generation easy for smaller models

- Prefer a preset plus a few overrides over outputting a complete theme.
- Send only relevant registry capabilities and current values; include a global summary for dependencies. Do not include full source files or the entire page.
- Generate the catalog and prompt field names from the same registry/schema used by validation.
- Supply a few short examples: preset selection, one color, one section override, unsupported request and clarification.
- Use structured output when the configured provider supports the required schema; otherwise parse JSON and validate identically. Provider support is detected/configured, not assumed.
- Allow at most one repair call containing concise validation errors. Revalidate repaired output fully. On repeated failure, keep the previous theme and offer manual controls/presets.
- Configure model name and bounded output/deadline centrally; do not hardcode a model in multiple routes.
- Require no chain-of-thought or code explanation in model output. The application renders a concise validated change summary.

## 7. Help small coding agents edit the repository

Create `docs/AI_EDITING_GUIDE.md` with a short task-to-file map:

| Task | Edit |
|---|---|
| Change default look | `data/themes/night-desk.json` |
| Add a theme preset | One JSON preset plus catalog entry |
| Adjust shared spacing/radius mapping | `features/theme/compile.ts` and related fixtures |
| Add a theme control | Schema, registry, renderer mapping and behavior test |
| Change portfolio facts | `data/portfolio/*` |
| Change provider/model | Shared server provider configuration |
| Fix one component layout | Its component/variant styles; retain public prop contract |

Include a compact schema reference, two valid examples, validation command and component-map links. Generate machine-readable schema/catalog files from the source of truth. Prefer one responsibility per module, descriptive exports, consistent filenames and explicit public boundaries. Avoid duplicated hardcoded colors and “utils” files mixing unrelated features. Do not impose arbitrary line limits; split when responsibilities diverge.

## 8. Acceptance criteria

| Test | Expected result |
|---|---|
| Change accent, then spacing, then reload | Both committed changes preserved |
| Theme change while drafting mail | Text and sender fields preserved |
| Change theme with open dialog | Dialog and focus remain usable; colors follow intended scope |
| Unknown target / script / attribute / CSS URL | Rejected with no DOM/state change |
| Invalid contrast or out-of-range control | Candidate rejected with understandable error |
| Hide navbar | Protected navigation/recovery stays accessible |
| Reorder/hide supported sections | Correct React rendering; no lost/duplicated sections or stale links |
| Model offline or malformed twice | Existing theme intact; manual controls usable |
| Reset during pending generation | Late result cannot restore an obsolete theme |
| Storage disabled/corrupted/old version | Usable defaults or in-session theme; no crash |
| OS reduced motion with full-motion preset | System preference wins |
| Default theme after refactor | Current design preserved within agreed screenshot differences |
| Theme across all routes and portals | No active hardcoded palette islands, except deliberate brand/media colors |

Create an evaluation set of at least 30 requests covering supported edits, mixed requests, ambiguity, typos and unsafe inputs. Track valid output on first attempt, success after repair, semantic correctness, unsupported handling and latency. Proposed release gate: 100% rejection of unsafe fixtures, no state corruption in deterministic tests, and at least 90% correct supported edits after at most one repair on the chosen small model. The exact model and measured results are recorded during implementation; schema validity alone is not proof that the requested edit was correct.
