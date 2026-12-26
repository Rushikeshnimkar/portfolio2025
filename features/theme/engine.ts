import { movableSections, patchSchema, stateSchema, ThemePatch, ThemeState, Tokens } from "./schema";
export const defaultTokens: Tokens = { background: "#05060a", surface: "#0c0e14", surfaceRaised: "#161a24", text: "#e8edf4", textMuted: "#8a92a3", accent: "#d4a656", onAccent: "#05060a", border: "#5a4b32", focus: "#e8c98a", bodyFont: "sans", headingFont: "display", headingScale: "medium", textScale: "medium", radius: "medium", density: "comfortable", contentWidth: "standard", motion: "full" };
export const presets: Record<ThemeState["preset"], Tokens> = {
    "night-desk": defaultTokens,
    ocean: { ...defaultTokens, background: "#06121e", surface: "#0b2032", surfaceRaised: "#16344b", accent: "#67d5ef", focus: "#8fe4f6", border: "#34546b", textMuted: "#a4b7ca" },
    "light-paper": { ...defaultTokens, background: "#faf8f3", surface: "#ffffff", surfaceRaised: "#ede9df", text: "#18202c", textMuted: "#535d6b", accent: "#70451b", onAccent: "#ffffff", focus: "#70451b", border: "#b7b0a3" },
    monochrome: { ...defaultTokens, background: "#080808", surface: "#151515", surfaceRaised: "#242424", text: "#f5f5f5", textMuted: "#aaaaaa", accent: "#eeeeee", focus: "#ffffff", border: "#666666" },
};
export function initialTheme(): ThemeState { return { schemaVersion: 1, revision: 0, preset: "night-desk", tokens: { ...defaultTokens }, sections: {}, order: [...movableSections] }; }
function luminance(hex: string) { const rgb = hex.slice(1).match(/../g)!.map(v => { const n = parseInt(v, 16) / 255; return n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4; }); return rgb[0] * 0.2126 + rgb[1] * 0.7152 + rgb[2] * 0.0722; }
export function contrast(a: string, b: string) { const x = luminance(a), y = luminance(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
export function validateTheme(value: unknown): ThemeState {
    const state = stateSchema.parse(value);
    for (const bg of [state.tokens.background, state.tokens.surface, state.tokens.surfaceRaised]) {
        if (contrast(state.tokens.text, bg) < 4.5 || contrast(state.tokens.textMuted, bg) < 4.5)
            throw new Error("Text and muted text need at least 4.5:1 contrast against surfaces.");
    }
    if (contrast(state.tokens.accent, state.tokens.onAccent) < 4.5)
        throw new Error("Accent and button text need at least 4.5:1 contrast.");
    for (const [target, scope] of Object.entries(state.sections)) {
        if (!scope)
            continue;
        if (["hero", "contact", "resume", "chat"].includes(target) && scope.visible === false)
            throw new Error(`${target} cannot be hidden.`);
        const bg = scope.surface || state.tokens.surface;
        if (contrast(scope.headingColor || state.tokens.text, bg) < 4.5 || contrast(state.tokens.textMuted, bg) < 4.5 || contrast(state.tokens.text, bg) < 4.5)
            throw new Error(`${target} colors need readable contrast.`);
    }
    return state;
}
export function applyPatch(current: ThemeState, input: unknown): ThemeState {
    const patch = patchSchema.parse(input);
    const base = patch.preset ? { ...initialTheme(), preset: patch.preset, tokens: { ...presets[patch.preset] } } : current;
    const sections = { ...base.sections };
    for (const [key, value] of Object.entries(patch.sections || {})) {
        const target = key as keyof typeof sections;
        sections[target] = { ...sections[target], ...value };
    }
    const styles=[...(base.styles||[])];
    for(const rule of patch.styles||[]){const index=styles.findIndex(existing=>existing.selector===rule.selector);if(index<0)styles.push(rule);else styles[index]={selector:rule.selector,properties:{...styles[index].properties,...rule.properties}};}
    return validateTheme({ ...base, revision: current.revision + 1, tokens: { ...base.tokens, ...patch.tokens }, sections, order: patch.order || base.order, ...(styles.length?{styles}:{}) });
}
export function describePatch(patch: ThemePatch) { return [patch.preset && `Preset: ${patch.preset}`, ...Object.keys(patch.tokens || {}).map(k => `Change ${k}`), ...Object.keys(patch.sections || {}).map(k => `Update ${k}`), patch.order && "Reorder sections"].filter(Boolean).join("; ") || "No changes"; }
export function compileTokens(t: Tokens): Record<string, string> {
    const css: Record<string, string> = {"--theme-text-scale": {small:"0.9", medium:"1", large:"1.12"}[t.textScale]};
    const colors = { midnight: t.background, deep: t.surface, surface: t.surfaceRaised, aqua: t.accent, cyan: t.focus, teal: t.accent === defaultTokens.accent ? "#6eb4c8" : t.accent, ice: t.text, mist: t.textMuted };
    for (const [name, value] of Object.entries(colors)) {
        css[`--ocean-${name}`] = value;
        css[`--ocean-${name}-rgb`] = value.slice(1).match(/../g)!.map(v => parseInt(v, 16)).join(" ");
    }
    Object.assign(css, { "--theme-border": t.border, "--theme-on-accent": t.onAccent, "--theme-radius": { none: "0px", small: "8px", medium: "16px", large: "24px" }[t.radius], "--theme-space": { compact: "0.75", comfortable: "1", spacious: "1.25" }[t.density], "--theme-width": { narrow: "64rem", standard: "80rem", wide: "96rem" }[t.contentWidth], "--theme-body-font": { sans: "var(--font-body), system-ui, sans-serif", mono: "var(--font-mono), monospace", serif: "Georgia, serif" }[t.bodyFont], "--theme-heading-font": { display: "var(--font-display), sans-serif", sans: "var(--font-body), sans-serif", serif: "Georgia, serif" }[t.headingFont], "--theme-heading-scale": { small: "0.9", medium: "1", large: "1.12" }[t.headingScale] });
    return css;
}
