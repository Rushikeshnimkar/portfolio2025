# Website bug report

Reviewed 29 October 2026. Scope: the local `portfolio2025` working tree, including the existing uncommitted change in `ClippyAssistant.tsx`. Application files were not edited. This is a source audit with local compiler, lint, CSS-generation, and isolated logic checks; it is **not a completed browser or production-service audit**.

Read alongside [good practices and cleanup](GOOD_PRACTICES_REPORT.md) and [component coverage](COMPONENT_REVIEW.md).

## Results and limits

| Check | Result |
|---|---|
| TypeScript, `tsc --noEmit --incremental false` | Pass |
| Installed Next.js lint command | Pass with warnings; command reports deprecation, not failure |
| ESLint across app/components/lib/scripts/data | **2 errors, 32 warnings**, 81 files |
| Same scope with inline suppressions disabled | **15 errors, 44 warnings**; diagnostic only |
| Tailwind generation from current configuration | Pass, with an ambiguous easing-class warning; missing styles confirmed below |
| Isolated skills/intent/card logic | Reproduced failures; see `evidence/audit-reproductions.json` |
| Local Next.js development server | Blocked by `spawn EPERM`; also warns workspace root is inferred as `D:\projects` |
| Browser rendering, keyboard operation, mobile layout, Lighthouse | Not verified because the local server could not start |
| SMTP, OpenRouter, Tavily, Pinecone, Gemini, Abstract | Reviewed integrations, no live requests or email sending |
| Production build | Not run: normal build first mutates remote vector stores |

P1 = fix first: security, service integrity, or core functionality. P2 = functional/accessibility defect. P3 = lower-impact correctness or maintainability. “Confirmed” means code or isolated execution establishes the defect; it does not imply a production exploit was demonstrated.

## Priority findings

### B01 — P1: Generated theme JavaScript executes with full page privileges

**Confirmed:** `components/tools/ai-chat/chat-utils.ts:254–269`; `app/api/theme/route.ts:291–425`.

The theme endpoint returns model-generated JavaScript. The client extracts it and executes an `AsyncFunction`. The function has ordinary access to the DOM, storage, network, and same-origin APIs. The comment “Safely execute” does not provide isolation. Regex repair on the server only adjusts output shape. A malicious or simply incorrect generated function can read locally saved email history, submit requests, or remove essential controls. This is an unsafe execution boundary, not evidence of an already-exploited stored attack.

**Fix:** return a validated JSON change plan. Allowlist theme targets, style properties, values and operations. Reject event attributes, URLs with executable schemes, arbitrary HTML and code. Preview/apply through React-managed state. Keep a reset button outside customizable content.

**Verify:** malicious attributes/scripts/unknown selectors fail validation; ordinary color, font, visibility and layout requests still work; reset always restores the original UI.

### B02 — P1: Normal dev/build commands mutate the live knowledge index

**Confirmed:** `package.json:9–10`; `scripts/init-vector-store.ts:184–213`; `scripts/embed-theme-structure.ts:267`.

Both commands seed remote stores. Character seeding deletes the entire `character-info` namespace before embedding the replacement. An embedding failure leaves it empty; concurrent builds can interfere. Theme seeding supplies no stable document IDs or replacement operation, so repeated runs can append duplicate vectors.

**Fix:** separate `dev`/`build` from explicit ingestion. Use deterministic IDs and versioned namespaces; switch to a new successful dataset only after validating it. Keep the existing namespace until the replacement passes queries.

**Verify:** starting/building makes zero ingestion calls; repeated ingestion is idempotent; failed ingestion preserves the previous searchable dataset.

### B03 — P1: Public paid/service endpoints lack abuse limits

**Confirmed within this repository:** all seven API routes; `lib/cors.ts`; `app/api/auth/route.ts`.

