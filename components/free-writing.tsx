"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Languages, PenLine, Copy, Check, LoaderCircle, Save, Shuffle, ArrowUp, ArrowUpRight, History, X, Sun, Plane, Heart, Lightbulb } from "lucide-react";
import { Header, Footer } from "./header";
import { useAccount } from "./account-provider";
import { useLanguage } from "./language-provider";
import { languages, languageNames, languageTag, type Language } from "@/lib/practice";
import { getSupabase } from "@/lib/supabase";
import { inlineChanges, paragraphLimit, validateReview, writingPrompts, type ParagraphReview, type SavedParagraph } from "@/lib/free-writing";

export function FreeWriting() {
  const { user, loading } = useAccount();
  const { language: selectedLanguage } = useLanguage();
  // Keep each language's desk mounted so switching preserves drafts and in-flight feedback.
  function protectDraft(event: React.MouseEvent<HTMLDivElement>) {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || !(event.target instanceof Element)) return;
    const link = event.target.closest("a");
    if (!link || link.target === "_blank" || link.pathname === "/free-write" || !event.currentTarget.querySelector("[data-unsaved]")) return;
    if (!window.confirm("Leave free writing? Unsaved drafts in both languages will be lost.")) event.preventDefault();
  }
  return <div className="writing-home" onClickCapture={protectDraft}><Header active="free-write" />{languages.map(language =>
    <WritingDesk key={language} language={language} active={language === selectedLanguage} userId={user?.id ?? null} accountLoading={loading} />
  )}<Footer /></div>;
}

