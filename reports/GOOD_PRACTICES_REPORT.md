# Good practices, UI improvements and safe cleanup

29 October 2026. Recommendations apply to the inspected local tree. No application code or dependencies were changed. See [bugs and verification limits](BUG_REPORT.md) and the [complete source inventory](COMPONENT_REVIEW.md).

## What is already worth preserving

- TypeScript strict mode and a passing no-emit typecheck provide a useful baseline. Strengthen boundary types rather than rewrite the application.
- Chat markdown passes through DOMPurify before HTML rendering. Preserve this boundary while simplifying markdown styling/renderers.
- API secrets are read from server environment variables. No secret values were printed or included in this audit.
- Email recipients are fixed to the configured owner. Keep this restriction.
- The hero uses Next Image, a priority image and an explicit responsive size hint. Tune that hint to its actual 256–384 px image width.
- The project flow uses a native dialog; retain its keyboard/modal advantages when replacing cloning with React rendering.
- Sparkles uses visibility and resize observers and cleans them up. Preserve this offscreen-work avoidance while adding reduced-motion support.
- SmoothScroll disposes its RAF and Lenis instance. ChalkWrite supports reduced motion. Mail animation clears its phase timers.
- External links commonly use `noopener noreferrer`; hero social links already have accessible names.
- Resume offers direct download, new-tab viewing and a mail-client fallback. These are valuable when embedded PDFs or SMTP fail.
- Chat has error UI, a named dialog, body scroll locking and a scrollable message list. Complete focus management around this existing structure.
- The shared `cn` helper and design tokens are useful foundations. Prefer small consolidation over a new UI framework.

## Dead code: what can be removed

The evidence script parses TypeScript imports, re-exports and literal dynamic imports, then traverses from all app pages/layouts/routes/metadata and scripts. It finds **16 unreachable source files**. This is static reachability evidence, not a guarantee about undocumented external consumers or future plans. API route files are entry points even when no frontend calls them.

### Group A: unused visual implementations

These have no path from current entry points and can be removed together after a final text-reference check:

| File | Reason / caveat |
|---|---|
| `components/artistic-background.tsx` | Old background; active site uses SceneBackground |
| `components/neural-background.tsx` | Old background |
| `components/three/OceanWorld.tsx` | Unused Three.js scene; large cleanup opportunity in dependencies, not a measured current browser-bundle saving |
| `components/ui/ai-chat-animation.tsx` | Superseded animation component |
| `components/ui/text-hover-effect.tsx` | No consumers |
| `components/ui/text-reveal.tsx` | No consumers; active reveal uses ChalkWrite |
| `components/ui/tilt-card.tsx` | No consumers |
| `lib/hooks/use-mouse-position.ts` | No consumers |

### Group B: dormant features — remove or deliberately restore

| File | Decision needed |
|---|---|
| `components/tools/VoiceInput.tsx` | Speech UI exists but is not connected; do not claim voice support until wired and tested |
| `components/tools/ai-chat-cards/EmailComposeCard.tsx` | Unused and has a response-contract bug; existing contact composer covers drafting |
| `components/tools/ai-chat-cards/SkillMatchCard.tsx` | Unused; skills endpoint exists separately and is buggy |
| `components/tools/ai-chat-cards/SmartSuggestions.tsx` | Unused; UnifiedAIInput already renders suggestions |
| `components/seo/structured-data.tsx` | Unmounted Person schema; consolidate into server-rendered JSON-LD before deleting if wanted |
| `components/seo/image-structured-data.tsx` | Unmounted image schema; PNG is described as JPEG; do not re-enable unchanged |
| `lib/actions/sendEmail.ts` | Unused legacy client helper with incompatible payload; it is not a server action |
| `lib/verifyEmail.ts` | Used only by the unreachable helper above |

Removing these does not remove currently rendered UI. However, removing `/api/analyze-skills` or `/api/verify-email` is a separate API compatibility decision: they remain public routes and may have consumers outside this repository. Retain, repair, or deprecate explicitly.

### Unused symbols inside active files

