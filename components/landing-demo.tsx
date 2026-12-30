"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, AudioLines, BookOpen, Check, Coffee, Compass, Minus, PenLine, Plus, RotateCcw, TextQuote } from "lucide-react";
import { useLanguage } from "./language-provider";

const examples = {
  german: {
    label: "German", lang: "de", prefix: "Ich möchte", suffix: "Kaffee, bitte.",
    translation: "I’d like a coffee, please.", choices: ["ein", "einen", "eine"], answer: "einen",
    hint: "Kaffee is masculine. It’s the object of the sentence, so try the accusative form.",
    note: "Kaffee is masculine. As the object of the sentence, it takes einen instead of ein.",
  },
  chinese: {
    label: "Chinese (pinyin)", lang: "zh-Latn", prefix: "Wǒ xiǎng yào yì", suffix: "kāfēi.",
    translation: "I’d like a cup of coffee.", choices: ["bēi", "běn", "jiàn"], answer: "bēi",
    hint: "Look for the measure word for a cup of something. Běn is for books and jiàn is for items like clothing.",
    note: "Bēi means cup. It goes between the number and the drink, so yì bēi kāfēi means one cup of coffee.",
  },
};

export function LandingDemo() {
  const { language } = useLanguage();
  const [preview, setPreview] = useState<keyof typeof examples>();
  const [choice, setChoice] = useState("");
  const active = preview ?? language;
  const example = examples[active];
  const correct = choice === example.answer;

  return (
    <div className="landing-demo">
      <div className="demo-language-tabs" role="group" aria-label="Example language">
        {(["german", "chinese"] as const).map(key => (
          <button key={key} aria-pressed={key === active} onClick={() => {
            setPreview(key);
            setChoice("");
          }}>{examples[key].label}</button>
        ))}
      </div>
      <div className="coffee-ticket">
        <div className="ticket-heading">
          <span><Coffee size={21} /> At the café</span>
          <button aria-label="Reset exercise" onClick={() => setChoice("")}><RotateCcw size={18}/></button>
        </div>
        <div className="order-line" key={active}>
          <p>{example.translation}</p>
          <p lang={example.lang}>{example.prefix} <span className={correct ? "filled" : ""}>{correct ? choice : "___"}</span> {example.suffix}</p>
        </div>
        <div className="order-choices" role="group" aria-label="Choose the missing word">
          {example.choices.map(word => (
            <button key={word} lang={example.lang} aria-pressed={choice === word}
              className={word === example.answer ? "answer" : ""}
              onClick={() => { setPreview(active); setChoice(word); }}>{word}</button>
          ))}
        </div>
        <div role="status" className="order-feedback">
          {choice && <p key={choice} className={correct ? "success" : "retry"}>
            <strong>{correct ? <><Check size={18}/> That’s right!</> : "Try again."}</strong>{" "}
            {correct ? example.note : example.hint}
          </p>}
        </div>
      </div>
    </div>
  );
}

const activities = [
  { href: "/lessons", art: "travel", title: "Guided lessons", icon: Compass, action: "Explore lessons",
    text: "Work through a real exchange, from buying a train ticket to meeting a neighbor. Build your replies, then recall them from memory." },
  { href: "/free-write", art: "ideas", title: "Free writing", icon: PenLine, action: "Start writing",
    text: "Write about your day or pick a prompt. Ask for feedback to see corrections alongside your original words." },
  { href: "/speak", art: "everyday", title: "Conversation", icon: AudioLines, action: "Start a conversation",
    text: "Speak or type your replies in an AI chat. Get corrections and translations whenever you need them." },
  { href: "/write", art: "work", title: "Sentence practice", icon: TextQuote, action: "Practice sentences",
    text: "Translate a prompt at your level, then compare your sentence with an example or ask for AI feedback." },
  { href: "/learn-words", art: "culture", title: "Everyday words", icon: BookOpen, action: "Learn your first words",
    text: "Start with everyday vocabulary. Try a hint when you’re stuck and save words you want to revisit." },
];

export function PracticeChooser() {
  const [selected, setSelected] = useState(0);
  const { art } = activities[selected];
  return (
    <div className="practice-chooser">
      <div className={`practice-picture art-${art}`}>
        <Image key={art} src={`/illustrations/topic-${art}.webp`} width={768} height={512} alt=""
          sizes="(max-width: 760px) 85vw, 45vw" />
      </div>
      <div className="practice-options">
        {activities.map(({ href, title, icon: Icon, action, text }, index) => (
          <div className="practice-option" key={href}>
            <h3>
              <button onClick={() => setSelected(index)} aria-expanded={index === selected}
                aria-disabled={index === selected} aria-controls={`mode-${index}`}>
                <Icon size={23}/>{title}{index === selected ? <Minus size={22} /> : <Plus size={22} />}
              </button>
            </h3>
            <div className="mode-details" id={`mode-${index}`} inert={index !== selected}>
              <div><p>{text}</p><Link href={href}>{action} <ArrowRight size={18}/></Link></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