Origin checks and a freely minted anonymous JWT are the only visible gates. There is no rate limiter, request-size limit, per-session budget or SMTP deduplication. `/api/verify-email` does not even use the origin helper. Non-browser clients can supply an allowed Origin. The send endpoint can be used to spam the configured owner's inbox; it is not an arbitrary-recipient mail relay. Deployment-level protection, if any, was not inspected.

**Fix:** enforce shared rate/budget limits at the server boundary, bounded schemas, and send idempotency. Keep anonymous chat if intended; do not mistake its token for proof of a person's identity.

**Verify:** excess requests return 429 before providers run; repeated send IDs deliver once; malformed/oversized bodies return 400/413.

### B04 — P1: Chat promises cards it cannot display

**Confirmed and partly reproduced:** `lib/chat/response-generator.ts:203–244`; `components/tools/ai-chat-modal.tsx:68–84`; `lib/chat/workflow.ts` UI instructions.

Education and awards are emitted as structured types, but the renderer has no cases for them and returns null. Experience is emitted as an empty array despite the visible experience page containing current employment. The LLM is told to omit details because the card contains them, so these answers may contain neither a useful card nor the requested facts.

**Reproduce:** ask about education, awards, or experience. The isolated reproduction confirms the unsupported types and empty experience payload.

**Fix:** exhaustive discriminated-union card rendering; populate experience from the same data as the timeline. Only tell the LLM that a card is present if that card is supported and has content. Add a readable fallback for unknown types.

### B05 — P2: Specific contact cards render invalid email links and omit location

**Confirmed and reproduced:** `lib/chat/response-generator.ts:72–88,293`; `components/tools/ai-chat-cards/ContactCard.tsx:5–11,65–79`.

Phone/location/Discord responses omit `email`, but ContactCard always renders `mailto:${contact.email}`. Location has no renderer at all. A location question therefore produces an empty email row and no location. `any` in the modal hides this contract mismatch.

**Fix:** optional fields rendered conditionally; add location and `tel:` rendering. Verify all four contact intents independently.

### B06 — P2: Skill matching changes with capitalization and splits technology names

**Reproduced:** `app/api/analyze-skills/route.ts:84–139,184`.

| Input | Current result |
|---|---|
| `React Docker AWS` | All three match |
| `react docker aws` | None match |
| `React react` | Two requirements, only one match |
| `Next.js RESTful CI/CD` | Extracts `Next`, `JavaScript`, `RESTful`, `CI/CD`; only two match |
| `Angular Rust Swift` | No skills identified |

The alias fallback preserves input case, the DB lookup is case-sensitive, short regex alternatives win before full names, and `js` matches inside `Next.js`. Unknown technologies can disappear from the denominator, so the percentage is not a reliable assessment of a complete job description. This endpoint currently has no active UI caller, but remains publicly routable.

**Fix:** canonical IDs, complete aliases, longest-name matching, canonical deduplication, and explicit “unrecognized requirements.” Describe the result as recognized technology overlap. Add these exact cases as regression tests.

### B07 — P2: Intent ordering sends experience questions to projects

**Reproduced:** `lib/chat/intent-detector.ts`, final category checks. `Tell me about your work experience` returns `projects`, because the project regex matches `work` first. Broad unbounded tokens such as `be` and `code` also permit unrelated substring matches.

**Fix:** prioritize specific multiword intents and word boundaries, then score or clarify ambiguous matches. Preserve current known project-name intents. Test common natural-language questions rather than only keywords.

### B08 — P2: AI contact mode validates an address but does not use it for replies

**Confirmed:** `app/contact/page.tsx:165–189`; `app/api/send-email/route.ts:77`.

AI mode requires any email address in generated body text, but discards the extracted value and sends no `senderEmail`. The SMTP message therefore has no useful Reply-To. The first body address could also be the portfolio owner's address, so extraction is not a reliable sender identity.

**Fix:** explicit sender name/email fields shared by both modes, independent of generated text. Keep AI drafting as assistance for subject/body. Verify Reply-To in a test transport for both modes.

