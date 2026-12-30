"use client";
import Image from "next/image";
import Link from "next/link";
import { Compass, ArrowUpRight, ArrowLeft, AudioLines, TextQuote, PenLine, BookOpen, Bookmark, ChevronDown } from "lucide-react";
import { languages, languageNames } from "@/lib/practice";
import { useLanguage } from "./language-provider";
import { AccountMenu } from "./account-menu";
import { InstallApp } from "./pwa";
export function Logo() {
  return (
    <Link href="/" className="logo" aria-label="Fluen home">
      <Image className="logo-mark" src="/icon.svg" width={40} height={40} alt="" unoptimized priority />
      fluen.
    </Link>
  );
}
export function Header({ active, account = false }: { active?: string; account?: boolean }) {
  const { language, setLanguage } = useLanguage();
  return (
    <header className={`header${active ? " practice-header" : ""}${account ? " account-header" : ""}`}>
      <div className="brand-lockup">
        <Logo />
        <span>Language in action.</span>
      </div>
      <nav aria-label="Main navigation">
        {account ? <Link className="account-back" href="/free-write"><ArrowLeft size={16} /> Back to practice</Link> : active ? (
          <>
            <Link
              aria-current={active === "free-write" ? "page" : undefined}
              className={active === "free-write" ? "active" : ""}
              href="/free-write"
            >
              <PenLine size={16} /><span className="full-label">Free writing</span><span className="short-label">Write</span>
            </Link>
            <Link href="/lessons" className={active === "lessons" ? "active" : ""} aria-current={active === "lessons" ? "page" : undefined}><Compass size={16} /><span>Lessons</span></Link>
            <Link
              aria-current={active === "write" ? "page" : undefined}
              className={active === "write" ? "active" : ""}
              href="/write"
            >
              <TextQuote size={16} /><span>Sentences</span>
            </Link>
            <Link
              aria-current={active === "speak" ? "page" : undefined}
              className={active === "speak" ? "active" : ""}
              href="/speak"
            >
              <AudioLines size={16} /><span className="full-label">Conversation</span><span className="short-label">Talk</span>
            </Link>
            <Link href="/learn-words" className={active === "learn-words" ? "active" : ""} aria-current={active === "learn-words" ? "page" : undefined}>
              <BookOpen size={16} /><span className="full-label">Learn words</span><span className="short-label">Learn</span>
            </Link>
            <Link
              aria-current={active === "words" ? "page" : undefined}
              className={active === "words" ? "active" : ""}
              href="/words"
            >
              <Bookmark size={16} /><span className="full-label">My words</span><span className="short-label">Saved</span>
            </Link>
          </>
        ) : (
          <>
            <a href="#how-it-works">How it works</a>
            <a href="#practice">Ways to practice</a>
            <Link href="/free-write" className="nav-cta">
              Start practicing <ArrowUpRight size={16} />
            </Link>
          </>
        )}
      </nav>
      {!account && <div className="header-tools">{active && (
        <label className="language-pill header-language">
          {language === "german" && <span className="german-flag" />}
          {language === "chinese" && <span className="chinese-flag">★</span>}
          <select aria-label="Practice language" value={language} onChange={(event) => setLanguage(event.target.value === "chinese" ? "chinese" : "german")}>
            {languages.map((value) => <option key={value} value={value}>{languageNames[value]}</option>)}
          </select>
          <ChevronDown size={14} aria-hidden="true" />
        </label>
      )}
      <AccountMenu /></div>}
    </header>
  );
}
export function Footer() {
  return (
    <footer className="footer">
      <Logo />
      <Link href="/">About Fluen</Link>
      <span>German and Chinese (pinyin). More languages coming soon.</span>
      <InstallApp />
    </footer>
  );
}
