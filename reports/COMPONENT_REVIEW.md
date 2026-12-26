# Component and service review

29 October 2026. All 81 TypeScript source files under app, components, lib, scripts and data are inventoried below. Active paths received functional source review; unreachable alternatives were assessed for reachability and restoration/removal concerns, not visually exercised. Browser layout and live integrations remain unverified. “Reachable” includes scripts and routes, not necessarily a rendered component. See [bug report](BUG_REPORT.md) and [good practices](GOOD_PRACTICES_REPORT.md).

| Source | Status | Assessment / recommended action |
|---|---|---|
| [app/about/page.tsx](../app/about/page.tsx) | Reachable | Bio, particles and rotating hobbies. Nested main and section h1; add reduced-motion fallback and simpler height/spacing. B17/B19. |
| [app/api/analyze-skills/route.ts](../app/api/analyze-skills/route.ts) | Reachable | Public deterministic matcher without active frontend callers. Canonical matching and truthful coverage are required before wiring it up. B06/B21. |
| [app/api/auth/route.ts](../app/api/auth/route.ts) | Reachable | Anonymous JWT issuance. Validate payload; remove trust in caller identity claims; rate limit; safe error envelope. B03/B10. |
| [app/api/chat/route.ts](../app/api/chat/route.ts) | Reachable | JWT-gated RAG endpoint. Bounded history/schema, user/assistant roles only, consistent CORS, actual search outcome and safe errors. B03/B10/B21/B22. |
| [app/api/generate-email/route.ts](../app/api/generate-email/route.ts) | Reachable | OpenRouter draft service. Validate request/result, shared client and correct segment configuration; finally-clear timeout. B10/B22/B23. |
| [app/api/send-email/route.ts](../app/api/send-email/route.ts) | Reachable | Gmail SMTP to owner. Preserve fixed recipient; validate/escape before transport work, rate limit/deduplicate, consistent sender validation. B03/B09/B10/B22. |
| [app/api/theme/route.ts](../app/api/theme/route.ts) | Reachable | Pinecone context and code-generating LLM. Replace executable output with schema-constrained plans; initialize services once safely and set deadlines. B01/B10/B12/B22. |
| [app/api/verify-email/route.ts](../app/api/verify-email/route.ts) | Reachable | Public Abstract proxy without active frontend callers. Still a route: deprecate or secure explicitly; encode query and distinguish outage from invalid address. B03/B21/B22. |
| [app/contact/page.tsx](../app/contact/page.tsx) | Reachable | Manual/AI composer, templates, send and history. Split state/preview/form; explicit sender identity; labeled inputs; stable history callback. B08/B13/B24. |
| [app/experience/page.tsx](../app/experience/page.tsx) | Reachable | Employment, education and awards timeline. Current visible job is absent from chat data; move content to shared typed records. B04/B20. |
| [app/github/page.tsx](../app/github/page.tsx) | Reachable | Viewport-triggered contribution section. Good lazy activation; add reserved height/failure state; next/head and missing grid style. B17/B18. |
| [app/home/page.tsx](../app/home/page.tsx) | Reachable | Hero image, social links, CV and Sponsor. Good labeled social links and priority image; use h1/native navigation, accurate image sizes; remove next/head. B17. |
| [app/layout.tsx](../app/layout.tsx) | Reachable | Root metadata, fonts, navbar, footer and analytics. Preserve fonts/telemetry; consolidate head metadata, canonical host and overlay owner. B17. |
| [app/metadata.ts](../app/metadata.ts) | Reachable | Shared SEO object. Add metadataBase and route-specific overrides; centralize profile/social values. B17/B20. |
| [app/page.tsx](../app/page.tsx) | Reachable | Landing composition and chat controller. Extract sections from route files; remove currentInput; one main/unique home ID; keep all anchors. B17. |
| [app/projects/page.tsx](../app/projects/page.tsx) | Reachable | Project cards, cloned native dialog and video. Use selected project state; stop iframe on close; real close button; preserve animation, URLs and media. B15/B17. |
| [app/resume/page.tsx](../app/resume/page.tsx) | Reachable | PDF actions and request dialog. Retain direct download/new-tab; remove artificial 800 ms wait and derive updated date from reviewed data. B20/B24. |
| [app/skills/page.tsx](../app/skills/page.tsx) | Reachable | Category grids. Mount-only gate unnecessarily hides static content before hydration; IDs retain punctuation; canonicalize names/selectors and share data. B06/B20. |
| [components/artistic-background.tsx](../components/artistic-background.tsx) | Unreachable | Unreachable legacy visual. Remove or archive rather than optimize. |
| [components/atmosphere/SceneBackground.tsx](../components/atmosphere/SceneBackground.tsx) | Reachable | Active CSS-only decorative background with aria-hidden. Keep; client-only dynamic import is likely unnecessary for this static markup. |
| [components/character/character.ts](../components/character/character.ts) | Reachable | RAG profile text located among UI components. Move to shared portfolio data; reconcile Mumbai/Nagpur and educational facts. B20. |
| [components/common/footer.tsx](../components/common/footer.tsx) | Reachable | Social links and year. Add accessible names and reconcile X URL; could be server-rendered. B13/B20. |
| [components/common/navbar.tsx](../components/common/navbar.tsx) | Reachable | Navigation, section detection, mobile menu and notification island in one large file. Split responsibilities; shared nav data; accessible disclosures; avoid hiding nav during notices. B13. |
| [components/console-message.tsx](../components/console-message.tsx) | Reachable | Used console branding. Remove console.clear so diagnostics remain visible; isTrusted claims do not imply server protection. B03. |
| [components/contact/ChatHistory.tsx](../components/contact/ChatHistory.tsx) | Reachable | IndexedDB email history. Stable callbacks; bounded retention and clear-history control; portal fixed panel outside contained contact section. B16/B24. |
| [components/neural-background.tsx](../components/neural-background.tsx) | Unreachable | Unreachable legacy visual. Remove or archive rather than optimize. |
| [components/providers/SmoothScroll.tsx](../components/providers/SmoothScroll.tsx) | Reachable | Lenis RAF provider with cleanup/reduced-motion guard. Keep cleanup; coordinate multiple overlays and native reduced-motion scroll. B19. |
| [components/resume/pdf-viewer.tsx](../components/resume/pdf-viewer.tsx) | Reachable | Desktop iframe/mobile fallback. Keep links/title; real load/error handling instead of two-second timer; mobile height branch is not used by iframe. B24. |
| [components/resume/request-resume-modal.tsx](../components/resume/request-resume-modal.tsx) | Reachable | Resume email form, copy and mailto fallback. Add dialog semantics/focus trap/restore; keep error fallback; success should say request accepted, not promise delivery/reply timing. B13. |
| [components/seo/image-structured-data.tsx](../components/seo/image-structured-data.tsx) | Unreachable | Unreachable image schema. PNG incorrectly tagged image/jpeg; consolidate/remove before activation. |
| [components/seo/structured-data.tsx](../components/seo/structured-data.tsx) | Unreachable | Unreachable PersonSchema. Prefer one server-rendered schema from shared data; remove duplicate after consolidation. |
| [components/three/OceanWorld.tsx](../components/three/OceanWorld.tsx) | Unreachable | Unreachable Three.js scene. Candidate for removing scene and its exclusive dependencies; no measured live performance gain claimed. |
| [components/tools/UnifiedAIInput.tsx](../components/tools/UnifiedAIInput.tsx) | Reachable | Active input/suggestions; themeHandlers unused, reset disconnected. Put input inside accessible dialog; label controls; clear focus timeout. B11/B13. |
| [components/tools/VoiceInput.tsx](../components/tools/VoiceInput.tsx) | Unreachable | Unreachable voice UI. Remove or deliberately re-enable with permission/unsupported-browser/error checks; uses obsolete color variables. |
| [components/tools/ai-chat-cards/ContactCard.tsx](../components/tools/ai-chat-cards/ContactCard.tsx) | Reachable | Active contact display. Optional email, location support and telephone link needed; current partial payloads violate required email shape. B05. |
| [components/tools/ai-chat-cards/EmailComposeCard.tsx](../components/tools/ai-chat-cards/EmailComposeCard.tsx) | Unreachable | Unreachable; generatedContent contract mismatch, obsolete tokens. Remove or repair before wiring. B25. |
| [components/tools/ai-chat-cards/ExperienceCard.tsx](../components/tools/ai-chat-cards/ExperienceCard.tsx) | Reachable | Active renderer with empty server input. Fix upstream data, add intentional empty state, preserve chronology. B04. |
| [components/tools/ai-chat-cards/FleetManagementCard.tsx](../components/tools/ai-chat-cards/FleetManagementCard.tsx) | Reachable | Active rich project tabs and workflow selector. Keep all workflow details; add selected-state/tab semantics; consolidate style and unused icons. |
| [components/tools/ai-chat-cards/LinkCard.tsx](../components/tools/ai-chat-cards/LinkCard.tsx) | Reachable | Active URL grouping/rendering. Current templates are absolute; normalization corrupts relative paths if later used. Group X consistently and validate URL protocols at data boundary. |
| [components/tools/ai-chat-cards/ProjectsCard.tsx](../components/tools/ai-chat-cards/ProjectsCard.tsx) | Reachable | Active project-array renderer. Preserve links; remove unused icon; shared card shell/tokens and stable project IDs. |
| [components/tools/ai-chat-cards/SkillMatchCard.tsx](../components/tools/ai-chat-cards/SkillMatchCard.tsx) | Unreachable | Unreachable; obsolete color tokens and repeated progressGradient ID if mounted multiple times. Decide feature scope; canonical data first. B06. |
| [components/tools/ai-chat-cards/SkillsCard.tsx](../components/tools/ai-chat-cards/SkillsCard.tsx) | Reachable | Active grouped skill chips. Share facts/tokens; group-hover has no local group owner; reduce continuous decorative pulse. B19/B20. |
| [components/tools/ai-chat-cards/SmartSuggestions.tsx](../components/tools/ai-chat-cards/SmartSuggestions.tsx) | Unreachable | Unreachable alternative suggestions UI. Unified input already covers this; remove or consolidate. |
| [components/tools/ai-chat-cards/index.ts](../components/tools/ai-chat-cards/index.ts) | Reachable | Active six-card export barrel. Preserve required exports/types; add exhaustive renderer mapping when new card types are supported. |
| [components/tools/ai-chat-modal.tsx](../components/tools/ai-chat-modal.tsx) | Reachable | Active modal/card switch. Missing education/awards cases and partial-contact contract; complete focus/scroll ownership. B04/B05/B13. |
| [components/tools/ai-chat/chat-components.tsx](../components/tools/ai-chat/chat-components.tsx) | Reachable | Active sanitized MessageDisplay plus dead Header/InputArea. Preserve sanitization; remove dead exports; implement markdown typography and live announcements. B18. |
| [components/tools/ai-chat/chat-utils.ts](../components/tools/ai-chat/chat-utils.ts) | Reachable | Mixed auth/message/theme hooks and greeting. Separate features; safe theme schema/state, remove unused clone/parser work, avoid delayed search status. B01/B11/B12/B24. |
| [components/tools/ai-chat/types.ts](../components/tools/ai-chat/types.ts) | Reachable | Frontend contracts including obsolete InputArea/Header types. Share card contracts and remove types only with corresponding dead exports. |
| [components/tools/emailTemplates.tsx](../components/tools/emailTemplates.tsx) | Reachable | Active static template data. Move to data/contact with stable IDs; keep prompts separate from visitor sender identity. B08. |
| [components/tools/githubcontribution.tsx](../components/tools/githubcontribution.tsx) | Reachable | Thin GitHubCalendar wrapper. Preserve library behavior; reserve space and test narrow overflow/failure handling in parent. |
| [components/ui/ChalkWrite.tsx](../components/ui/ChalkWrite.tsx) | Reachable | Active viewport fade/text effect with reduced-motion support. Keep; ignored eraseFirst prop; avoid invisible essential content if JS fails. B19. |
| [components/ui/ClippyAssistant.tsx](../components/ui/ClippyAssistant.tsx) | Reachable | Active externally injected mascot and mail-event orchestration. Existing user edit preserved. Pin dependency, fallback button, keyboard access and stable imperative adapter. B14/B19. |
| [components/ui/LiquidGlass.tsx](../components/ui/LiquidGlass.tsx) | Reachable | Active navbar SVG/canvas filter. Unique IDs are good; benchmark shader allocation before optimizing; provide CSS fallback and match map dimensions to actual nav size. |
| [components/ui/MailSendAnimation.tsx](../components/ui/MailSendAnimation.tsx) | Reachable | Active confirmation ornament. Good timer cleanup; reduced motion still renders entrance/envelope motion; avoid fixed duplicate SVG IDs if reused. B19. |
| [components/ui/Reveal.tsx](../components/ui/Reveal.tsx) | Reachable | Active wrapper; unused SectionHeading and ignored y prop. Simplify public API without changing current fade behavior. |
| [components/ui/TextGenerationEffect.tsx](../components/ui/TextGenerationEffect.tsx) | Reachable | Active email draft animation. once=true cancels its own progress; current caller uses default false. Allow immediate editable draft and reduced-motion bypass. B25. |
| [components/ui/ai-chat-animation.tsx](../components/ui/ai-chat-animation.tsx) | Unreachable | Unreachable animation. Removal candidate. |
| [components/ui/flip-words.tsx](../components/ui/flip-words.tsx) | Reachable | Active hobby rotator. Timeout lacks cleanup; static reduced-motion fallback and empty-array guard. B19. |
| [components/ui/magnetic-button.tsx](../components/ui/magnetic-button.tsx) | Reachable | Active pointer-follow wrapper. Keep child button/link semantics; disable decorative motion for reduced motion/coarse pointers; avoid per-move React renders if profiling warrants it. B19. |
| [components/ui/navbar-menu.tsx](../components/ui/navbar-menu.tsx) | Reachable | Active Menu/MenuItem/HoveredLink; unused exported mobile variants/ProductItem. Keyboard trigger missing; consolidate duplicated mobile implementation. B13. |
| [components/ui/sparkles.tsx](../components/ui/sparkles.tsx) | Reachable | Active observed canvas particles with cleanup. Add reduced-motion and aria-hidden, deliberate pixel density; forwarded data-theme-target is currently discarded. B19. |
| [components/ui/text-hover-effect.tsx](../components/ui/text-hover-effect.tsx) | Unreachable | Unreachable effect. Removal candidate. |
| [components/ui/text-reveal.tsx](../components/ui/text-reveal.tsx) | Unreachable | Unreachable reveal implementation. Removal candidate; retain active ChalkWrite path. |
| [components/ui/tilt-card.tsx](../components/ui/tilt-card.tsx) | Unreachable | Unreachable tilt wrapper. Removal candidate. |
| [components/ui/timeline.tsx](../components/ui/timeline.tsx) | Reachable | Active scroll timeline. Height measured once; observe content resize, stable keys and reduced-motion progress fallback. B24. |
| [data/prompt-data.ts](../data/prompt-data.ts) | Reachable | Active predefined suggestions plus unused clickbaitPrompts. Keep actual suggestions; remove unused export and review obsolete prompts after safe theme redesign. |
| [lib/actions/sendEmail.ts](../lib/actions/sendEmail.ts) | Unreachable | Unreachable legacy client fetch helper, not a server action; wrong request field names. Remove or fix before activation. B25. |
| [lib/chat/intent-detector.ts](../lib/chat/intent-detector.ts) | Reachable | Pure intent/search heuristics. Reproduced work-experience misclassification; prioritize phrases/boundaries and test intent matrix. B07. |
| [lib/chat/jwt.ts](../lib/chat/jwt.ts) | Reachable | JWT signing/verification, missing-secret import failure. Preserve secret enforcement; validate env at a deliberate boundary; anonymous token is not abuse protection. B03. |
| [lib/chat/response-generator.ts](../lib/chat/response-generator.ts) | Reachable | Structured data templates. Unsupported education/awards types, empty experience, partial-contact shape and data drift. Shared typed records and exhaustive renderer. B04/B05/B20. |
| [lib/chat/types.ts](../lib/chat/types.ts) | Reachable | Backend contracts currently weak for card data. Share discriminated unions with frontend; runtime schemas at request/result boundaries. B04/B05/B10. |
| [lib/chat/workflow.ts](../lib/chat/workflow.ts) | Reachable | RAG, optional Tavily, OpenRouter subclass and cache. Shared provider client, bounded cache/history, propagate options and actual search status. B04/B10/B22/B24. |
| [lib/cors.ts](../lib/cors.ts) | Reachable | Shared origin helpers. Double-www typo, inconsistent development policies and missing Vary; consolidate per-endpoint handling. B21. |
| [lib/embeddings.ts](../lib/embeddings.ts) | Reachable | Active Gemini/Pinecone retrieval plus unused initializer/checker. Keep retrieval; remove duplicate unused initialization; verify query/document embedding configuration against the installed provider. |
| [lib/hooks/use-mouse-position.ts](../lib/hooks/use-mouse-position.ts) | Unreachable | No reachable consumers. Removal candidate; no need to refactor unused behavior. |
| [lib/notify.ts](../lib/notify.ts) | Reachable | Small typed browser notification event. Keep interface; render accessible live status via dedicated notification owner. B13. |
| [lib/utils.ts](../lib/utils.ts) | Reachable | clsx/tailwind-merge helper. Small and used; retain. |
| [lib/verifyEmail.ts](../lib/verifyEmail.ts) | Unreachable | Unreachable validation client; only used by unreachable sendEmail helper. Remove together or reconcile contracts and outage semantics. B25. |
| [scripts/embed-theme-structure.ts](../scripts/embed-theme-structure.ts) | Reachable | Active package script; static DOM descriptions and repeated insertion without stable IDs. Make ingestion explicit/idempotent; sync target registry to UI. B02/B12. |
| [scripts/init-vector-store.ts](../scripts/init-vector-store.ts) | Reachable | Active package script; destructive delete-before-embed. Separate ingestion and switch versioned namespace atomically. B02. |
| [scripts/test-embedding-dim.ts](../scripts/test-embedding-dim.ts) | Reachable | Manual provider diagnostic, not an automated offline test. Preserve if useful; scope lint includes ts-ignore error; do not run against paid services during normal tests. |

## Configuration and asset coverage

| Item | Assessment |
|---|---|
| package.json / package-lock.json | Scripts, direct dependency use and pruning candidates reviewed; no CVE or fresh-install verification. |
| tsconfig.json | Strict typechecking passes; preserve strictness. |
| eslint.config.mjs | Scoped lint reviewed, inline suppressions separately diagnosed; no generated-output ignore in this configuration. Use explicit source scope or ignores. |
| next.config.ts | Workspace root warning; set tracing root intentionally. Preserve animejs transpilation; narrow remote image configuration to actual needs. |
| tailwind.config.ts / postcss.config.mjs / globals.css | CSS generated; no-op styles, mixed tokens, reduced-motion and containment concerns reviewed. Generated CSS was temporary. |
| components.json | UI-generator configuration; retain if tooling uses it, not a runtime feature. |
| public assets | Resume, image, favicon, manifest, robots and sitemap references inventoried. PDF contents, image quality and external URL availability not visually checked. |
| README.md / CLAUDE.md | Architecture guidance read; some claims differ from code (not every route checks origin, theme clients are cached). Update after functional fixes. |
| .github | Funding configuration only; no automated quality workflow found. |
| .env / secrets | Values intentionally not read or included. Environment-variable use reviewed in code. |
