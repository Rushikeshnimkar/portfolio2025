import { z } from "zod";
import nodemailer from "nodemailer";
import { createHash } from "node:crypto";
import { ApiError } from "./api";
import { command } from "./store";
const addressInContent=(content:string)=>content.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/)?.[0];
export const mailSchema = z.object({ senderName: z.string().trim().min(1).max(120).default("Portfolio visitor"), senderEmail: z.string().trim().email().max(254).optional(), subject: z.string().trim().max(180).default("Portfolio message"), content: z.string().trim().min(1).max(12000), prompt: z.string().max(4000).optional() }).strict()
    .refine(value=>!!(value.senderEmail||addressInContent(value.content)),"Include a reply email address in the message or senderEmail field")
    .transform(value=>({...value,senderEmail:value.senderEmail||addressInContent(value.content)!}));
export type MailInput = z.infer<typeof mailSchema>;
export const escapeHtml = (value: string) => value.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
export function mailOptions(input: MailInput, owner: string) { return { from: { name: input.senderName, address: owner }, to: owner, replyTo: input.senderEmail, subject: input.subject || "Portfolio message", text: input.content, html: `<p>From: ${escapeHtml(input.senderName)} (${escapeHtml(input.senderEmail)})</p><p>${escapeHtml(input.content).replace(/\n/g, "<br>")}</p>` }; }
export async function verifyAddress(email: string) {
    if (!process.env.ABSTRACT_API_KEY || process.env.ABSTRACT_API_KEY === "your abstract api key")
        return { isValid: true, status: "format-only" };
    try {
        const url = new URL("https://emailvalidation.abstractapi.com/v1/");
        url.searchParams.set("api_key", process.env.ABSTRACT_API_KEY);
        url.searchParams.set("email", email);
        const res = await fetch(url, { signal: AbortSignal.timeout(6000), cache: "no-store" });
        if (!res.ok)
            throw new Error();
        const data = await res.json();
        const valid = data.is_valid_format?.value !== false && data.deliverability !== "UNDELIVERABLE" && !data.is_disposable_email?.value;
        return { isValid: valid, status: valid ? "deliverable" : "undeliverable" };
    }
    catch {
        return { isValid: true, status: "verification-unavailable" };
    }
}
export async function sendMail(input: MailInput, requestKey: string | null) {
    if (!process.env.EMAIL_USER || !process.env.EMAIL_APP_PASSWORD)
        throw new ApiError(503, "Email service is not configured.");
    requestKey ||= crypto.randomUUID();
    if (!z.string().uuid().safeParse(requestKey).success)
        throw new ApiError(400, "A valid Idempotency-Key is required.");
    const hash = createHash("sha256").update(JSON.stringify(input)).digest("hex");
    const key = `mail:${requestKey}`;
    const previous = await command(["GET", key]);
    if (previous) {
        const state = JSON.parse(String(previous));
        if (state.hash !== hash)
            throw new ApiError(409, "This send key belongs to a different draft.");
        if (state.status === "sent")
            return { message: "Email submitted successfully", id: state.id };
        throw new ApiError(409, "This message is pending or its delivery is uncertain. Please check before sending again.");
    }
    const verification = await verifyAddress(input.senderEmail);
    if (!verification.isValid)
        throw new ApiError(400, "Email address is undeliverable.");
    const reserved = await command(["SET", key, JSON.stringify({ hash, status: "pending" }), "NX", "EX", 86400]);
    if (!reserved)
        throw new ApiError(409, "This message is already being processed.");
    const transport = nodemailer.createTransport({ host: "smtp.gmail.com", port: 465, secure: true, auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_APP_PASSWORD }, connectionTimeout: 10000, greetingTimeout: 10000, socketTimeout: 20000 });
    try {
        const info = await transport.sendMail(mailOptions(input, process.env.EMAIL_USER));
        await command(["SET", key, JSON.stringify({ hash, status: "sent", id: info.messageId }), "EX", 86400]);
        return { message: "Email submitted successfully", id: info.messageId };
    }
    catch {
        throw new ApiError(503, "Delivery could not be confirmed. Retrying this same draft will not send it twice; please use your mail app if needed.");
    }
    finally {
        transport.close();
    }
}
