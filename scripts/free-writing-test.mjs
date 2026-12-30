import assert from "node:assert/strict";
import fs from "node:fs/promises";
import ts from "typescript";
import { PGlite } from "@electric-sql/pglite";

const url = text => `data:text/javascript;base64,${Buffer.from(text).toString("base64")}`;
const compile = async path => ts.transpileModule(await fs.readFile(path, "utf8"), {
  compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
}).outputText;
const helpersUrl = url(await compile("lib/free-writing.ts"));
const { validateParagraph, validateReview, inlineChanges, writingPrompts } = await import(helpersUrl);
assert.ok(writingPrompts, "Free writing offers optional starter questions");
const { languages } = await import(url(await compile("lib/practice.ts")));
for (const language of languages) {
  const prompts = writingPrompts[language];
  assert.ok(prompts.length >= 16, `${language} has varied questions to cycle through`);
  assert.equal(new Set(prompts.map(prompt => prompt.question)).size, prompts.length);
  for (const prompt of prompts) {
    assert.ok(prompt.question.trim() && prompt.english.trim());
    assert.ok(prompt.question.endsWith("?") && prompt.english.endsWith("?"));
    if (language === "chinese") assert.ok(!/\p{Script=Han}/u.test(prompt.question));
  }
  assert.ok(prompts.some(prompt => /learn/i.test(prompt.english)));
  assert.ok(prompts.some(prompt => /day/i.test(prompt.english)));
}
assert.deepEqual(writingPrompts.german.map(prompt => prompt.english), writingPrompts.chinese.map(prompt => prompt.english), "Every starter is available in both languages");
assert.equal(validateParagraph("  "), false);
assert.equal(validateParagraph(null), false);
assert.equal(validateParagraph("a".repeat(6001)), false);
assert.equal(validateParagraph("Ich habe ein Idee.\n\nIch will schreiben."), true);
const original = "Ich habe ein Idee.\n\nIch will schreiben.";
const review = { lines: [
  { original: "Ich habe ein Idee.", corrected: "Ich habe eine Idee.", explanation: "Idee is feminine: eine Idee." },
  { original: "", corrected: "", explanation: "" },
  { original: "Ich will schreiben.", corrected: "Ich will schreiben.", explanation: "This already works." },
] };
assert.equal(validateReview(original, review), true);
for (const bad of [null, {}, { lines: [] }, { lines: review.lines.slice(1) },
  { lines: review.lines.map(line => ({ ...line, original: "invented" })) },
  { lines: review.lines.map(line => ({ ...line, corrected: "" })) },
  { lines: review.lines.map(line => ({ ...line, corrected: "new\nline" })) },
  { lines: review.lines.map(line => ({ ...line, corrected: "x".repeat(12001) })) },
  { lines: review.lines.map(line => ({ ...line, explanation: 4 })) }]) {
  assert.equal(validateReview(original, bad), false);
}
for (const [before, after] of [["Ich habe ein Idee.", "Ich habe eine Idee."], ["", "Hallo"], ["Hallo", ""],
  ["Ich gehe. Ich gehe.", "Ich gehe. Du gehst."], ["Grüße!\t", "Grüße!\t"], ["a ".repeat(1300), "b ".repeat(1300)]]) {
  const changes = inlineChanges(before, after);
  assert.equal(changes.filter(c => c.kind !== "insert").map(c => c.text).join(""), before);
  assert.equal(changes.filter(c => c.kind !== "delete").map(c => c.text).join(""), after);
}
assert.ok(inlineChanges("ein Kaffee", "einen Kaffee").some(c => c.kind === "insert" && c.text.includes("einen")));

