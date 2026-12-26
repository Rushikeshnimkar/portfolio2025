# Bug fixes, maintainability and AI theme implementation plan

Status: proposed implementation; no application changes made by this plan.

Based on [BUG_REPORT.md](BUG_REPORT.md), [GOOD_PRACTICES_REPORT.md](GOOD_PRACTICES_REPORT.md) and [COMPONENT_REVIEW.md](COMPONENT_REVIEW.md). The detailed theme contract is in [AI_THEME_ARCHITECTURE.md](AI_THEME_ARCHITECTURE.md).

## Intended outcome

Preserve the portfolio's pages, content, chat, contact forms, resume, project dialogs and current visual identity while resolving all 25 audit findings. Make the visual design editable from one documented theme configuration. A small AI model should only translate a request into a compact JSON patch; application code handles validation, rendering, persistence and recovery.

“Any small model” cannot be guaranteed: models differ in instruction following. The contract will be provider-independent, tolerate a limited repair attempt, and retain manual controls/presets when a model cannot produce valid output. Theme changes will not require repository access, JavaScript generation, a vector database or knowledge of the DOM.

## Working rules

- Preserve the existing Clippy working-tree edit; record a diff before implementation.
- Keep current public URLs and anchor IDs unless a specific defect requires a carefully mapped change. Keep standalone section routes for compatibility.
- Keep SMTP restricted to the configured owner and preserve markdown sanitization.
- Preserve default appearance while extracting data and components. Introduce new appearance choices through themes afterward.
- Use small reviewable changes. Separate cleanup, functional fixes and dependency upgrades.
- Do not delete public API routes merely because they lack an internal caller.
- Test with fake providers and a test mail transport. Production ingestion and mail delivery are separate operational steps.
- Reproduce source-based UI risks in a working browser before recording them as fixed. The previous environment's `spawn EPERM` is a verification blocker, not an application fix.

## Phase 0 — Baseline and verification setup

1. Capture source diff, route/anchor inventory, component reachability and current lint/typecheck results. Record installed package versions.
2. Capture baseline desktop/mobile screenshots and interaction behavior once a local server can start. Include default theme, chat, project details, contact and resume.
3. Add a small test setup: pure/domain tests, component tests where state/rendering matters, and browser smoke tests. Select tooling compatible with the installed project during implementation.
4. Add mocked provider fixtures and a test mail transport so tests never send real email or seed remote data.
5. Explicitly scope lint to application/config/scripts and ignore generated output. Record suppressions to remove incrementally.

**Exit:** reproducible commands, known baseline and offline fixtures. Typecheck must remain green. Browser verification may be pending while work on pure logic proceeds, but cannot be waived for final acceptance.

## Phase 1 — Remove unsafe execution and build side effects

**Findings:** B01, B02; foundation for B11/B12.

1. Change `dev` and `build` to start/build Next directly. Rename ingestion commands explicitly; never run them from normal build/start hooks.
2. Build the minimal theme engine described in the architecture document: schema, current-look defaults, reducer, validation, CSS-variable compiler, provider and recovery controls.
3. Replace `/api/theme` code output and client `AsyncFunction` execution together with validated JSON patches. Delete regex code repair and arbitrary DOM mutation paths. Do not leave a legacy executable fallback.
4. Initially support presets, semantic colors, font selection, spacing, radii and predefined layouts; add section visibility/order in Phase 5. Unsupported requests return a clear unsupported result.
5. Retire theme-vector ingestion once the registry-based theme flow replaces it. Do not delete the remote theme index as part of a source refactor.
6. Refactor profile ingestion to deterministic IDs in a revisioned namespace. Build and verify the revision before updating the active revision pointer/configuration. Retain the prior revision for rollback and explicitly expire abandoned revisions later.
7. Validate index dimensions/readiness rather than sleeping a fixed duration. Serialize publication or use revision comparison so concurrent ingestions cannot overwrite newer data.

