"use client";
import { useRef } from "react";
/** Retries of the same draft reuse the same server idempotency reservation. */
export function useSendKey() { const ref = useRef({ draft: "", key: "" }); return (draft: unknown) => { const serialized = JSON.stringify(draft); if (ref.current.draft !== serialized)
    ref.current = { draft: serialized, key: crypto.randomUUID() }; return ref.current.key; }; }
