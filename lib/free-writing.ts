import type { Language } from "./practice";

export const paragraphLimit = 6000;
// Authored prompts work instantly, without sending a learner's draft to AI.
export const writingPrompts: Record<Language, { question: string; english: string }[]> = {
  german: [
    { question: "Wie war dein Tag?", english: "How was your day?" },
    { question: "Was war heute besonders interessant für dich?", english: "What did you find especially interesting today?" },
    { question: "Was hast du heute gelernt?", english: "What did you learn today?" },
    { question: "Was hat dich heute zum Lächeln gebracht?", english: "What made you smile today?" },
    { question: "Worüber denkst du gerade nach?", english: "What's on your mind right now?" },
    { question: "Worauf freust du dich und warum?", english: "What are you looking forward to, and why?" },
    { question: "Was würdest du gern ausprobieren und warum?", english: "What would you like to try, and why?" },
    { question: "Welche kleine Geschichte aus deinem Leben möchtest du erzählen?", english: "What little story from your life would you like to tell?" },
    { question: "Welchen Ort möchtest du besuchen und warum?", english: "What place would you like to visit, and why?" },
    { question: "Für wen bist du dankbar und warum?", english: "Who are you grateful for, and why?" },
    { question: "Was war zuletzt schwierig für dich und wie hast du dich dabei gefühlt?", english: "What felt difficult recently, and how did it make you feel?" },
    { question: "Wie sieht ein schöner freier Tag für dich aus?", english: "What does a lovely day off look like for you?" },
    { question: "Welches Essen magst du besonders und was verbindest du damit?", english: "What food do you especially enjoy, and what does it remind you of?" },
    { question: "Was möchtest du in deinem Alltag verändern und warum?", english: "What would you like to change in your daily life, and why?" },
    { question: "Was hat dich in letzter Zeit überrascht?", english: "What has surprised you lately?" },
    { question: "Was möchtest du deinem zukünftigen Ich sagen?", english: "What would you like to tell your future self?" },
  ],
  chinese: [
    { question: "Nǐ jīntiān guò de zěnmeyàng?", english: "How was your day?" },
    { question: "Jīntiān shénme shì ràng nǐ juéde tèbié yǒuqù?", english: "What did you find especially interesting today?" },
    { question: "Nǐ jīntiān xué dào le shénme?", english: "What did you learn today?" },
    { question: "Jīntiān shénme shì ràng nǐ xiào le?", english: "What made you smile today?" },
    { question: "Nǐ xiànzài zài xiǎng shénme?", english: "What's on your mind right now?" },
    { question: "Nǐ zài qīdài shénme? Wèishénme?", english: "What are you looking forward to, and why?" },
    { question: "Nǐ xiǎng chángshì shénme? Wèishénme?", english: "What would you like to try, and why?" },
    { question: "Nǐ xiǎng fēnxiǎng shēnghuó zhōng de nǎ ge xiǎo gùshi?", english: "What little story from your life would you like to tell?" },
    { question: "Nǐ xiǎng qù nǎ ge dìfang? Wèishénme?", english: "What place would you like to visit, and why?" },
    { question: "Nǐ gǎnjī shéi? Wèishénme?", english: "Who are you grateful for, and why?" },
    { question: "Zuìjìn shénme shì ràng nǐ juéde hěn nán? Nǐ dāngshí yǒu shénme gǎnshòu?", english: "What felt difficult recently, and how did it make you feel?" },
    { question: "Duì nǐ lái shuō, měihǎo de xiūxirì shì shénme yàng de?", english: "What does a lovely day off look like for you?" },
    { question: "Nǐ tèbié xǐhuan shénme shíwù? Tā ràng nǐ xiǎng qǐ shénme?", english: "What food do you especially enjoy, and what does it remind you of?" },
    { question: "Nǐ xiǎng gǎibiàn rìcháng shēnghuó zhōng de shénme? Wèishénme?", english: "What would you like to change in your daily life, and why?" },
    { question: "Zuìjìn shénme shì ràng nǐ gǎndào jīngyà?", english: "What has surprised you lately?" },
    { question: "Nǐ xiǎng duì wèilái de zìjǐ shuō shénme?", english: "What would you like to tell your future self?" },
  ],
};
export type WritingLine = { original: string; corrected: string; explanation: string };
export type ParagraphReview = { mode?: "translate"; lines: WritingLine[] };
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
