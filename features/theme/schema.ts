import { z } from "zod";
import { styleRuleSchema, type StyleRule } from "./styles";
export const movableSections = ["about", "experience", "skills", "projects", "github"] as const;
export const targets = ["hero", ...movableSections, "contact", "resume", "navigation", "chat"] as const;
const color = z.string().regex(/^#[0-9a-fA-F]{6}$/, "Use an opaque #RRGGBB color");
export const tokenSchema = z.object({
    background: color, surface: color, surfaceRaised: color, text: color,
    textMuted: color, accent: color, onAccent: color, border: color, focus: color,
    bodyFont: z.enum(["sans", "mono", "serif"]), headingFont: z.enum(["display", "sans", "serif"]),
    headingScale: z.enum(["small", "medium", "large"]), radius: z.enum(["none", "small", "medium", "large"]),
    textScale: z.enum(["small", "medium", "large"]).default("medium"),
    density: z.enum(["compact", "comfortable", "spacious"]), contentWidth: z.enum(["narrow", "standard", "wide"]),
    motion: z.enum(["none", "reduced", "full"]),
}).strict();
export const sectionSchema = z.object({
    surface: color.optional(), headingColor: color.optional(),
    density: z.enum(["compact", "comfortable", "spacious"]).optional(),
    layout: z.enum(["standard", "compact", "wide"]).optional(), visible: z.boolean().optional(),
}).strict();
export const patchSchema = z.object({
    styles:z.array(styleRuleSchema).max(60).optional(),
    preset: z.enum(["night-desk", "ocean", "light-paper", "monochrome"]).optional(),
    tokens: tokenSchema.partial().optional(),
    sections: z.object(Object.fromEntries(targets.map(t => [t, sectionSchema.optional()])) as Record<typeof targets[number], z.ZodOptional<typeof sectionSchema>>).strict().optional(),
    order: z.array(z.enum(movableSections)).length(5).refine(v => new Set(v).size === 5, "Include each movable section exactly once").optional(),
}).strict();
export const modelResultSchema = z.discriminatedUnion("status", [
    z.object({ schemaVersion: z.literal(1), status: z.literal("ok"), patch: patchSchema }).strict(),
    z.object({ schemaVersion: z.literal(1), status: z.literal("clarification"), question: z.string().min(1).max(300) }).strict(),
    z.object({ schemaVersion: z.literal(1), status: z.literal("unsupported"), message: z.string().min(1).max(300) }).strict(),
]);
export type Tokens = z.infer<typeof tokenSchema>;
export type ThemePatch = z.infer<typeof patchSchema>;
export type Target = typeof targets[number];
export type ThemeState = {
    schemaVersion: 1;
    revision: number;
    preset: NonNullable<ThemePatch["preset"]>;
    tokens: Tokens;
    sections: NonNullable<ThemePatch["sections"]>;
    order: typeof movableSections[number][];
    styles?: StyleRule[];
};
export const stateSchema = z.object({ schemaVersion: z.literal(1), revision: z.number().int().nonnegative(), preset: z.enum(["night-desk", "ocean", "light-paper", "monochrome"]), tokens: tokenSchema, sections: patchSchema.shape.sections.unwrap(), order: patchSchema.shape.order.unwrap(), styles:patchSchema.shape.styles }).strict();
