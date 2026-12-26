import { z } from "zod";
import { endpoint, preflight, ApiError } from "@/lib/server/api";
import { verifyToken } from "@/lib/chat/jwt";
import { ChatWorkflow } from "@/lib/chat/workflow";
import { needsWebSearch } from "@/lib/chat/intent-detector";
const history = z.array(z.object({ type: z.enum(["user", "assistant"]), content: z.string().max(6000), timestamp: z.string().optional(), structuredContent: z.unknown().optional() }).strict()).max(20).refine(v => v.reduce((n, m) => n + m.content.length, 0) <= 16000, "Chat history is too long");
export const maxDuration = 60;
export const OPTIONS = preflight;
export const POST = endpoint("chat", z.object({ prompt: z.string().trim().min(1).max(2000), messages: history.default([]), structuredResponse: z.boolean().optional() }).strict(), async (body, req) => {
    const token = req.headers.get("authorization")?.replace(/^Bearer /, "");
    if (!token || !verifyToken(token).valid)
        throw new ApiError(401, "Authentication required");
    const result = await new ChatWorkflow(needsWebSearch(body.prompt)).processMessage(body.prompt, body.messages);
    return { response: result.content, structuredContent: result.structuredContent, hasStructuredData: !!result.structuredContent, isSearchPerformed: result.isSearchPerformed || false };
});