**Exit:** no dynamic execution of model strings; invalid patches do nothing; reset works; ordinary build/start makes no vector writes; failed ingestion leaves the active revision intact.

## Phase 2 — Shared API contracts and service protection

**Findings:** B03, B09, B10, B21, B22, B23.

1. Introduce shared runtime request/response schemas and typed domain errors. Validate request sizes and JSON before provider/SMTP calls. Limit prompt lengths, history count and aggregate history size; only permit user/assistant history roles.
2. Create one API wrapper for origin policy, OPTIONS, success/error CORS headers, `Vary: Origin`, correlation IDs and safe errors. Correct the hostname typo and document development origins.
3. Add a rate-limit interface backed by shared storage in production; an in-memory adapter is only for tests/local development. Configure separate limits for token issuance, chat/theme generation, verification and sending. Use trusted deployment client-address metadata; do not trust arbitrary forwarded headers.
4. Add request/session budgets and outbound concurrency bounds. Define how storage failure behaves: send/provider-cost endpoints reject with a retryable service-unavailable response rather than silently disabling limits.
5. Add mail idempotency with server-side atomic reservation and a payload hash. Same key/same payload returns prior status; same key/different payload conflicts. Distinguish reserved, submitted, failed and delivery-unknown states. Do not blindly retry after an ambiguous SMTP outcome; exactly-once SMTP delivery cannot be guaranteed by a local flag.
6. Escape all visitor text for HTML mail or use a text-only body; use structured sender addresses. Validate before transport verification. Preserve fixed recipient.
7. Consolidate OpenRouter calls in a typed adapter. Pass configured model/options explicitly, use deadlines/cancellation and validate results. Clear timers in `finally`. Limit retries to safe, retryable operations and keep them within one request deadline.
8. Consolidate email validation. Encode query values; distinguish invalid format, undeliverable and provider unavailable. Syntax validation always applies; provider failure must not falsely label an address invalid. Optional deliverability checks are advisory unless explicitly configured otherwise.
9. Replace obsolete route configuration with supported segment exports after checking installed Next/deployment behavior. Validate production build without live provider calls.

**Exit:** invalid requests make zero provider calls; quotas enforced before work; CORS matrix passes; no raw provider details exposed; malicious HTML is inert in test mail; replayed sends are handled consistently.

## Phase 3 — One portfolio dataset and reliable chat

**Findings:** B04, B05, B06, B07, B20; part of B24.

1. Create typed profile, experience, education, awards, projects, social and skills records with stable IDs. Extract existing values before resolving discrepancies.
2. Record factual conflicts explicitly: Mumbai/Nagpur, X profile, resume updated date and educational naming. Prefer no display of an unverified update date over inventing one. Owner confirmation of facts can happen independently of structural work.
3. Derive page content, chat cards and ingestion text from the shared dataset. Keep display order and text stable where no conflict exists.
4. Define a shared discriminated union for every supported card type. Add education/awards renderers and populated experience cards. Use an exhaustive renderer and readable unknown-response fallback.
5. Make contact fields optional and render only present values, including location and telephone links. Eliminate `mailto:undefined`.
6. Replace skills matching with canonical IDs, longest-name aliases and case-insensitive deduplication. Avoid matching `js` within `Next.js`. Report recognized technology overlap and unrecognized text; do not claim every requirement in arbitrary prose was extracted.
7. Prioritize exact project names and specific phrases in intent routing; remove broad unbounded substring patterns. Ambiguous requests get a reasonable generic answer or clarification.
8. Return actual search attempt/outcome from the service and remove the post-response 1.5-second delay. Never say a search succeeded if it failed.
9. Bound retrieval cache size and TTL; include dataset revision and retrieval parameters in cache keys. Preserve fallback behavior when retrieval fails.

**Exit:** all card types render, visible profile and chat facts agree, exact audit skill/intent cases pass, and failure responses remain useful.