// Exercise the real route with a deterministic provider, including invalid AI output.
let calls = 0;
let aiResult = review;
let aiError = null;
let aiRequest;
const providerUrl = url(`export class GoogleGenAI { models = { generateContent: async (request) => globalThis.__freeWritingAI(request) }; }
export const Type = { OBJECT: 'OBJECT', ARRAY: 'ARRAY', STRING: 'STRING' };
export const ThinkingLevel = { MINIMAL: 'MINIMAL' };`);
globalThis.__freeWritingAI = request => { calls++; aiRequest = request; if (aiError) throw aiError; return { text: JSON.stringify(aiResult) }; };
const responseUrl = url("export const NextResponse = { json: (data, options) => Response.json(data, options) };");
let route = await compile("app/api/free-write/route.ts");
route = route.replaceAll('"@google/genai"', JSON.stringify(providerUrl))
  .replaceAll('"next/server"', JSON.stringify(responseUrl))
  .replaceAll('"@/lib/practice"', JSON.stringify(url(await compile("lib/practice.ts"))))
  .replaceAll('"@/lib/free-writing"', JSON.stringify(helpersUrl));
const { POST } = await import(url(route));
process.env.GEMINI_API_KEY = "test-only";
const call = body => POST(new Request("http://localhost/api/free-write", { method: "POST", body: JSON.stringify(body) }));
assert.equal((await call({ paragraph: "hello", mode: "translate" })).status, 400);
assert.equal((await call({ paragraph: "hello", mode: "unknown", useAI: true })).status, 400);
assert.equal((await call({ paragraph: " " })).status, 400);
assert.equal((await call({ paragraph: original })).status, 400);
assert.equal((await call({ paragraph: "a".repeat(6001), useAI: true })).status, 400);
assert.equal(calls, 0);
for (const [language, corrected] of [["german", "Ich vermisse dich."], ["chinese", "Wǒ xiǎng nǐ."]]) {
  const paragraph = "I miss you.\n";
  aiResult = { lines: [
    { original: "I miss you.", corrected, explanation: "A familiar expression." },
    { original: "", corrected: "", explanation: "" },
  ] };
  const response = await call({ language, paragraph, mode: "translate", useAI: true });
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { ...aiResult, mode: "translate" });
  assert.match(aiRequest.config.systemInstruction, /Translate the English/);
  assert.match(aiRequest.config.systemInstruction, language === "chinese" ? /pinyin/ : /German/);
}
aiResult = review;
assert.equal((await POST(new Request("http://localhost/api/free-write", { method: "POST", body: "{" }))).status, 400);
assert.equal((await call({ paragraph: original, useAI: true })).status, 200);
for (const language of ["french", null, 42, {}]) {
  assert.equal((await call({ paragraph: original, language, useAI: true })).status, 400, "Unsupported language must not reach AI");
}
const chineseOriginal = "wo jintian you hen duo idea.\n\nwo xiang xie xialai.";
const chineseReview = { lines: [
  { original: "wo jintian you hen duo idea.", corrected: "Wǒ jīntiān yǒu hěn duō xiǎngfǎ.", explanation: "Use xiǎngfǎ for ideas. Tone marks are shown for learning, not graded." },
  { original: "", corrected: "", explanation: "" },
  { original: "wo xiang xie xialai.", corrected: "Wǒ xiǎng xiě xiàlái.", explanation: "This already expresses your idea naturally." },
] };
aiResult = chineseReview;
assert.equal((await call({ paragraph: chineseOriginal, language: "chinese", useAI: true })).status, 200);
assert.match(aiRequest.config.systemInstruction, /pinyin/i);
assert.match(aiRequest.config.systemInstruction, /tone/i);
assert.match(aiRequest.config.systemInstruction, /never.*Chinese characters/i);
assert.equal(validateReview(chineseOriginal, chineseReview, "chinese"), true);
const hanReview = { lines: chineseReview.lines.map(line => line.original ? { ...line, corrected: "我想写下来。" } : line) };
assert.equal(validateReview(chineseOriginal, hanReview, "chinese"), false);
aiResult = hanReview;
assert.equal((await call({ paragraph: chineseOriginal, language: "chinese", useAI: true })).status, 502);
aiResult = review;
assert.equal((await call({ paragraph: original, language: "german", useAI: true })).status, 200);
assert.match(aiRequest.config.systemInstruction, /German/);
aiResult = { lines: [{ original: "wrong", corrected: "wrong", explanation: "" }] };
assert.equal((await call({ paragraph: original, useAI: true })).status, 502);
for (const status of [429, 503, 504, 403]) {
  aiError = { status, message: "private provider detail" };
  const before = calls;
  const response = await call({ paragraph: original, useAI: true });
  assert.equal(response.status, status === 403 ? 502 : status === 504 ? 503 : status);
  assert.equal(calls - before, status === 503 || status === 504 ? 2 : 1);
  assert.ok(!(await response.text()).includes("private provider detail"));
}
aiError = null;
assert.equal((await POST(new Request("http://localhost/api/free-write", { method: "POST", body: "x".repeat(40001) }))).status, 413);
delete process.env.GEMINI_API_KEY;
delete process.env.GOOGLE_API_KEY;
assert.equal((await call({ paragraph: original, useAI: true })).status, 503);
delete globalThis.__freeWritingAI;

