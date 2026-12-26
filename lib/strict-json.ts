/** Reject duplicate object keys before JSON.parse discards them. */
export function parseStrictJson(text: string): unknown {
    if (text.length > 24000)
        throw new Error("JSON response is too large");
    const tokens = text.match(/"(?:\\.|[^"\\])*"|[{}\[\]:,]|[^\s{}\[\]:,]+/g) || [];
    const stack: (Set<string> | null)[] = [];
    for (let i = 0; i < tokens.length; i++) {
        const t = tokens[i];
        if (t === "{")
            stack.push(new Set());
        else if (t === "[")
            stack.push(null);
        else if (t === "}" || t === "]")
            stack.pop();
        else if (t.startsWith('"') && tokens[i + 1] === ":") {
            const key = JSON.parse(t);
            const keys = stack.at(-1);
            if (keys?.has(key))
                throw new Error("Duplicate JSON key");
            keys?.add(key);
        }
    }
    return JSON.parse(text);
}
