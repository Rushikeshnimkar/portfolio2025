"use client";
import { cardSchema } from "@/lib/chat/card-schema";
import { useState } from "react";
import { Message } from "./types";
import { useTheme } from "@/features/theme/ThemeProvider";
import { modelResultSchema } from "@/features/theme/schema";
import { isThemeRequest } from "@/features/theme/request";
export const useThemeHandler = useTheme;
async function post(url: string, body: unknown, token?: string) { const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json", ...(token ? { Authorization: "Bearer " + token } : {}) }, body: JSON.stringify(body), signal: AbortSignal.timeout(60000) }); const data = await res.json(); if (!res.ok)
    throw new Error(data.error || "Request failed. Please try again."); return data; }
export function useMessageHandler(theme: ReturnType<typeof useTheme>) {
    const [messages, setMessages] = useState<Message[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");
    const processThemeRequest = async (prompt: string) => { setIsLoading(true); setError(""); const ticket = theme.beginRequest(); try {
        const pageStructure=Array.from(document.querySelectorAll("main [id], nav [id], [data-theme-id]")).map(element=>`${element.tagName.toLowerCase()}${element.id?"#"+element.id:""} .${Array.from(element.classList).join(" .")}`).join("\n").slice(0,7000);
        const data = await post("/api/theme", { prompt, currentTheme: ticket.state, baseRevision: ticket.state.revision, pageStructure });
        const result = modelResultSchema.parse({ schemaVersion: data.schemaVersion, status: data.status, ...(data.status === "ok" ? { patch: data.patch } : data.status === "clarification" ? { question: data.question } : { message: data.message }) });
        if (result.status !== "ok")
            return { content: result.status === "clarification" ? result.question : result.message, structuredContent: null };
        theme.applyRequest(result.patch, ticket.generation);
        return { content: "Theme updated.", structuredContent: null };
    }
    finally {
        setIsLoading(false);
    } };
    const processMessage = async (prompt: string) => { setIsLoading(true); setError(""); try {
        const auth = await post("/api/auth", { type: "anonymous" });
        const history = messages.slice(-12).map(({ type, content }) => ({ type, content: content.slice(0, 1000) }));
        const data = await post("/api/chat", { prompt, messages: history }, auth.token);
        return { content: data.response, structuredContent: cardSchema.safeParse(data.structuredContent).success ? cardSchema.parse(data.structuredContent) : null };
    }
    catch (error) {
        setError(error instanceof Error ? error.message : "Request failed");
        throw error;
    }
    finally {
        setIsLoading(false);
    } };
    return { messages, setMessages, isLoading, isSearching: false, error, setError, isThemeRequest, processThemeRequest, processMessage };
}
export function initializeChat(setMessages: (messages: Message[]) => void) { setMessages([{ type: "assistant", content: "Hi! Ask about Rushikesh's projects, skills or experience. Start with Theme: to change the look.", timestamp: new Date() }]); }