const db = new PGlite();
const a = "00000000-0000-0000-0000-000000000001";
const b = "00000000-0000-0000-0000-000000000002";
try {
  await db.exec(`create role anon; create role authenticated; create role service_role;
    create schema auth; create table auth.users(id uuid primary key);
    create function auth.uid() returns uuid language sql stable as
    $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    grant usage on schema public, auth to authenticated, anon;
    grant execute on function auth.uid() to authenticated;
    insert into auth.users values ('${a}'), ('${b}');`);
  const migration = await fs.readFile("supabase/migrations/202611260001_free_writing.sql", "utf8");
  await db.exec(migration); await db.exec(migration);
  const asUser = id => db.exec(`reset role; set role authenticated; select set_config('request.jwt.claim.sub', '${id}', false);`);
  await asUser(a);
  const insert = user => db.query("insert into fluen_paragraphs(id, user_id, original, corrected, review) values ($1, $2, $3, $4, $5)",
    ["11111111-1111-1111-1111-111111111111", user, original, review.lines.map(l => l.corrected).join("\n"), review]);
  await insert(a);
  await db.exec("reset role;");
  const languagesMigration = await fs.readFile("supabase/migrations/202611260002_free_writing_languages.sql", "utf8");
  await db.exec(languagesMigration); await db.exec(languagesMigration);
  await asUser(a);
  assert.equal((await db.query("select language from fluen_paragraphs")).rows[0].language, "german", "Existing writing remains German");
  await db.query("insert into fluen_paragraphs(id, user_id, language, original, corrected, review) values ($1, $2, 'chinese', $3, $4, $5)",
    ["22222222-2222-2222-2222-222222222222", a, chineseOriginal, chineseReview.lines.map(l => l.corrected).join("\n"), chineseReview]);
  assert.equal((await db.query("select original from fluen_paragraphs where language = 'chinese'")).rows[0].original, chineseOriginal);
  assert.equal((await db.query("select * from fluen_paragraphs where language = 'german'")).rows.length, 1);
  await assert.rejects(db.exec("update fluen_paragraphs set language = 'unsupported'"), /check constraint/);
  await assert.rejects(db.query("update fluen_paragraphs set user_id = $1", [b]), /row-level security/);
  await asUser(b);
  assert.equal((await db.query("select * from fluen_paragraphs")).rows.length, 0);
  await db.exec("delete from fluen_paragraphs");
  await assert.rejects(insert(a), /row-level security/);
  await db.exec("reset role; set role anon;");
  await assert.rejects(db.query("select * from fluen_paragraphs"), /permission denied/);
  await asUser(a);
  const saved = (await db.query("select * from fluen_paragraphs where language = 'german'")).rows[0];
  assert.equal(saved.original, original);
  assert.deepEqual(saved.review, review);
  await assert.rejects(db.exec("update fluen_paragraphs set original = ''"), /check constraint/);
  await db.exec("reset role;");
  await db.query("delete from auth.users where id = $1", [a]);
  assert.equal((await db.query("select * from fluen_paragraphs")).rows.length, 0);
} finally { await db.close(); }
console.log("PASS: input/output validation, lossless inline changes, AI route opt-in and failures, saved versions, private access policies and account deletion.");