## Phase 4 — Contact, resume and stateful UI correctness

**Findings:** B08, B13, B14, B15, B16, B24, B25.

1. Split contact into a composer hook, identity fields, template picker, draft editor and send status. Both modes require explicit sender email; retain drafts when generation fails. Parse/return draft subject/body through one contract.
2. Use the same mail service contract in manual contact, AI contact and resume requests. Disable duplicate submissions client-side in addition to server idempotency.
3. Keep legacy dormant email code out of active flows; remove it after reference verification instead of repairing a second composer.
4. Create a shared dialog/overlay abstraction with portal rendering, accessible name, focus containment/restoration, Escape, scroll locking and nested-dialog behavior. Put chat input inside its dialog. Portal history outside contact containment.
5. Replace project DOM cloning with selected-project state. Stop/unmount video on all close paths and navigation. Retain native-dialog behavior and current animation where compatible.
6. Add an ordinary React chat launcher independent of Clippy. Isolate and pin the mascot integration; handle failure and reduced motion. Preserve the user's existing mascot behavior where compatible.
7. Keep resume actions visible immediately. Add PDF load/failure feedback and direct-open/download fallback; do not promise that iframe `load` proves the PDF viewer succeeded.
8. Stabilize history callbacks; add bounded storage and clear-history controls. Use ResizeObserver for timeline measurements. Clean up focus/rotation timers.
9. Fix TextGenerationEffect's active implementation for `once`, text changes, completion and reduced motion. Remove artificial waits.

**Exit:** forms, dialogs, media and history work on mobile/desktop and keyboard; blocked mascot/PDF/provider cases retain a useful action.

## Phase 5 — Complete theme integration, accessibility and routes

**Findings:** B11, B12, B13, B17, B18, B19; completes theme design.

1. Extract sections from route files; keep route wrappers and metadata on the server. Keep client state local to interactive features. Preserve existing URLs and anchor compatibility.
2. Migrate all active components to semantic theme tokens and predefined variants. Cover portals, chat cards, resume, navigation, forms and Clippy chrome—not only the landing background.
3. Add registry-controlled section visibility/order and component layout variants. React renders order and visibility; the model never moves DOM nodes. Navbar links track visible sections. Recovery controls cannot be hidden.
4. Complete preview/apply/cancel, undo, reset, versioned persistence and stale-request protection. Migrate only recognized safe legacy style values, or discard incompatible saved themes with a reset notice; never replay legacy code/attribute/move operations.
5. Add semantic navigation disclosures, labels, live statuses, focus states, accessible social links and a skip link. Use one main/h1 on the landing page and context-appropriate section headings.
6. Implement missing markdown/background styles and valid opacity syntax. Consolidate token aliases, then remove old hardcoded visual values that bypass the theme. Preserve intentional brand/media colors.
7. Apply one reduced-motion policy across CSS, Framer, canvas, smooth scroll, mascot and confirmation effects. System reduced motion always overrides a theme's animation preference.
8. Replace `next/head` usage, set metadata base and route canonicals; generate sitemap/JSON-LD from shared data and route registry. Keep a consistent canonical hostname.

**Exit:** every active UI surface follows theme settings; default screenshots remain comparable; accessibility and route checks pass; local section overrides do not leak into unrelated components.

## Phase 6 — Cleanup and maintainability

**Findings:** B25 and all cleanup recommendations.

1. Re-run import/export/asset analysis after refactoring. Delete the eight unused visual/hook files in Group A of the good-practices report after confirming references.
2. Default decision for dormant UI: remove VoiceInput, alternate email composer, skill-match card and alternate suggestions rather than silently adding new product features. Preserve repaired public skill/verification endpoints. Consolidate useful SEO into active server rendering before deleting old schema components.
3. Delete obsolete input/header exports, duplicate mobile menu helpers, unused data exports and redundant embedding initializer. Preserve active counterparts.
4. Remove ignored props or implement them only if a current caller requires them. Eliminate dead imports and broad lint suppressions; stabilize effects before changing dependency arrays.
5. Remove unused dependencies through the package manager after config/tool/peer checks. Keep framework-required dependencies. Do not combine unrelated package major upgrades with pruning.
6. Rewrite README setup/architecture instructions, including explicit ingestion, supported theme capabilities, environment requirements and accurate protection claims.
7. Add an AI editing guide and theme-specific instructions described in the architecture document. Each module gets a short purpose and named public exports; avoid giant utility files.

