import { endpoint, preflight } from "@/lib/server/api";
import { mailSchema, sendMail } from "@/lib/server/mail";
export const runtime = "nodejs";
export const maxDuration = 40;
export const OPTIONS = preflight;
export const POST = endpoint("send-email", mailSchema, (body, req) => sendMail(body, req.headers.get("Idempotency-Key")), 3);
