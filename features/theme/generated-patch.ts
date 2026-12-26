import { contrast, presets } from "./engine";
import { patchSchema, type ThemeState, type ThemePatch } from "./schema";

/** Keep model-generated hues while correcting unreadable foreground brightness. */
function readable(color: string, surfaces: string[]): string {
    const valid = (candidate: string) => surfaces.every(surface => contrast(candidate, surface) >= 4.5);
    if (valid(color)) return color;
    const rgb = color.slice(1).match(/../g)!.map(value => parseInt(value, 16));
    for (let step = 1; step <= 100; step++) {
        for (const end of [255, 0]) {
            const candidate = "#" + rgb.map(channel => Math.round(channel + (end - channel) * step / 100).toString(16).padStart(2, "0")).join("");
            if (valid(candidate)) return candidate;
        }
    }
    throw new Error("The selected surfaces need more consistent brightness for readable text.");
}

export function normalizeGeneratedPatch(current: ThemeState, input: unknown): ThemePatch {
    const patch = patchSchema.parse(input);
    const tokens = {...(patch.preset ? presets[patch.preset] : current.tokens), ...patch.tokens};
    const sections = {...(patch.preset ? {} : current.sections), ...patch.sections};
    const surfaces = [tokens.background, tokens.surface, tokens.surfaceRaised,
        ...Object.values(sections).flatMap(section => section?.surface ? [section.surface] : [])];
    for (const name of ["text", "textMuted"] as const) {
        const corrected = readable(tokens[name], surfaces);
        if (corrected !== tokens[name]) patch.tokens = {...patch.tokens, [name]:corrected};
    }
    const onAccent = readable(tokens.onAccent, [tokens.accent]);
    if (onAccent !== tokens.onAccent) patch.tokens = {...patch.tokens, onAccent};
    return patch;
}
