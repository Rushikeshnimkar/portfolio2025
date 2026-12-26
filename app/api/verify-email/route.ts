import { z } from "zod";
import { endpoint, preflight } from "@/lib/server/api";
import { verifyAddress } from "@/lib/server/mail";
export const OPTIONS = preflight;
export const POST = endpoint("verify-email", z.object({ email: z.string().trim().email().max(254) }).strict(), ({ email }) => verifyAddress(email), 10);