**Exit:** no broken imports; clean scoped lint/typecheck; fresh install and production build succeed; retained features pass smoke tests; dependency reductions are recorded without speculative bundle claims.

## Phase 7 — Acceptance and rollout

1. CI: clean install, typecheck, scoped lint, domain/component tests, production build without secrets/network provider calls, and browser smoke tests with mocked providers.
2. Browser matrix: 360/390 px mobile and desktop; 200% zoom; keyboard-only; reduced motion; all pages and anchors. Test long text, empty data, offline/CDN failure and provider timeouts.
3. Theme acceptance: same prompts tested against a selected small model and a baseline model using fixed fixtures. Record schema-validity, supported-intent accuracy, repair rate and latency; do not rely on subjective appearance alone.
4. Confirm factual conflicts and test live services separately with a controlled mailbox and staging data revision.
5. Deploy code and ingestion changes separately. Keep prior code/theme defaults/data revision available for rollback. A rollback must never reactivate generated-JavaScript execution; retain safe presets/manual controls if the model integration is disabled.
6. Mark each bug fixed only when its acceptance evidence is attached. Keep unresolved browser/service checks explicitly pending.

## Full finding-to-work mapping

| Finding | Primary phase | Required regression evidence |
|---|---|---|
| B01 | 1 | Executable output rejected; no evaluation path |
| B02 | 1 | Build has no writes; failed ingestion preserves active data |
| B03 | 2 | Shared quotas, oversized requests, replay/abuse cases |
| B04 | 3 | Education, awards and experience answers render useful content |
| B05 | 3 | Every partial-contact payload renders correctly |
| B06 | 3 | Case, punctuation, aliases, deduplication and unknown skills |
| B07 | 3 | Work-experience question and intent ambiguity fixtures |
| B08 | 4 | Both modes set intended Reply-To |
| B09 | 2 | Visitor markup escaped in captured mail |
| B10 | 2 | Invalid schemas/roles/lengths rejected before providers |
| B11 | 5 | Multiple patches survive reload; undo/reset/recovery |
| B12 | 1, 5 | React-owned ordering; once-only patch application |
| B13 | 4, 5 | Keyboard, focus, naming, screen-reader status checks |
| B14 | 4 | Chat opens when mascot fails |
| B15 | 4 | Video stops on every close/unmount path |
| B16 | 4 | History overlay follows viewport, not section containment |
| B17 | 5 | Unique landmarks/IDs, route metadata and sitemap |
| B18 | 5 | Generated rules plus visual checks on active surfaces |
| B19 | 5 | All nonessential movement stops under reduced motion |
| B20 | 3 | Shared facts; reviewed conflicts and resume metadata |
| B21 | 2 | Success/error/preflight origin matrix |
| B22 | 2 | Deadline, outage, timer cleanup and safe retry cases |
| B23 | 2 | Supported route configuration and production build |
| B24 | 3, 4 | No fake delays; stable storage/resize/load behavior |
| B25 | 4, 6 | Dead paths removed; active animation behavior tested |

## Definition of completion

All findings are fixed or, for source-based risks, disproven by attached evidence. Every retained route and service has a tested contract. Default theme preserves the intended visual identity; custom themes persist and recover safely. No model-produced code executes. All active UI has documented theme controls. Cleanup leaves no known unused alternatives without a stated purpose. CI passes, browser checks are complete, and live-service checks are clearly recorded separately.
