# Rushikesh's portfolio

Next.js portfolio with the original design, Clippy interaction and animations. Cleanup should preserve those unless a user explicitly requests a change.

## Run locally

Use Node 22.13+ or 24+, then `npm ci` and `npm run dev`.

Development and production builds automatically run `npm run sync-data` first. Without Pinecone/Google credentials, synchronization skips cleanly. With credentials, it compares current source content to stored revisions and only publishes changes. It backs up the existing namespace to ignored `.data-backups/`, uploads and verifies replacement vectors, then removes obsolete records from that namespace. It never deletes an index or unrelated namespace. Repeating an unchanged sync does not add duplicate records.

Manual commands: `npm run init-vector-store` synchronizes personal information; `npm run embed-theme` synchronizes page structure; `npm run sync-data` synchronizes both.

## Environment

Keep credentials in private `.env` files.

| Variable | Purpose |
| --- | --- |
| `OPENROUTER_API_KEY` | Chat, email drafting and theme generation |
| `OPENROUTER_MODEL`, `THEME_MODEL` | Optional explicit model overrides; default is `particle-ai/particle-1:free` |
| `JWT_SECRET`, `JWT_EXPIRY` | Chat tokens; default expiry is one minute |
| `PINECONE_API_KEY`, `GOOGLE_API_KEY` | Embedding, retrieval and synchronization |
| `PINECONE_INDEX_NAME` | Personal-data index, currently `rushikesh-portfolio` |
| `PROFILE_NAMESPACE` | Personal-data namespace; default `character-info` |
| `THEME_INDEX_NAME`, `THEME_NAMESPACE` | Page-structure index/namespace; defaults `theme` and the default namespace |
| `EMAIL_USER`, `EMAIL_APP_PASSWORD` | Gmail SMTP sender credentials |
| `ABSTRACT_API_KEY` | Optional address verification |
| `TAVILY_API_KEY` | Optional web search |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Optional shared quotas/idempotency; process-local storage works without Redis |
| `ALLOWED_ORIGINS` | Additional exact origins; the canonical domain and local development origins remain allowed |

Process-local quotas and mail reservations are per server instance and reset on restart. Redis provides shared persistence when configured; it is not a new deployment prerequisite. Existing mail payloads remain accepted; supplying `Idempotency-Key` enables explicit retry deduplication.

## Source layout

- `app/`: routes, metadata and API boundaries.
- `components/sections/`: original page markup extracted into reusable sections.
- `components/Portfolio.tsx`: original section composition and Clippy/chat flow.
- `components/character/character.ts`: personal information embedded into Pinecone.
- `data/portfolio/`: shared identity, project records and card data.
- `features/theme/`: model contract, tokens, declarative element styles, persistence and rendering. Read [the editing guide](features/theme/EDITING_GUIDE.md).
- `lib/chat/`: first-person persona, Pinecone retrieval, intent matching and structured cards.
- `lib/server/`: model/mail adapters, optional shared storage and request validation.
- `scripts/sync-data.ts`: backed-up, verified namespace synchronization from current source.

## Theme behavior

Requests through the existing Clippy input retrieve page structure from Pinecone and include current rendered selectors. The model can generate original palettes, typography, section order and styles for individual existing elements. Named presets are optional legacy shortcuts, not a list limiting generation. Validated CSS properties are applied to matching elements; unsupported selectors/values and unchanged patches are reported instead of claiming success. Model-produced scripts or HTML are not executed. The default site stays original until the visitor explicitly requests a change.

## Checks

Run `npm run typecheck`, `npm run lint`, `npm test`, and `npm run build`. The CI workflow runs these checks too. Provider availability, mailbox delivery and browser appearance require separate live verification. See [the repair report](reports/REPAIR_COMPLETION.md) for current evidence and remaining external blockers.
