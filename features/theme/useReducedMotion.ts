"use client";
import { useEffect, useState } from "react";
import { useTheme } from "./ThemeProvider";
/** System preference always takes precedence over a theme's animation setting. */
export function useReducedMotion() {
    const { theme } = useTheme();
    const [system, setSystem] = useState(true);
    useEffect(() => {
        const media = window.matchMedia("(prefers-reduced-motion: reduce)");
        const update = () => setSystem(media.matches);
        update();
        media.addEventListener("change", update);
        return () => media.removeEventListener("change", update);
    }, []);
    return system || theme.tokens.motion !== "full";
}