### B09 — P2: Email HTML inserts unescaped visitor content

**Confirmed:** `app/api/send-email/route.ts:80–90`.

Name, email, subject, prompt and content are interpolated into HTML. A visitor can insert deceptive markup or tracking elements. This is email HTML injection; execution of JavaScript in a mail client is not assumed.

**Fix:** escape text before HTML formatting, or send text-only. Use Nodemailer's structured address object for display names. Test that `<a>`, `<img>` and HTML metacharacters appear as text.

### B10 — P2: Missing request validation turns client mistakes into server failures

**Confirmed:** chat, theme, generate-email, send-email and verify-email handlers.

Examples: absent `prompt` reaches `.replace` in theme; absent `content` reaches `.replace` in send-email; absent chat history reaches `.length`/`.map`; malformed provider responses are indexed without a schema. Some failures occur after provider/SMTP work. Chat history also accepts arbitrary `type` strings at runtime, allowing a caller to inject `system` roles into the model message list.

**Fix:** validate and bound JSON before any external call; history roles must be user/assistant; return safe client-facing errors with server-side correlation IDs. Restrict provider error detail to logs. Verify zero provider calls for invalid requests.

### B11 — P2: Theme persistence loses prior changes and reset is disconnected

**Confirmed:** `chat-utils.ts:155–186,335`; `UnifiedAIInput.tsx:32`.

Each successful request replaces the saved change array although changes accumulate in the DOM. After changing a heading color and then a background, reload restores only the second batch. The visible unified input receives `themeHandlers` but never uses it; no active reset control calls `resetThemeChanges`. History is typed as descriptions (`string[]`) but restoration loads change objects into it.

**Fix:** one typed theme state with deterministic composition, versioned persistence and visible undo/reset. Keep descriptions derived from state. Test two successive changes, reload, reset and invalid saved data.

### B12 — P2: Theme execution and React can fight over DOM ownership

**Confirmed mechanism, specific breakage requires browser reproduction:** generated code runs its own `applyThemeChanges()` and returned operations are applied again. Move/reorder operations directly remove or move React-owned nodes. `reorder` selects any descendant but calls `parent.removeChild`, which only accepts direct children.

**Fix:** apply each validated change once; express layout through component state. If direct-child reorder remains supported, restrict it to a known direct-child set. Verify theme changes followed by chat updates, modal close and route navigation.

### B13 — P2: Keyboard access is incomplete in navigation and dialogs

**Confirmed markup gaps:** `components/ui/navbar-menu.tsx:56`; `components/tools/ai-chat-modal.tsx`; `components/resume/request-resume-modal.tsx:164`; `components/common/footer.tsx`.

The desktop About dropdown trigger is a hover-only div. The chat declares `aria-modal` but has no focus trap, focus restoration or global Escape handling; its input is rendered outside the dialog. The resume dialog lacks dialog semantics and focus management. Footer icon-only links lack accessible names. Several contact textareas and icon controls lack explicit labels. Clippy's integration wires mouse/touch events but supplies no keyboard fallback of its own.

**Fix:** semantic disclosure buttons, an accessible shared dialog shell, labels/live regions and a persistent keyboard-accessible chat launcher. Test Tab/Shift+Tab, Enter/Space, Escape and focus return without a mouse.

### B14 — P2: A blocked Clippy CDN removes the only chat launcher

**Confirmed failure path:** `components/ui/ClippyAssistant.tsx:20,394–398,487`; `app/page.tsx`.

The launcher is created by a remote, unversioned Clippy import using `new Function`. Failure only logs an error, while the component returns the mail animation rather than a fallback button. Offline/CDN blocking or a restrictive CSP can make the AI feature inaccessible. Private `_balloon`, `_animator` and drag APIs increase upgrade fragility.

