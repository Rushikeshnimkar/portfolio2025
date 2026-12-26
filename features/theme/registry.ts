import { targets, movableSections } from "./schema";
import {styleProperties} from "./styles";

/** Small model-facing contract. Style names are interpreted, never looked up in a theme list. */
export const themeCatalog = {
    targets, movableSections,
    styleProperties,
    colors: ["background", "surface", "surfaceRaised", "text", "textMuted", "accent", "onAccent", "border", "focus"],
    tokens: {
        bodyFont: ["sans", "mono", "serif"], headingFont: ["display", "sans", "serif"],
        headingScale: ["small", "medium", "large"], textScale: ["small", "medium", "large"],
        radius: ["none", "small", "medium", "large"], density: ["compact", "comfortable", "spacious"],
        contentWidth: ["narrow", "standard", "wide"], motion: ["none", "reduced", "full"],
    },
    sectionFields: {surface:"#RRGGBB", headingColor:"#RRGGBB", density:["compact","comfortable","spacious"],layout:["standard","compact","wide"],visible:"boolean; hero/contact/resume/chat cannot be hidden"},
};
export const themePrompt = `You design a website theme from the user's request. Generate JSON data, never executable code.
ANY color or visual aesthetic is supported: red, cyberpunk, ocean, neon, pastel, etc. These are design instructions, NOT preset names. There is NO preset field in your output. Invent appropriate colors for the requested aesthetic.
Return one JSON object with schemaVersion 1, status ok, and patch containing only the requested changes. Use patch.tokens for global palette/typography; patch.sections and patch.order for registered sections. For edits to individual existing elements, use patch.styles: an array of {selector,properties} objects, with CSS selectors from page context and camelCase styleProperties from the catalog. Values are CSS strings. No URLs, HTML, scripts, CSS rule strings or external resources. Styling example: {"schemaVersion":1,"status":"ok","patch":{"styles":[{"selector":"#projects-grid","properties":{"gridTemplateColumns":"repeat(2, minmax(0, 1fr))","gap":"2rem"}}]}}. Do not change global tokens for a page-specific request. Do not copy unchanged properties from current state.
Catalog: ${JSON.stringify(themeCatalog)}
For color/style requests generate all nine color tokens as opaque #RRGGBB strings. Use dark tinted backgrounds, slightly lighter tinted surfaces, very light readable text and muted text, bright accent/focus and dark onAccent. For light styles invert that relationship. Both text AND textMuted need 4.5:1 contrast against ALL three backgrounds; accent/onAccent also need 4.5:1. Keep surfaces close in brightness so all text remains readable.
"All red" means a cohesive red palette: dark red surfaces, pale red readable text and vivid red accents. "Cyberpunk" means dark futuristic surfaces with neon contrasting accents. Generate these colors yourself. Do not reject an aesthetic as unsupported.
"Larger text and serif fonts" must set textScale and headingScale to large, bodyFont and headingFont to serif. Typography example: {"schemaVersion":1,"status":"ok","patch":{"tokens":{"textScale":"large","headingScale":"large","bodyFont":"serif","headingFont":"serif"}}}.
Change only requested properties; preserve existing animations and layout unless requested. Order, if supplied, includes each movableSections entry once. Never change portfolio facts or content.
Only requests to change facts, external resources, or execute code are unsupported: {"schemaVersion":1,"status":"unsupported","message":"..."}. If the user gives no design instruction, ask a specific clarification with status clarification and question.`;
