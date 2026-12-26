import { z } from "zod";
import { ApiError } from "./api";

export type ModelMessage = { role: "system" | "user" | "assistant"; content: string };
const resultSchema = z.object({ choices: z.array(z.object({ message: z.object({ content: z.string().min(1).max(24000) }) })).min(1) });

export async function complete(messages: ModelMessage[], options: {
    model?: string;
    maxTokens?: number;
    reasoning?: boolean;
    timeoutMs?: number;
    retries?: number;
    json?: boolean;
} = {}) {
    if (!process.env.OPENROUTER_API_KEY) throw new ApiError(503, "AI service is not configured.");
    const attempts = 1 + Math.min(1, Math.max(0, options.retries || 0));
    for (let attempt = 0; attempt < attempts; attempt++) {
        let response: Response;
        try {
            response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
                    "Content-Type": "application/json",
                    "HTTP-Referer": "https://www.rushikeshnimkar.com",
                },
                body: JSON.stringify({
                    model: options.model || process.env.OPENROUTER_MODEL || "particle-ai/particle-1:free",
                    messages, temperature: 0.2, max_tokens: options.maxTokens || 10000,
                    reasoning: { enabled: options.reasoning ?? false },
                    ...(options.json ? { response_format: { type: "json_object" } } : {}),
                }),
                signal: AbortSignal.timeout(options.timeoutMs || 25000),
            });
        } catch (error) {
            if (attempt + 1 < attempts) continue;
            const timeout = error instanceof Error && ["TimeoutError", "AbortError"].includes(error.name);
            throw new ApiError(timeout ? 504 : 503, timeout
                ? "The AI provider took too long to respond. Please retry your theme request."
                : "Could not reach the AI provider. Please try again shortly.");
        }
        if (!response.ok) {
            if ([502, 503, 504].includes(response.status) && attempt + 1 < attempts) {
                await response.body?.cancel();
                continue;
            }
            if (response.status === 404) throw new ApiError(503, "The configured AI model is currently unavailable from the provider. No alternative model has been selected automatically.");
            if (response.status === 429) throw new ApiError(429, "The AI provider is temporarily rate-limiting requests. Please try again shortly.");
            throw new ApiError(502, "AI provider could not complete this request.");
        }
        const result = resultSchema.safeParse(await response.json());
        if (!result.success) throw new ApiError(502, "AI provider returned an invalid response.");
        return result.data.choices[0].message.content;
    }
    throw new ApiError(503, "The AI provider is temporarily unavailable.");
}
