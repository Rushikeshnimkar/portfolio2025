import { ApiError } from "./api";
const local = new Map<string, {
    value: string;
    expires: number;
}>();
/** Optional Redis; the existing deployment also works with bounded process-local storage. */
export async function command(args: (string | number)[]): Promise<unknown> {
    const url = process.env.UPSTASH_REDIS_REST_URL, token = process.env.UPSTASH_REDIS_REST_TOKEN;
    if (url && token) {
        const res = await fetch(url, { method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }, body: JSON.stringify(args), signal: AbortSignal.timeout(5000), cache: "no-store" });
        if (!res.ok)
            throw new ApiError(503, "Request protection is temporarily unavailable.");
        const data = await res.json();
        if (data.error)
            throw new ApiError(503, "Request protection is temporarily unavailable.");
        return data.result;
    }
    for (const [key, item] of local)
        if (item.expires < Date.now())
            local.delete(key);
    const [op, key, value, ...rest] = args;
    const k = String(key);
    const item = local.get(k);
    if (op === "GET")
        return item?.value || null;
    if (op === "SET") {
        if (rest.includes("NX") && item)
            return null;
        const ex = rest.indexOf("EX");
        local.set(k, { value: String(value), expires: Date.now() + Number(ex >= 0 ? rest[ex + 1] : 3600) * 1000 });
        return "OK";
    }
    if (op === "EVAL") {
        const count = Number(item?.value || 0) + 1;
        local.set(k, { value: String(count), expires: item?.expires || Date.now() + 60000 });
        return count;
    }
    throw new Error("Unsupported storage command");
}
export async function limitRequest(key: string, limit: number) {
    if (process.env.UPSTASH_REDIS_REST_URL) {
        const count = Number(await command(["EVAL", "local n=redis.call('INCR',KEYS[1]); if n==1 then redis.call('EXPIRE',KEYS[1],60) end; return n", 1, `limit:${key}`]));
        if (count > limit)
            throw new ApiError(429, "Too many requests. Please wait a minute.");
    }
    else {
        const count = Number(await command(["EVAL", `limit:${key}`]));
        if (count > limit)
            throw new ApiError(429, "Too many requests. Please wait a minute.");
    }
}
