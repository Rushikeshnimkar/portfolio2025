import test from "node:test";
import assert from "node:assert/strict";
import { applyPatch, initialTheme, presets, validateTheme } from "../features/theme/engine";
import { parseStrictJson } from "../lib/strict-json";
import { extractSkillsFromText, analyzeSkills } from "../lib/chat/skill-matcher";
import { detectQueryType } from "../lib/chat/intent-detector";
import { generateStructuredResponse } from "../lib/chat/response-generator";
import { mailOptions, mailSchema } from "../lib/server/mail";
import { endpoint } from "../lib/server/api";
import { z } from "zod";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ContactCard } from "../components/tools/ai-chat-cards/ContactCard";
import { limitRequest } from "../lib/server/store";
import nodemailer from "nodemailer";
import { sendMail } from "../lib/server/mail";
import { mock } from "node:test";
import { complete } from "../lib/server/openrouter";
import { isThemeRequest } from "../features/theme/request";
import { normalizeGeneratedPatch } from "../features/theme/generated-patch";
import {styleRuleSchema,compileStyleRules} from "../features/theme/styles";
test("page-specific style edits persist and reject injected code or external resources",()=>{
    const rule=styleRuleSchema.parse({selector:"#projects-grid",properties:{gridTemplateColumns:"repeat(2, minmax(0, 1fr))",gap:"2rem"}});
    const state=applyPatch(initialTheme(),{styles:[rule]});
    const restored=validateTheme(JSON.parse(JSON.stringify(state)));
    assert.match(compileStyleRules(restored.styles||[]),/grid-template-columns:repeat\(2/);
    assert.throws(()=>styleRuleSchema.parse({selector:"body}script{",properties:{color:"red"}}));
    assert.throws(()=>styleRuleSchema.parse({selector:"body",properties:{backgroundImage:"url(https://example.com)"}}));
    assert.throws(()=>styleRuleSchema.parse({selector:"body",properties:{color:"red;display:none"}}));
});
test("legacy AI mail payloads retain their reply address without adding UI fields",()=>{
    const mail=mailSchema.parse({content:"Hello, please reply to visitor@example.com",prompt:"A job offer"});
    assert.equal(mail.senderEmail,"visitor@example.com");
    assert.equal(mail.senderName,"Portfolio visitor");
});
test("generated palette contrast is corrected without replacing its chosen background", () => {
    const current = initialTheme();
    const patch = normalizeGeneratedPatch(current, {tokens:{background:"#0a0a1a",surface:"#121226",surfaceRaised:"#1a1a3a",textMuted:"#6a7a9a",accent:"#00fffd"}});
    const next = applyPatch(current, patch);
    assert.equal(next.tokens.background,"#0a0a1a");
    assert.equal(next.tokens.accent,"#00fffd");
    assert.notEqual(next.tokens.textMuted,"#6a7a9a");
});
test("styling retries without a Theme prefix still reach the theme handler", () => {
    for (const prompt of ["Theme: ocean colors", "change the background to blue", "make the theme light", "set the font to serif"])
        assert.equal(isThemeRequest(prompt), true, prompt);
    for (const prompt of ["Tell me about your React projects", "What skills do you use?", "What is your favorite color?"])
        assert.equal(isThemeRequest(prompt), false, prompt);
});
test("temporary theme provider failures retry the same model once", async () => {
    const previousKey = process.env.OPENROUTER_API_KEY;
    process.env.OPENROUTER_API_KEY = "test-only";
    const bodies: {model:string}[] = [];
    const fetchMock = mock.method(globalThis, "fetch", async (_url: unknown, init: RequestInit) => {
        bodies.push(JSON.parse(String(init.body)));
        return bodies.length === 1 ? new Response(null, {status:503})
            : Response.json({choices:[{message:{content:'{"schemaVersion":1,"status":"ok","patch":{"preset":"ocean"}}'}}]});
    });
    try {
        const result = await complete([{role:"user",content:"ocean colors"}], {retries:1, reasoning:false});
        assert.ok(result.includes('"preset":"ocean"'));
        assert.equal(bodies.length, 2);
        assert.equal(bodies[0].model, bodies[1].model);
    } finally {
        fetchMock.mock.restore();
        if (previousKey === undefined) delete process.env.OPENROUTER_API_KEY;
        else process.env.OPENROUTER_API_KEY = previousKey;
    }
});
test("unavailable AI models report the provider failure without switching models", async () => {
    const previousKey = process.env.OPENROUTER_API_KEY;
    process.env.OPENROUTER_API_KEY = "test-only";
    const fetchMock = mock.method(globalThis, "fetch", async () => new Response(JSON.stringify({error:{code:404}}), {status:404}));
    try {
        await assert.rejects(complete([{role:"user",content:"Hi"}]), /configured AI model is currently unavailable/);
        assert.equal(fetchMock.mock.callCount(), 1);
    } finally {
        fetchMock.mock.restore();
        if (previousKey === undefined) delete process.env.OPENROUTER_API_KEY;
        else process.env.OPENROUTER_API_KEY = previousKey;
    }
});
test("all presets pass contrast validation", () => {
    for (const preset of Object.keys(presets))
        assert.doesNotThrow(() => applyPatch(initialTheme(), { preset }));
});
test("theme rejects code, unknown fields, unsafe colors, unreadable text and hidden core UI", () => {
    for (const patch of [{ code: "alert(1)" }, { tokens: { accent: "url(javascript:x)" } }, { tokens: { text: "#05060a" } }, { sections: { contact: { visible: false } } }, { order: ["about", "about", "skills", "projects", "github"] }]) {
        assert.throws(() => applyPatch(initialTheme(), patch));
    }
});
test("successive patches persist as a complete state without changing the original", () => {
    const first = initialTheme();
    const second = applyPatch(first, { tokens: { radius: "large" }, sections: { skills: { layout: "wide" } } });
    const third = applyPatch(second, { tokens: { density: "compact" } });
    const restored = validateTheme(JSON.parse(JSON.stringify(third)));
    assert.equal(restored.tokens.radius, "large");
    assert.equal(restored.sections.skills?.layout, "wide");
    assert.equal(restored.revision, 2);
    assert.equal(first.tokens.radius, "medium");
});
test("duplicate JSON keys and executable wrappers are rejected", () => {
    assert.throws(() => parseStrictJson('{"tokens":{"accent":"#ffffff","accent":"#000000"}}'));
    assert.throws(() => parseStrictJson('```json\n{}\n```'));
    assert.deepEqual(parseStrictJson('{"tokens":{"radius":"large"}}'), { tokens: { radius: "large" } });
});
test("skill matching handles case, punctuation, aliases and deduplication", () => {
    assert.deepEqual(extractSkillsFromText("REACT react.js React, TypeScript; node.js"), ["React", "TypeScript", "Node.js"]);
    assert.deepEqual(extractSkillsFromText("ongoing cargo reaction"), []);
    assert.equal(analyzeSkills("React Kubernetes").matchPercentage, 50);
    assert.deepEqual(extractSkillsFromText("Uses React. Also Node.js."), ["React", "Node.js"]);
});
test("experience intent and partial contacts have valid cards", () => {
    assert.equal(detectQueryType("Tell me about your work experience"), "experience");
    for (const kind of ["experience", "education", "awards", "phone_contact", "location_contact", "email_contact"]) {
        assert.ok(generateStructuredResponse(kind), kind);
    }
});
test("partial contact cards never emit an undefined email link", () => {
    for (const contact of [{ phone: "12345" }, { location: "India" }, { github: "https://github.com/example" }]) {
        const html = renderToStaticMarkup(createElement(ContactCard, { contact }));
        assert.ok(!html.includes("mailto:undefined"));
        assert.ok(!html.includes("mailto:"));
    }
});
test("rate limiting blocks a request over its quota", async () => {
    const key = "test-" + crypto.randomUUID();
    await limitRequest(key, 1);
    await assert.rejects(limitRequest(key, 1), /Too many requests/);
});
test("mail retries reuse the receipt and changed drafts cannot reuse a send key", async () => {
    const names = ["EMAIL_USER", "EMAIL_APP_PASSWORD", "ABSTRACT_API_KEY", "UPSTASH_REDIS_REST_URL", "UPSTASH_REDIS_REST_TOKEN"];
    const before = names.map(name => process.env[name]);
    process.env.EMAIL_USER = "owner@example.com";
    process.env.EMAIL_APP_PASSWORD = "test-only";
    process.env.ABSTRACT_API_KEY = "";
    process.env.UPSTASH_REDIS_REST_URL = "";
    process.env.UPSTASH_REDIS_REST_TOKEN = "";
    let sends = 0;
    const transport = mock.method(nodemailer, "createTransport", () => ({ sendMail: async () => { sends++; return { messageId: "test-receipt" }; }, close: () => { } }));
    try {
        const draft = mailSchema.parse({ senderName: "Visitor", senderEmail: "visitor@example.com", content: "Hello" });
        const key = crypto.randomUUID();
        assert.deepEqual(await sendMail(draft, key), await sendMail(draft, key));
        assert.equal(sends, 1);
        await assert.rejects(sendMail({ ...draft, content: "Changed" }, key), /different draft/);
        assert.equal(sends, 1);
    }
    finally {
        transport.mock.restore();
        names.forEach((name, index) => { if (before[index] === undefined)
            delete process.env[name];
        else
            process.env[name] = before[index]; });
    }
});
test("mail escapes visitor markup and preserves the explicit reply address", () => {
    const input = mailSchema.parse({ senderName: '<img src=x>', senderEmail: 'visitor@example.com', content: '<script>alert(1)</script>', subject: 'Hello' });
    const mail = mailOptions(input, "owner@example.com");
    assert.equal(mail.replyTo, "visitor@example.com");
    assert.equal(mail.from.address, "owner@example.com");
    assert.ok(!mail.html.includes("<script>"));
    assert.ok(mail.html.includes("&lt;script&gt;"));
    assert.equal(mailSchema.safeParse({ ...input, senderEmail: "invalid" }).success, false);
});
test("API rejects foreign origins, invalid input and large bodies before providers", async () => {
    let calls = 0;
    const handler = endpoint("regression", z.object({ prompt: z.string().max(20) }).strict(), async () => { calls++; return { ok: true }; });
    const request = (body: string, origin = "https://www.rushikeshnimkar.com") => new Request("https://www.rushikeshnimkar.com/api/test", { method: "POST", headers: { origin, "Content-Type": "application/json" }, body });
    assert.equal((await handler(request('{"prompt":"Hi"}', "https://evil.example"))).status, 403);
    assert.equal((await handler(request('{"prompt":123}'))).status, 400);
    assert.equal((await handler(request(JSON.stringify({ prompt: "x".repeat(40000) })))).status, 413);
    assert.equal(calls, 0);
    const good = await handler(request('{"prompt":"Hi"}'));
    assert.equal(good.status, 200);
    assert.equal(good.headers.get("Access-Control-Allow-Origin"), "https://www.rushikeshnimkar.com");
});
