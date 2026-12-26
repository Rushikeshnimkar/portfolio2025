import { z } from "zod";
import { endpoint, preflight } from "@/lib/server/api";
import { generateToken } from "@/lib/chat/jwt";
export const OPTIONS = preflight;
export const POST = endpoint("auth", z.object({ type: z.literal("anonymous").optional(), sessionId: z.string().max(100).optional(), userId:z.string().max(100).optional() }).strict(), async body => ({ token: generateToken({ type: "anonymous", sessionId: body.sessionId || crypto.randomUUID(), ...(body.userId ? {userId:body.userId} : {}) }), expiresIn: process.env.JWT_EXPIRY || "1m" }), 20);
