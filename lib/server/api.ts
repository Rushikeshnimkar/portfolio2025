import { NextResponse } from "next/server";
import { z } from "zod";
import { createHash } from "node:crypto";
import { limitRequest } from "./store";
export class ApiError extends Error {
    constructor(public status: number, message: string) { super(message); }
}
export function allowedOrigin(origin: string | null) {
    if (!origin) return false;
    if (process.env.NODE_ENV !== "production" && /^http:\/\/(localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/.test(origin)) return true;
    return ["https://www.rushikeshnimkar.com", "https://rushikeshnimkar.com", ...(process.env.ALLOWED_ORIGINS?.split(",").map(value=>value.trim())||[])].includes(origin);
}
function cors(req: Request, res: Response) { const origin = req.headers.get("origin"); if (allowedOrigin(origin))
    res.headers.set("Access-Control-Allow-Origin", origin!); res.headers.set("Vary", "Origin"); res.headers.set("Access-Control-Allow-Methods", "POST, OPTIONS"); res.headers.set("Access-Control-Allow-Headers", "Content-Type, Authorization, Idempotency-Key"); res.headers.set("Cache-Control", "no-store"); return res; }
export function preflight(req: Request) { return cors(req, new Response(null, { status: allowedOrigin(req.headers.get("origin")) ? 204 : 403 })); }
async function readBody(req: Request) { const reader = req.body?.getReader(); if (!reader)
    throw new ApiError(400, "JSON body required"); const parts: Uint8Array[] = []; let size = 0; while (true) {
    const { value, done } = await reader.read();
    if (done)
        break;
    size += value.length;
    if (size > 32768) {
        await reader.cancel();
        throw new ApiError(413, "Request is too large");
    }
    parts.push(value);
} try {
    return JSON.parse(Buffer.concat(parts).toString("utf8"));
}
catch {
    throw new ApiError(400, "Invalid JSON");
} }
export function endpoint<S extends z.ZodTypeAny>(name: string, schema: S, handler: (body: z.output<S>, req: Request) => Promise<unknown>, limit = 12) {
    return async (req: Request) => {
        const requestId = crypto.randomUUID();
        let res: Response;
        try {
            if (!allowedOrigin(req.headers.get("origin")))
                throw new ApiError(403, "Origin not allowed");
            if (!req.headers.get("content-type")?.includes("application/json"))
                throw new ApiError(415, "Use application/json");
            const parsed = schema.safeParse(await readBody(req));
            if (!parsed.success)
                throw new ApiError(400, parsed.error.issues.map(i => `${i.path.join(".")}: ${i.message}`).join("; ").slice(0, 600));
            // Only Vercel's overwritten forwarding header is trusted. Other hosts share a conservative bucket.
            const identity = process.env.VERCEL ? req.headers.get("x-vercel-forwarded-for") || "shared" : "shared";
            const key = createHash("sha256").update(identity).digest("hex");
            await limitRequest(`${name}:${key}`, limit);
            await limitRequest(`global:${name}`, name === "send-email" ? 20 : 100);
            res = NextResponse.json(await handler(parsed.data, req));
        }
        catch (error) {
            const status = error instanceof ApiError ? error.status : 503;
            const message = error instanceof ApiError ? error.message : "Service temporarily unavailable. Please try again.";
            if (!(error instanceof ApiError))
                console.error(`[${requestId}] ${name} failed`, error instanceof Error ? error.name : "Unknown error");
            res = NextResponse.json({ error: message, requestId }, { status });
            if (status === 429)
                res.headers.set("Retry-After", "60");
        }
        res.headers.set("X-Request-Id", requestId);
        return cors(req, res);
    };
}