**Fix:** retain a normal React button regardless of mascot state; pin/bundle mascot dependencies and isolate the adapter. Verify chat opens when CDN requests fail. Do not blindly add lint dependencies to this initialization effect: first stabilize callbacks or refs.

### B15 — P2: Closing a project dialog leaves its YouTube iframe mounted

**Confirmed lifecycle gap; audio continuation needs browser confirmation:** `app/projects/page.tsx:140–162,177–197`.

Close calls `dialog.close()` but never removes/stops the autoplay iframe. Hiding a dialog is not disposal of the embedded player. The clone remains until the next project is opened.

**Fix:** clear or stop the player after close animation and on unmount. Render selected project data through React instead of cloning a button into the dialog; use a real close button. Verify playback stops on close, Escape, backdrop and navigation; restore previous body overflow/focus.

### B16 — P2: Email history panel may be constrained to the contact section

**Source-based browser risk:** `app/globals.css`, `#contact { content-visibility: auto }`; `components/contact/ChatHistory.tsx` fixed positioning.

Content visibility adds containment while the history panel is a fixed descendant of that section. Its containing/clipping behavior therefore needs desktop and mobile verification; a high z-index does not escape containment.

**Fix:** portal overlay UI to a body-level overlay root, or remove containment around the overlay owner. Verify that history remains viewport-fixed and can scroll after the page moves.

### B17 — P2: SEO configuration is inconsistent with the route structure

**Confirmed source configuration:** root layout hardcodes every route's canonical to the homepage, metadata lacks `metadataBase`, and home/projects/github use `next/head`. The latter is replaced by Metadata API support in the App Router. [Next.js migration guide](https://nextjs.org/docs/app/guides/migrating/app-router-migration), [Next.js 15 metadata reference](https://nextjs.org/docs/15/app/api-reference/functions/generate-metadata).

The root page nests multiple main landmarks and duplicates `id="home"` between the wrapper and hero. Its hero name is a div while section titles are h1s. Standalone section routes exist but the sitemap lists only `/` and `/resume`.

**Fix:** decide whether standalone routes are intentional before changing URLs. Extract section components; one main/h1 for the landing page; per-route server metadata and canonical URLs; one canonical hostname across metadata/CORS/structured data. Check rendered head tags, anchor targets and sitemap after refactoring.

### B18 — P2: Styling references rules that are not generated

**Confirmed by Tailwind compilation:** `prose`, `prose-invert` and `prose-sm` have no typography plugin; `bg-grid-pattern` has no rule; `border-white/8` and contact gradient `/8` modifiers generate no matching rules. Dormant cards reference undefined `--cyan`/`--purple` and `glass-card`.

**Impact:** markdown lists/headings lose intended typography, decorative backgrounds disappear, and intended subtle borders/gradients do not apply. `hover:neon-border` **does** compile; do not remove it as invalid.

**Fix:** define the needed styles explicitly, use `/[0.08]` or supported opacity steps, and adopt one token vocabulary. Do not add a typography dependency unless its styling is wanted.

### B19 — P2: Reduced-motion behavior is only partially implemented

**Confirmed:** ChalkWrite and SmoothScroll opt out; MailSendAnimation skips later phases but still animates its entrance/envelope. Sparkles, FlipWords, magnetic hover, numerous Framer loops and CSS ping/pulse/bounce continue. CSS still sets smooth scrolling when Lenis opts out.

**Fix:** shared reduced-motion policy plus static fallbacks; stop decorative canvas loops and automatic cycling. Keep content immediately visible. Verify with OS reduced motion and keyboard use.

### B20 — P2: Content sources disagree

**Confirmed:** character source says Mumbai; contact templates say Nagpur. The visible timeline includes the 2026 job and PG-DAC; chat experience is empty and its education list omits PG-DAC. Footer and hero use different X/Twitter account URLs. The resume badge hardcodes October 2024; the PDF's factual currency was not checked.

**Fix:** central typed profile/project/experience/skill data; derive cards, timeline, ingestion text and metadata. Confirm the intended facts before replacing conflicting values.

