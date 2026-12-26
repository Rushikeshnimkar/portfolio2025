import { z } from "zod";
import { endpoint, preflight } from "@/lib/server/api";
import { complete } from "@/lib/server/openrouter";
export const runtime = "nodejs";
export const maxDuration = 30;
export const OPTIONS = preflight;
export const POST = endpoint("generate-email", z.object({ prompt: z.string().trim().min(1).max(4000) }).strict(), async ({ prompt }) => ({ generatedContent: await complete([{ role: "system", content: "You are an AI assistant helping a visitor draft an email to Rushikesh Nimkar. Write from the visitor's perspective, addressed to Rushikesh or Mr. Nimkar. Use the user's prompt to determine the intent. Maintain a professional and polite tone. Include the user's name/details if supplied; otherwise use placeholders such as [Your Name]. Format properly with a clear subject line if applicable and body. Do not invent contact details. Do not include explanations, just the email content." }, { role: "user", content: prompt }], { maxTokens: 10000, reasoning:false }) }));
