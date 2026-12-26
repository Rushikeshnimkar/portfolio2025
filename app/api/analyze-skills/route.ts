import { z } from "zod";
import { endpoint, preflight } from "@/lib/server/api";
import { analyzeSkills } from "@/lib/chat/skill-matcher";
export const OPTIONS = preflight;
export const POST = endpoint("analyze-skills", z.object({ requirements: z.string().trim().min(1).max(10000) }).strict(), async ({ requirements }) => analyzeSkills(requirements), 30);