### B21 — P2: CORS behavior differs by endpoint and environment

**Confirmed:** `lib/cors.ts:6–15,28–43,89–90`; chat/analyze-skills routes.

Default origins contain `www.www.rushikeshnimkar.com` instead of the apex hostname. Helper-wrapped routes skip checks in development while direct-check routes do not. Chat and skill analysis do not implement a suitable custom preflight response or return allow-origin headers on success. Same-origin browser calls are unaffected, but a separately allowed frontend origin cannot reliably use them.

**Fix:** one wrapper with consistent success/error/preflight headers, intentional development settings and `Vary: Origin` for origin-varying responses. Test same-origin, permitted cross-origin, rejected origin and missing-origin policies. CORS is separate from B03 abuse protection.

### B22 — P2: Provider failures and timeouts are handled unevenly

**Confirmed:** `lib/chat/workflow.ts`; theme and email routes; `lib/verifyEmail.ts`.

Chat/theme fetches have no explicit deadline; email generation clears its abort timer only after fetch succeeds. Verification interpolates unencoded email into a URL and reports provider/network outages as “Invalid email address.” Send-email may skip provider verification on failure while verify-email rejects it, creating different behavior for the same address.

**Fix:** shared bounded provider calls, `finally` cleanup, encoded query parameters, explicit unavailable-versus-invalid states, and one documented validation policy. A delivery-validation API is not proof that a visitor owns an address.

### B23 — P3: Email generation uses obsolete route configuration shape

**Confirmed:** `app/api/generate-email/route.ts:5–8` uses `export const config = { runtime: 'edge', regions: [...] }` with a comment claiming a longer timeout. App Router uses segment exports such as `runtime`, `preferredRegion`, and `maxDuration`; the current object does not express that timeout. [Next.js 15 route configuration](https://nextjs.org/docs/15/app/api-reference/file-conventions/route-segment-config).

**Fix:** explicit supported exports matching the deployment target; validate with an actual production build and provider timeout simulation.

### B24 — P3: Several delays and state updates add avoidable work

**Confirmed:** `chat-utils.ts:432–437` waits 1.5 seconds to show “Searching” after the completed response, even when the search attempt failed. `app/resume/page.tsx:14` waits 800 ms, then PDFViewer waits another two seconds without tracking actual load. `ChatHistory` effects depend on an inline parent callback, so they repeat storage reads when contact state rerenders. Timeline measures height only on mount, leaving its progress line stale after wrapping/resizing.

**Fix:** truthful server search status, real loading events and PDF fallback, stable callback or derived message count, ResizeObserver for timeline. Verify delayed/error provider and PDF cases plus responsive resizing.

### B25 — P3: Dormant components contain integration bugs

**Confirmed; not currently reachable from the UI:** EmailComposeCard reads `data.content` and `data.subject`, but generate-email returns `generatedContent`; it would show an empty draft if re-enabled. `lib/actions/sendEmail.ts` sends `{name,email,subject,message}` to an endpoint expecting `{senderName,senderEmail,subject,content,prompt}`. TextGenerationEffect's `once=true` guard stops the update effect after setting `hasStarted`, cancelling its timer; current contact usage does not pass `once`.

**Fix:** remove dormant paths if unwanted, or update contracts and test before wiring them back in. Do not describe these as current visible feature failures.

## Required browser acceptance pass

After the server can run: inspect 360/390 px mobile and desktop, keyboard-only navigation, reduced motion, 200% zoom, all seven landing sections and eight standalone section/resume routes. Exercise every project dialog, chat cards, theme change/reload/reset, manual and AI drafts, resume request fallback, history scrolling and GitHub failure state. Mock external calls for initial testing; use a test mailbox for delivery. Capture console/network errors without sending real visitor messages. No layout, contrast, Core Web Vitals, or live delivery score is claimed by this report.