- `app/page.tsx`: `currentInput` local.
- `chat-components.tsx`: unused `ChatHeader` and `InputArea` exports, their obsolete imports/state and unused animation constant. Keep `MessageDisplay` and its content/status helpers.
- `chat-utils.ts`: unused parser return path, `isTrustedClick` export and unused hook scroll ref in the current caller; the clone/filter work in `initializeChat` is never used to create the static greeting. Remove that work without removing the greeting.
- `navbar-menu.tsx`: exported `MobileLink`, `MobileMenuItem` and `ProductItem` have no imported consumers; Navbar defines its own mobile variants. Consolidate before deleting shared styling.
- `Reveal.tsx`: unused `SectionHeading`; `y` prop is accepted but ignored. `ChalkWriteProps.eraseFirst` is also ignored.
- `data/prompt-data.ts`: `clickbaitPrompts` has no consumers.
- `lib/embeddings.ts`: exported initializer, its private chunk splitter and `vectorStoreExists` have no callers. The scripts define a separate active initializer. Keep `getEmbeddings` and `queryVectorStore`.
- Remove unused icons and imports identified in `evidence/audit-source-eslint.json`. Do not autofix callback dependencies indiscriminately; identity changes can restart effects.

### Dependencies

No direct source imports were found for the following candidates: `@heroicons/react`, `@langchain/langgraph`, `@tabler/icons-react`, `aws-sdk`, `axios`, `class-variance-authority`, `googleapis`, `imap`, `jsdom`, `mailparser`, `puppeteer`, `react-pdf`, `smtp-server`. The `portfolio: file:` self-dependency is also unnecessary for the visible application and should be investigated/removed.

After deleting the unused OceanWorld scene, reassess `three`, `@react-three/fiber`, `@react-three/drei` and `@react-three/postprocessing`; the current scene is their consumer. Remove unused related type packages with their parent libraries. Check `npm explain` and tooling/config references before uninstalling: indirect use and peer requirements can matter.

**Keep `react-dom`** despite no explicit source import: the framework needs it. **Keep `tailwindcss-animate`**: Tailwind config requires it. Keep `@langchain/openai` while the workflow extends ChatOpenAI. Do not remove it solely because requests go to OpenRouter.

Use the package manager for removal and lockfile regeneration, then typecheck/build. Do not hand-edit the lockfile or infer installed CVEs from package names. No current vulnerability database audit was performed. Source deletion primarily lowers maintenance/install surface; unreachable files may already be excluded from client bundles.

### Public assets and CSS

The default starter SVGs `file.svg`, `globe.svg`, `next.svg`, `window.svg` are removal candidates after confirming no direct/documentation URLs depend on them. Keep resume PDF, project images, manifest icons, metadata images, robots and sitemap assets. Unused structured-data references are not enough reason to delete a social-preview image.

Remove obsolete CSS only after tracking selectors used by generated themes, dynamically cloned projects and Clippy's external DOM. Keep `#layout-dialog` rules until the dialog refactor is complete. `hover:neon-border` compiles correctly. Drop missing/no-op class references or implement them intentionally; see B18.

## UI improvements by user journey

These are source-based proposals; visual measurements remain pending.

| Area | Improvement | Functionality to retain |
|---|---|---|
| Navigation | Semantic dropdown button, visible keyboard focus, active section via IntersectionObserver, mobile expanded state and close-on-Escape | All existing anchors and resume navigation |
| Hero | A real h1; native links for CV/Sponsor; match Image sizes to rendered dimensions; keep a direct contact action easy to find | Profile, social links, CV and sponsorship |
| About | Less mandatory full-screen empty space on large screens; consistent section heading hierarchy; stop rotating hobbies under reduced motion | Existing bio and hobbies |
| Experience | Resize-aware timeline; use shared records and stable IDs | Chronology, education and achievements |
| Skills | Render static data immediately instead of waiting for mount; standardize canonical technology names and valid selector IDs | Categories and hover treatment |
| Projects | React-selected detail dialog, real close button, named dialog, stopped video on close, predictable focus return | Card expansion, animation, video and outbound links |
| GitHub | Reserve graph space; add visible error/retry/fallback profile link; ensure horizontal scroll is discoverable | Lazy loading and external profile |
| Contact | Sender identity shared across modes; labeled fields; subject/body editable separately; preserve draft during generation failure; prevent duplicate sends | AI templates, manual sending, history and confirmation |
| Chat | Persistent accessible launcher, input within dialog, clear retry action, truthful loading status, exhaustive card rendering | Suggestions, history within session, theme mode and cards |
| Resume | Show actions immediately, load-aware PDF state with download fallback; factual updated-date value | Download, new-tab, request and mailto fallback |
| Notifications | Live-region status separate from navigation visibility; avoid hiding the menu for the lifetime of an error | Current success/error messages and optional animation |
| Footer | Accessible social names, larger targets, single source for URLs | All social destinations and copyright |
| Global style | Use one surface/accent/text scale instead of mixing amber, cyan, blue and purple systems; unify focus and disabled styles | Current night-desk identity |