function WritingDesk({ userId, accountLoading, language, active }: { userId: string | null; accountLoading: boolean; language: Language; active: boolean }) {
  const target = languageNames[language];
  const tag = languageTag(language);
  const id = (name: string) => `${name}-${language}`;
  const [translating, setTranslating] = useState(false);
  const [text, setText] = useState("");
  const [promptIndex, setPromptIndex] = useState(0);
  const [showPrompt, setShowPrompt] = useState(false);
  const library = useRef<HTMLDialogElement>(null);
  const prompt = writingPrompts[language][promptIndex];
  const [result, setResult] = useState<{ id: string; language: Language; original: string; review: ParagraphReview } | null>(null);
  const translated = result?.review.mode === "translate";
  const output = result?.review.lines.map(line => line.corrected).join("\n") ?? "";
  const [view, setView] = useState<"changes" | "corrected">("changes");
  const [busy, setBusy] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [entries, setEntries] = useState<SavedParagraph[]>([]);
  const [historyLoading, setHistoryLoading] = useState(Boolean(userId));
  const [historyError, setHistoryError] = useState("");
  const [revision, setRevision] = useState(0);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const controller = useRef<AbortController | null>(null);
  const mounted = useRef(true);
  const editor = useRef<HTMLTextAreaElement>(null);
  const feedbackPanel = useRef<HTMLElement>(null);
  const unsaved = useRef(false);
  const currentUser = useRef(userId);
  currentUser.current = userId;
  const previousUser = useRef(userId);
  unsaved.current = Boolean(text.trim()) && !saved;

  useLayoutEffect(() => {
    // Keep a guest's draft when signing in, but clear writing on sign-out/account switch.
    if (previousUser.current !== null && previousUser.current !== userId) {
      controller.current?.abort(); setBusy(false); setSaving(false);
      setText(""); setResult(null); setSaved(false); setError(""); setNotice("");
    }
    previousUser.current = userId;
    setEntries([]); setPage(0); setHasMore(false); setHistoryError(""); setHistoryLoading(Boolean(userId)); setDeleting(null);
  }, [userId]);

  useEffect(() => {
    if (result && active) feedbackPanel.current?.scrollIntoView({
      block: "start", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  }, [result?.id, active]);

  useEffect(() => {
    mounted.current = true;
    const beforeUnload = (event: BeforeUnloadEvent) => {
      if (unsaved.current) { event.preventDefault(); event.returnValue = ""; }
    };
    window.addEventListener("beforeunload", beforeUnload);
    return () => { mounted.current = false; controller.current?.abort(); window.removeEventListener("beforeunload", beforeUnload); };
  }, []);

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    setHistoryLoading(true); setHistoryError("");
    async function load() {
      const client = getSupabase();
      if (!client) { if (!cancelled) { setHistoryError("Sign in to load your writing."); setHistoryLoading(false); } return; }
      try {
        const { data, error } = await client.from("fluen_paragraphs")
          .select("id, language, original, corrected, review, created_at").eq("user_id", userId).eq("language", language)
          .order("created_at", { ascending: false }).order("id").range(page * 20, page * 20 + 20);
        if (error) throw error;
        if (!cancelled) {
          setEntries((data ?? []).slice(0, 20) as SavedParagraph[]);
          setHasMore((data?.length ?? 0) > 20);
        }
      } catch { if (!cancelled) setHistoryError("We couldn't load your saved writing. Please try again."); }
      finally { if (!cancelled) setHistoryLoading(false); }
    }
    void load();
    return () => { cancelled = true; };
  }, [userId, language, page, revision]);

  async function checkWriting() {
    if (!text.trim() || busy || saving) return;
    const original = text;
    const abort = new AbortController();
    controller.current = abort;
    setBusy(true); setError(""); setNotice("");
    try {
      const response = await fetch("/api/free-write", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paragraph: original, language, useAI: true, mode: translating ? "translate" : "check" }), signal: abort.signal,
      });
      const data: unknown = await response.json();
      if (!response.ok) throw new Error(data && typeof data === "object" && "error" in data ? String(data.error) : "Please try again.");
      if (!validateReview(original, data, language)) throw new Error("The feedback was incomplete. Please try again.");
      if (abort.signal.aborted) return;
      setResult({ id: crypto.randomUUID(), language, original, review: data }); setSaved(false); setView(translating ? "corrected" : "changes");
      setNotice(translating ? "Your translation is ready." : "Your feedback is ready. Your original words are kept below.");
    } catch (e) { if (!abort.signal.aborted) setError(e instanceof Error ? e.message : "Please try again."); }
    finally { if (!abort.signal.aborted) setBusy(false); }
  }

  async function save() {
    if (!result || !userId || saving || saved || accountLoading) return;
    setSaving(true); setError(""); setNotice("");
    try {
      const client = getSupabase();
      if (!client) throw new Error("Not connected");
      // Reusing the review's UUID makes a retry safe even if a response was lost.
      const { error } = await client.from("fluen_paragraphs").upsert({
        id: result.id, user_id: userId, language: result.language, original: result.original,
        corrected: result.review.lines.map(line => line.corrected).join("\n"), review: result.review,
      }, { onConflict: "id", ignoreDuplicates: true });
      if (error) throw error;
      if (!mounted.current || currentUser.current !== userId) return;
      setSaved(true); setNotice("Saved both versions to your account."); setPage(0); setRevision(r => r + 1);
    } catch { if (mounted.current && currentUser.current === userId) setError("We couldn't save your writing. Both versions are still here; please try saving again."); }
    finally { if (mounted.current && currentUser.current === userId) setSaving(false); }
  }

  function canReplace() { return !text.trim() || saved || window.confirm("Replace this unsaved writing? Save it first if you want to keep it."); }
  function startNew() {
    if (!canReplace()) return;
    setText(""); setResult(null); setSaved(false); setError(""); setNotice(""); editor.current?.focus();
  }
  function open(entry: SavedParagraph) {
    if (!canReplace()) return;
    if (entry.language !== language || !validateReview(entry.original, entry.review, entry.language)) { setHistoryError("This saved feedback could not be opened. Please try refreshing."); return; }
    library.current?.close();
    setText(entry.original); setResult({ id: entry.id, language: entry.language, original: entry.original, review: entry.review });
    setTranslating(entry.review.mode === "translate");
    setSaved(true); setView(entry.review.mode === "translate" ? "corrected" : "changes"); setError(""); setNotice("Opened your saved writing."); editor.current?.focus();
  }
  async function remove(entry: SavedParagraph) {
    if (!userId || deleting || !window.confirm("Delete this saved paragraph and its corrected version?")) return;
    setDeleting(entry.id); setHistoryError("");
    try {
      const client = getSupabase();
      if (!client) throw new Error("Not connected");
      const { error } = await client.from("fluen_paragraphs").delete().eq("user_id", userId).eq("id", entry.id);
      if (error) throw error;
      if (!mounted.current || currentUser.current !== userId) return;
      if (result?.id === entry.id) { setSaved(false); setResult(previous => previous ? { ...previous, id: crypto.randomUUID() } : null); }
      if (entries.length === 1 && page > 0) setPage(p => p - 1);
      else setRevision(r => r + 1);
    } catch { if (mounted.current && currentUser.current === userId) setHistoryError("We couldn't delete this paragraph. Please try again."); }
    finally { if (mounted.current && currentUser.current === userId) setDeleting(null); }
  }

  return <main data-unsaved={text.trim() && !saved ? true : undefined} hidden={!active} className="practice-main free-writing-main">
    <div className="practice-heading">
      <div>
        <h1 id={id("free-writing-title")}>What’s on your mind?</h1>
        <p>{translating ? `Start in English. Get a natural ${target} translation with vocabulary notes.` : `Write in ${target}. If a word escapes you, use English for that part.`}</p>
      </div>
    </div>
    <div className="free-writing-workspace">
      <section className="free-writing-editor" aria-labelledby={id("free-writing-title")}>
        <div className="writing-mode" role="group" aria-label="Writing mode">
          <button type="button" disabled={busy || saving} aria-pressed={!translating} onClick={() => setTranslating(false)}><PenLine size={17}/>Check writing</button>
          <button type="button" disabled={busy || saving} aria-pressed={translating} onClick={() => setTranslating(true)}><Languages size={18}/>English → {language === "chinese" ? "Pinyin" : "German"}</button>
        </div>
        {showPrompt && <div className="idea-question" aria-live="polite">
          <div><strong lang={tag}>{prompt.question}</strong><p>{prompt.english}</p></div>
          <button type="button" aria-label="Dismiss idea" onClick={()=>setShowPrompt(false)}><X size={18}/></button>
        </div>}
        <form onSubmit={event => { event.preventDefault(); void checkWriting(); }}>
          <div className="writing-box">
            <textarea ref={editor} id={id("free-paragraph")} lang={translating ? "en" : tag} spellCheck={false} autoCorrect="off" autoCapitalize="off"
              value={text} maxLength={paragraphLimit} disabled={busy || saving}
              aria-label={translating ? "Write in English" : "Write in " + target}
              placeholder={translating ? "Type a word, a phrase, or a whole thought in English…" : language === "chinese" ? "Write in pinyin, with or without tones…" : "Write anything in German…"}
              onChange={event => { setText(event.target.value); setResult(null); setSaved(false); setError(""); setNotice(""); }}
              onKeyDown={event => { if ((event.ctrlKey || event.metaKey) && event.key === "Enter") { event.preventDefault(); void checkWriting(); } }}
              aria-describedby={id("free-writing-help")} />
            <div className="writing-tools">
              <button type="button" disabled={busy || saving} onClick={() => library.current?.showModal()}><History size={17}/>My writing</button>
              {text && <button type="button" onClick={startNew} disabled={busy || saving}>New</button>}
              <button className="writing-submit" type="submit" disabled={busy || saving || !text.trim()}>
                {busy ? <><LoaderCircle size={16} className="spin"/>{translating ? "Translating…" : "Checking…"}</> : <>{translating ? "Translate" : "Check with AI"} <ArrowUp size={17}/></>}
              </button>
            </div>
          </div>
          <div className="writing-info" id={id("free-writing-help")}>
            {text && <><span>Only {translating ? "Translate" : "Check with AI"} sends your text to AI.</span><span>{text.length.toLocaleString()} / 6,000</span></>}
          </div>
          <div className="writing-ideas" aria-label="Optional writing ideas" role="group">
            {([
              [Sun, "My day", 0], [Heart, "Someone special", 9],
              [Plane, "Dream trip", 8], [Lightbulb, "A new idea", 6], [Shuffle, "Surprise me", -1]
            ] as const).map(([Icon, label, index]) =>
              <button type="button" key={label} aria-pressed={showPrompt && index === promptIndex} onClick={()=>{
                const count = writingPrompts[language].length;
                setPromptIndex(index < 0 ? (promptIndex + 1 + Math.floor(Math.random() * (count - 1))) % count : index);
                setShowPrompt(true);
                editor.current?.focus();
              }}><Icon size={16}/>{label}</button>)}
          </div>
        </form>
          {busy && <button className="free-writing-text-button" type="button" onClick={() => { controller.current?.abort(); setBusy(false); }}>Cancel</button>}
          {error && <p role="alert" className="free-writing-error">{error}</p>}
          <p role="status" className="free-writing-status">{notice}</p>
        </section>

        {result && <section ref={feedbackPanel} className="exercise-card free-writing-review" aria-labelledby={id("writing-feedback-title")}>
          <div className="free-writing-review-heading"><div><h2 id={id("writing-feedback-title")}>{translated ? `Your ${target} translation` : "Your ideas, a little clearer"}</h2>
            {translated ? <button className="copy-writing" onClick={async () => {
              try { await navigator.clipboard.writeText(output); setNotice("Translation copied."); }
              catch { setError("Select the translation and copy it manually."); }
            }}><Copy size={15}/> Copy translation</button> : <p>Same thoughts. A little help with your {target}.</p>}</div>
            {userId ? <button type="button" className="button secondary" onClick={() => void save()} disabled={saved || saving || accountLoading}>
              {saving ? <LoaderCircle size={17} className="spin" /> : saved ? <Check size={17} /> : <Save size={17} />}
              {saving ? "Saving…" : saved ? "Saved" : "Save both versions"}</button>
              : <Link href="/login" target="_blank" rel="noopener noreferrer" className="button secondary">Sign in to save</Link>}
          </div>
          {!userId && <p className="free-writing-save-note">Sign in in a new tab, then return here to save both versions.</p>}
          <div className="free-writing-tabs" role="group" aria-label="Feedback view">
            <button type="button" aria-pressed={view === "changes"} onClick={() => setView("changes")}>{translated ? "Vocabulary notes" : "Inline changes"}</button>
            <button type="button" aria-pressed={view === "corrected"} onClick={() => setView("corrected")}>{translated ? "Translation" : "Corrected paragraph"}</button>
          </div>
          {view === "corrected" ? <p className="free-writing-clean" lang={tag}>{output}</p>
            : <>{!translated && <p className="free-writing-legend"><del>Original wording</del><ins>Suggested wording</ins></p>}
              <div className="free-writing-lines">{result.review.lines.map((line, index) => line.original.trim() ?
                <div className="free-writing-line" key={index}>
                  <p lang={tag}>{translated ? line.corrected : inlineChanges(line.original, line.corrected).map((change, i) => change.kind === "delete" ? <del key={i}>{change.text}</del>
                    : change.kind === "insert" ? <ins key={i}>{change.text}</ins> : <span key={i}>{change.text}</span>)}</p>
                  {line.explanation && <p className="free-writing-explanation">{line.explanation}</p>}
                </div> : <div key={index} className="free-writing-break" aria-hidden="true" />)}</div></>}
          <details className="free-writing-original"><summary>Your original paragraph</summary><p lang={translated ? "en" : tag}>{result.original}</p></details>
        </section>}
      </div>

      <dialog ref={library} className="free-writing-library" aria-labelledby={id("saved-writing-title")}>
        <button type="button" className="library-close" aria-label="Close my writing" onClick={()=>library.current?.close()}><X size={20}/></button>
        <h2 id={id("saved-writing-title")}>My writing</h2>
        <p>{target} paragraphs</p>
        {accountLoading ? <p role="status">Loading your account…</p> : !userId ? <>
          <p>A place for your thoughts, and how you learned to express them.</p>
          <p>Sign in to keep your original and corrected paragraphs together.</p>
          <Link href="/login" target="_blank" rel="noopener noreferrer">Sign in to save your writing ↗</Link>
        </> : <>
          {historyLoading ? <p role="status">Loading your writing…</p> : historyError ? <p role="alert">{historyError} <button type="button" className="free-writing-text-button" onClick={() => setRevision(r => r + 1)}>Retry</button></p>
            : entries.length === 0 ? <p>Your saved paragraphs will appear here. Write something, check it, then save both versions.</p>
              : <ul>{entries.map(entry => <li key={entry.id}>
                <button type="button" className="free-writing-entry" onClick={() => open(entry)} disabled={busy || saving}>
                  <span lang={entry.review.mode === "translate" ? "en" : tag}>{entry.original.slice(0, 90)}{entry.original.length > 90 ? "…" : ""}</span>
                  <time dateTime={entry.created_at}>{new Date(entry.created_at).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })}</time>
                </button>
                <button type="button" className="free-writing-text-button" disabled={Boolean(deleting) || saving} onClick={() => void remove(entry)} aria-label={`Delete paragraph: ${entry.original.slice(0, 40)}`}>{deleting === entry.id ? "Deleting…" : "Delete"}</button>
              </li>)}</ul>}
          {(page > 0 || hasMore) && <div className="free-writing-pagination">
            <button type="button" disabled={historyLoading || page === 0} onClick={() => setPage(p => p - 1)}>Newer</button>
            <button type="button" disabled={historyLoading || !hasMore} onClick={() => setPage(p => p + 1)}>Older</button>
          </div>}
        </>}
      </dialog>
      {!text && <section className="writing-explore">
        <h2>More ways to practice</h2>
        <Link href="/lessons"><span>Explore lessons <ArrowUpRight size={20}/></span>
          <Image src="/illustrations/topic-food.webp" width={768} height={512} alt=""/></Link>
        <Link href="/speak"><span>Start a conversation <ArrowUpRight size={20}/></span>
          <Image src="/illustrations/topic-everyday.webp" width={768} height={512} alt=""/></Link>
      </section>}
  </main>;
}
