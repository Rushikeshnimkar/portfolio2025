/** Route explicit styling commands without treating portfolio questions as theme requests. */
export function isThemeRequest(text: string): boolean {
    const value = text.trim();
    return /^theme\s*:/i.test(value)
        || /\b(?:change|set|switch|make|update|apply|use)\b.{0,70}\b(?:theme|background|colors?|colours?|fonts?|spacing|border radius|grid|columns?|rounding|layout)\b/i.test(value)
        || /\b(?:change|set|switch|update)\b.{0,30}\b(?:theme|background|colors?|colours?)\b/i.test(value);
}