Do not infer contrast compliance from dark colors alone. Measure rendered contrast, touch targets, overflow, text wrapping and zoom behavior in the browser. Avoid redesigning every component while fixing correctness.

## Structure that can improve without changing intended behavior

Proposed organization (incremental, not a required rewrite):

```text
app/                         thin route and metadata entry points
components/sections/         Hero, About, Experience, Skills, Projects, Contact
features/chat/               launcher, dialog, input, card renderer, chat hooks
features/theme/              schema, reducer, persistence, controls
features/contact/            composer, form, history, email API client
components/ui/               Button, Field, Dialog, Status, SectionHeading
data/portfolio/              profile, skills, projects, experience, education
lib/server/                 providers, validation, rate limits, mail transport
scripts/ingest/              explicit versioned ingestion commands
```

1. **Extract data first.** Keep existing rendered strings and order while moving them into typed records. Resolve conflicting facts separately. Generate RAG text from the same records, with a reviewed data revision.
2. **Unify API contracts.** Shared request/response schemas and discriminated card types eliminate the failures hidden by `unknown`/`any`. Validate runtime input and provider output; TypeScript alone cannot do that.
3. **Separate route wrappers from section components.** Preserve all current paths and IDs initially. Render static portions on the server and put interactivity in small client components. The root client module currently imports all sections, pulling more work across the client boundary.
4. **Split orchestration from presentation.** Contact should use a composer hook and smaller field/preview/history components. Chat state, authentication, provider calls, theme application and greeting initialization should not share one utility file.
5. **Consolidate server providers.** One OpenRouter client with configured model, deadline and validated output. The current workflow sets temperature on its superclass but its custom fetch body does not forward it. Use bounded LRU/TTL retrieval caching rather than an unbounded Map plus one timer per query. Include data revision and relevant retrieval options in cache keys.
6. **Keep React in control.** Project detail selection and theme operations should update state. Isolate the unavoidable Clippy imperative integration behind a small adapter using pinned dependencies and a standard button fallback.
7. **Use an overlay and notification owner.** Centralized focus/scroll-lock handling prevents dialogs from resetting each other's body overflow. Portal overlays outside content-visibility sections.
8. **Make scripts operationally separate.** Normal build must not require working AI credentials or change production data. Explicit ingestion should validate index dimension/readiness and publish an atomic revision.

## Recommended implementation order

| Phase | Scope | Evidence required before proceeding |
|---|---|---|
| 1 | Address generated-code execution, abuse limits and destructive build seeding | Contract tests; rejected unsafe plans; zero ingestion on build |
| 2 | Fix cards, skill/intent matching, sender Reply-To, email escaping and validation | Exact regression cases from bug report; fake provider/test mail assertions |
| 3 | Remove unused imports/symbols and selected unreachable modules | Reachability recheck, typecheck, lint; no route changes |
| 4 | Consolidate data and split components, one feature at a time | Same paths, anchors, visible content and successful interactions |
| 5 | Dialog accessibility, styling and performance refinements | Mobile/desktop screenshots, keyboard/reduced-motion checks, production build |
| 6 | Dependency pruning and CI | Fresh install, successful build, scoped lint, regression suite |

Keep each phase as a separate reviewable change. Do not combine dependency upgrades, a full visual redesign and provider rewrites in one patch. “Without affecting functionality” means preserving intended user outcomes; fixing bugs intentionally changes broken behavior.

## Quality gates

There is no configured test runner and no test workflow in `.github` (only FUNDING.yml). Add focused tests for skill normalization, intent routing, structured response rendering, theme validation/persistence and email payloads; these test meaningful behavior. Use mocked providers to avoid costs and side effects. Add a small browser smoke suite for navigation, dialogs and contact drafting.

Explicit lint scope should include scripts. Current Next lint passes while direct source lint finds script errors. Remove blanket lint suppressions gradually: the unsuppressed diagnostic shows 15 errors/44 warnings, compared with 2/32 under existing directives. Fix relevant errors rather than simply silencing the gate. Set workspace tracing root intentionally after confirming deployment layout.

No source/dependency removal has been performed in this audit. The existing Clippy working-tree edit was preserved.
