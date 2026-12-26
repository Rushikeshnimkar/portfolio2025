# Audit evidence

Run from the `portfolio2025` repository root with existing dependencies:

```powershell
node reports/evidence/audit-inventory.cjs
node reports/evidence/audit-reproduce.cjs
node node_modules/typescript/bin/tsc --noEmit --incremental false
node node_modules/eslint/bin/eslint.js app components lib scripts data --format json --output-file reports/evidence/audit-source-eslint.json
node node_modules/eslint/bin/eslint.js app components lib scripts data --no-inline-config --format json --output-file reports/evidence/audit-unsuppressed-eslint.json
```

The reproduction script transpiles and executes only isolated local skill, intent and structured-response logic; it does not run HTTP handlers or contact providers. Its output records observed results rather than passing assertions. The inventory includes type-only imports/re-exports, so it is conservative; it cannot prove unused exports or absence of external API clients.

`packagesWithoutSourceImports` is a raw heuristic, not an uninstall list. In particular react-dom is framework-required and tailwindcss-animate is used by configuration. Follow the reviewed cleanup report.

Additional observations from this run:

- Typecheck exited 0.
- Next lint exited 0 with warnings and deprecation notice.
- Scoped ESLint exited 1: 2 errors / 32 warnings; unsuppressed: 15 / 44.
- Tailwind CLI generated CSS successfully. No rules for prose, bg-grid-pattern, glass-card, border-white/8, or from-ocean-cyan/8; no bare --cyan/--purple declarations. hover:neon-border was generated. Temporary generated CSS removed after inspection.
- `next dev --hostname 127.0.0.1 --port 3100` exited 1 with `spawn EPERM`; no browser session was tested.
- No normal dev/build ingestion command, external model call, SMTP send or database mutation was executed.

Generated lint JSON includes absolute local filenames, but no environment-secret values. Only reports/evidence files were added; the pre-existing Clippy source edit remains unchanged.
