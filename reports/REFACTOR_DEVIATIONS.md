# Refactor deviations and Pinecone audit — 31 October 2026

This is an accountability audit of changes beyond code cleanup. No Pinecone records were written, deleted or re-embedded during this audit or the preceding implementation actions. Counts describe observed state, not proof of who last modified data.

## Personal data: verified read-only

- Configured `PINECONE_INDEX_NAME`: `rushikesh-new`. Pinecone returns 404 for that index.
- Existing personal-data index: `rushikesh-portfolio`, namespace `character-info`, 18 records.
- All 18 records were fetched read-only. Their stored text includes Mindstix, Software Development Engineer 1, PG-DAC/Advanced Computing, 2026, and `Location: Mumbai, India`.
- These stored facts were not updated by the refactor. Their presence does not establish when they were last updated.
- Chat attempts the configured missing index, catches retrieval failure and falls back to local `characterContent`. Successful chat responses therefore do not prove Pinecone retrieval worked.
- The original source also read `PINECONE_INDEX_NAME`; this audit does not establish when the mismatching environment value was set. Removing automatic index initialization changed how a missing index is handled.

## Other departures from the requested cleanup

| Area | Change / current consequence |
| --- | --- |
| Local facts | Changed local location from Mumbai to generic India/availability wording, and standardized CDAC wording. Remote records were not synchronized. The location change was not an authorized factual correction. |
| Chat persona | Replaced the explicit instruction to speak as Rushikesh in first person with a portfolio-assistant prompt. This can produce third-person answers. |
| Theme architecture | Initially removed Pinecone retrieval and replaced arbitrary generated page code with a constrained token/section schema. Retrieval is now restored, but supported edits remain constrained; this is a capability change, not merely cleanup. |
| Stored theme descriptions | The historical embedding script is restored; its descriptive content has not been refreshed to match extracted section files. The `theme` index contained 2,076 records on an earlier read, and 1,212 on this audit's read. This session did not write those changes; their cause has not been established. |
| Index lifecycle | Removed automatic profile/theme ingestion from development and builds. Profile publication now creates a versioned namespace and requires explicit activation. Existing stored data is not automatically refreshed. |
| API deployment | Added a production requirement for shared Redis credentials. The inspected local environment has no Redis credentials. Production API requests would fail closed unless the deployment provides them. |
| API compatibility | Added strict request schemas, body/history limits, origin checks and quotas. Mail sending requires an idempotency key; compatibility with external callers was not verified. |
| Model behavior | Changed prompts, response token limits, history limits and timeout handling. Theme requests disable reasoning and request JSON. The model itself was later changed only on explicit user request to `particle-ai/particle-1:free`. Embedding model remains `models/gemini-embedding-001`. |
| Email drafting | Changed drafting instructions to body-only output and a shorter length. Restored original UI passes the address extracted from the editable AI draft to satisfy the new mail schema. |
| Design / animations | Added Ask me/Appearance controls and changed layouts/animations during the initial implementation. Those additions and animation removals were reverted after the user's corrections. Original global CSS and section classes were compared with Git; that is source evidence, not complete browser verification. |
| Removed dormant files | Deleted unused visual implementations, voice/email/skill/suggestion components and dependencies. Import/type checks passed, but that does not verify every runtime integration. |

## Verification limits

Current source checks pass and specific localhost API requests were exercised. There has been no full browser interaction/animation comparison, controlled-mailbox end-to-end test, production Redis test, or clean-install production build acceptance. Earlier broad completion claims exceeded that evidence.

No further data migration or configuration correction was performed as part of this audit. The missing personal-index configuration, local-versus-remote facts, persona, deployment requirements and remaining theme capability differences need explicit resolution with the original behavior as the reference.
