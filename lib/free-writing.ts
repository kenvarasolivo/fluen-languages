import type { Language } from "./practice";

export const paragraphLimit = 6000;
export type WritingLine = { original: string; corrected: string; explanation: string };
export type ParagraphReview = { lines: WritingLine[] };
export type SavedParagraph = {
  id: string; language: Language; original: string; corrected: string; review: ParagraphReview; created_at: string;
};
export function validateParagraph(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0 && value.length <= paragraphLimit;
}
export function validateReview(original: string, value: unknown, language: Language = "german"): value is ParagraphReview {
  if (!value || typeof value !== "object" || !("lines" in value) || !Array.isArray(value.lines)) return false;
  const lines = original.split("\n");
  return value.lines.length === lines.length && value.lines.every((line: unknown, i: number) => {
    if (!line || typeof line !== "object") return false;
    const item = line as WritingLine;
    return item.original === lines[i] && typeof item.corrected === "string" &&
      !item.corrected.includes("\n") && item.corrected.length <= paragraphLimit * 2 &&
      typeof item.explanation === "string" && item.explanation.length <= 2000 &&
      (language !== "chinese" || !/\p{Script=Han}/u.test(item.corrected + item.explanation)) &&
      (lines[i].trim() ? Boolean(item.corrected.trim()) : item.corrected === lines[i]);
  }) && value.lines.map((line: WritingLine) => line.corrected).join("\n").length <= paragraphLimit * 2;
}

type Change = { kind: "equal" | "delete" | "insert"; text: string };
// Keep whitespace intact so either version can be reconstructed exactly.
export function inlineChanges(original: string, corrected: string): Change[] {
  if (original === corrected) return [{ kind: "equal", text: original }];
  const a = original.match(/\s+|[^\s]+/gu) ?? [];
  const b = corrected.match(/\s+|[^\s]+/gu) ?? [];
  // Bound memory for unusually long lines; both versions remain visible.
  if (a.length * b.length > 500000) return [{ kind: "delete", text: original }, { kind: "insert", text: corrected }];
  const lengths = Array.from({ length: a.length + 1 }, () => new Uint16Array(b.length + 1));
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--)
    lengths[i][j] = a[i] === b[j] ? lengths[i + 1][j + 1] + 1 : Math.max(lengths[i + 1][j], lengths[i][j + 1]);
  const changes: Change[] = [];
  function add(kind: Change["kind"], text: string) {
    const last = changes.at(-1);
    if (last?.kind === kind) last.text += text;
    else changes.push({ kind, text });
  }
  let i = 0, j = 0;
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) { add("equal", a[i++]); j++; }
    else if (i < a.length && (j === b.length || lengths[i + 1][j] >= lengths[i][j + 1])) add("delete", a[i++]);
    else add("insert", b[j++]);
  }
  return changes;
}
