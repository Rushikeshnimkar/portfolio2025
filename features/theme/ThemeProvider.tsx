"use client";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { applyPatch, compileTokens, describePatch, initialTheme, validateTheme } from "./engine";
import { Target, ThemeState, patchSchema } from "./schema";
import { compileStyleRules } from "./styles";
// Earlier refactor versions could persist colors that were not part of the original design.
const KEY = "portfolio-theme-v3";
function useThemeState() {
    const [committed, setCommitted] = useState(initialTheme);
    const [preview, setPreview] = useState<ThemeState | null>(null);
    const [summary, setSummary] = useState("");
    const [notice, setNotice] = useState("");
    const history = useRef<ThemeState[]>([]);
    const current = useRef(committed);
    current.current = committed;
    const generation = useRef(0);
    const save = useCallback((next: ThemeState) => { generation.current++; current.current = next; setCommitted(next); setPreview(null); try {
        localStorage.setItem(KEY, JSON.stringify(next));
    }
    catch {
        setNotice("Theme applied for this visit. Browser storage is unavailable.");
    } }, []);
    useEffect(() => {
        try {
            const raw = localStorage.getItem(KEY);
            if (raw) {
                const saved = validateTheme(JSON.parse(raw));
                current.current = saved;
                setCommitted(saved);
            }
            localStorage.removeItem("websiteThemeChanges");
            localStorage.removeItem("hasThemeChanges");
        }
        catch {
            setNotice("Saved theme could not be loaded. Using the default theme.");
        }
        const sync = (event: StorageEvent) => { if (event.key !== KEY)
            return; try {
            const next = event.newValue ? validateTheme(JSON.parse(event.newValue)) : initialTheme();
            generation.current++;
            current.current = next;
            setCommitted(next);
            setPreview(null);
            history.current = [];
        }
        catch {
            setNotice("Ignored an invalid theme from another tab.");
        } };
        window.addEventListener("storage", sync);
        return () => window.removeEventListener("storage", sync);
    }, []);
    const shown = preview || committed;
    useEffect(()=>{
        if(!shown.styles?.length)return;
        const stylesheet=document.createElement("style");
        stylesheet.dataset.portfolioTheme="requested";
        stylesheet.textContent=compileStyleRules(shown.styles);
        document.head.appendChild(stylesheet);
        return()=>stylesheet.remove();
    },[shown.styles]);
    useEffect(() => {
        const root = document.documentElement;
        const custom = JSON.stringify(shown.tokens) !== JSON.stringify(initialTheme().tokens)
            || Object.keys(shown.sections).length > 0;
        const variables = compileTokens(shown.tokens);
        for (const [key, value] of Object.entries(variables)) {
            if (custom) root.style.setProperty(key, value);
            else root.style.removeProperty(key);
        }
        root.dataset.themeMotion = shown.tokens.motion;
        root.dataset.customTheme = String(custom);
        return () => {
            for (const key of Object.keys(variables)) root.style.removeProperty(key);
            delete root.dataset.themeMotion;
            delete root.dataset.customTheme;
        };
    }, [shown]);
    const beginRequest = useCallback(() => ({ generation: ++generation.current, state: current.current }), []);
    const stage = useCallback((patch: unknown, ticket?: number) => { if (ticket !== undefined && ticket !== generation.current)
        throw new Error("Theme changed while this request was running. Please try again."); const valid = patchSchema.parse(patch); const next = applyPatch(current.current, valid); generation.current++; setPreview(next); setSummary(describePatch(valid)); }, []);
    const applyRequest = (patch: unknown, ticket: number) => {
        if (ticket !== generation.current) throw new Error("Theme changed while this request was running. Please try again.");
        const next = applyPatch(current.current, patch);
        for(const rule of next.styles||[]){
            if(!document.querySelector(rule.selector))throw new Error(`The target ${rule.selector} is not on this page. Open that page and retry.`);
            for(const [key,value] of Object.entries(rule.properties)){
                const property=key.replace(/[A-Z]/g,letter=>"-"+letter.toLowerCase());
                if(!CSS.supports(property,value))throw new Error(`The generated ${property} value is not supported by this browser. Please retry.`);
            }
        }
        history.current = [...history.current.slice(-19), current.current];
        save(next);
    };
    const apply = () => { if (!preview)
        return; history.current = [...history.current.slice(-19), committed]; save(preview); };
    const cancel = () => { generation.current++; setPreview(null); };
    const reset = () => { history.current = [...history.current.slice(-19), committed]; save({ ...initialTheme(), revision: committed.revision + 1 }); };
    const undo = () => { const prior = history.current.pop(); if (prior)
        save({ ...prior, revision: committed.revision + 1 }); };
    return { theme: shown, committed, preview, summary, notice, stage, applyRequest, apply, cancel, reset, undo, canUndo: history.current.length > 0, beginRequest };
}
const Context = createContext<ReturnType<typeof useThemeState> | null>(null);
export function ThemeProvider({ children }: {
    children: ReactNode;
}) { const value = useThemeState(); return <Context.Provider value={value}>{children}</Context.Provider>; }
export function useTheme() { const value = useContext(Context); if (!value)
    throw new Error("ThemeProvider is required"); return value; }
export function ThemeScope({ id, children }: {
    id: Target;
    children: ReactNode;
}) { const { theme } = useTheme(); const scope = theme.sections[id]; const style: CSSProperties = {}; if (scope?.surface)
    Object.assign(style, { "--ocean-deep": scope.surface, "--ocean-deep-rgb": scope.surface.slice(1).match(/../g)!.map(x => parseInt(x, 16)).join(" "), backgroundColor: scope.surface }); if (scope?.headingColor)
    Object.assign(style, { "--scope-heading": scope.headingColor }); return <div data-theme-id={id} data-density={scope?.density} data-layout={scope?.layout} hidden={scope?.visible === false} style={style}>{children}</div>; }
