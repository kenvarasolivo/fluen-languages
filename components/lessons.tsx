"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, ChevronRight, Clock3, Headphones, RotateCcw, Volume2, X, Lightbulb, Bookmark, Undo2 } from "lucide-react";
import { useAccount } from "./account-provider";
import { useLanguage } from "./language-provider";
import { firstLetterHint, languageTag, languageNames, type Language } from "@/lib/practice";
import { answersMatch } from "@/lib/question-bank";
import { scenes, stages } from "@/lib/scenes";
import { schedule, type Journal } from "@/lib/lesson-memory";

type Scene = typeof scenes[number];
type Card = { scene: Scene; turn: number };
const keyOf = ({ scene, turn }: Card) => scene.id + "/" + turn;
const cards = scenes.flatMap(scene => scene.turns.map((_, turn) => ({ scene, turn })));
const column = (language: Language) => language === "german" ? 1 : 2;
const stageOf = (scene: Scene) => Math.floor(scenes.indexOf(scene) / 6);

export function Lessons() {
  const { language } = useLanguage();
  const { user, loading } = useAccount();
  const storage = "fluen:lessons:v1:" + (user?.id ?? "guest") + ":" + language;
  return loading ? <p>Loading lessons…</p> : <Course key={storage} storage={storage} language={language} />;
}

function Course({ storage, language }: { storage: string; language: Language }) {
  const [book, setBook] = useState<Journal>({ cards: {}, finished: [] });
  const [warning, setWarning] = useState(false);
  const [filter, setFilter] = useState(0);
  const [session, setSession] = useState<{ scene?: Scene; queue: Card[]; step: number; helped?: boolean }>();
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storage) || "null");
      if (saved?.cards && Array.isArray(saved.finished)) setBook(saved);
    } catch { setWarning(true); }
    const timer = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(timer);
  }, [storage]);
  function save(next: Journal) {
    setBook(next);
    try { localStorage.setItem(storage, JSON.stringify(next)); }
    catch { setWarning(true); }
  }
  const memory = (card: Card) => book.cards[keyOf(card)];
  const learned = cards.filter(memory).sort((a,b) => memory(a).due - memory(b).due);
  const due = learned.filter(card => memory(card).due <= now);
  const done = (scene: Scene) => book.finished.includes(scene.id);
  const resume = scenes.find(s => s.id === book.resume?.id);
  const next = resume ?? scenes.find(s => !done(s)) ?? learned[0]?.scene ?? scenes[0];
  const scroll = () => window.scrollTo({ top: 0, behavior: "instant" });
  function start(scene: Scene) {
    const saved = scene === resume ? book.resume : undefined;
    const step = saved?.step ?? 0;
    setSession({ scene, step, queue: cards.filter(c => c.scene === scene), helped: saved?.helped });
    save({ ...book, resume: { id: scene.id, step, helped: !!saved?.helped } });
    scroll();
  }
  function review() {
    setSession({ queue: (due.length ? due : learned).slice(0, 6), step: 0 });
    scroll();
  }
  const notice = warning && <p role="alert">Browser storage unavailable. Keep this tab open to retain your progress.</p>;
  if (!session) return <div className="course">
    {notice}
    <div className="course-row">
      <h1>Today’s practice</h1>
      {!!learned.length && <button className={due.length ? "go review-due" : "outline-action"} onClick={review}><RotateCcw size={17} />{due.length ? "Review · " + due.length + " due" : "Review early"}</button>}
    </div>
    <section className={"spotlight art-" + next.art}>
      <div>
        <div className="lesson-meta"><span>{stages[stageOf(next)]}</span><Clock3 size={16}/> 5 min</div>
        <h2>{next.title}</h2><p>{next.goal}</p>
        <button className="go" onClick={() => start(next)}>{resume ? "Continue lesson" : done(next) ? "Replay lesson" : "Start lesson"} <ArrowRight size={20}/></button>
      </div>
      <div className="scene-picture">
        <svg viewBox="0 0 460 300" aria-hidden="true">
          <path fill="white" opacity=".48" d="M56 202C5 113 113 43 219 44S406 58 412 157 320 271 226 261 92 266 56 202Z"/>
          {[[56,70,1],[368,53,.65],[421,184,.86],[86,245,.56],[400,77,.36]].map(([x,y,s])=><path key={x} transform={`translate(${x} ${y}) scale(${s})`} fill="#fff" d="M0 -21 Q2 -2 17 0 Q2 2 0 21 Q-2 2 -17 0 Q-2 -2 0 -21"/>)}
        </svg>
        <Art scene={next} />
      </div>
    </section>
    <div className="course-row catalog"><h2>Explore lessons</h2><span>{scenes.filter(done).length} of {scenes.length} complete</span></div>
    <div className="lesson-filters">{["All lessons", ...stages].map((stage,i) => <button key={stage} aria-pressed={i === filter} onClick={() => setFilter(i)}>{stage}</button>)}</div>
    <div className="lesson-grid">{scenes.map((scene,i) => (!filter || stageOf(scene) === filter-1) &&
      <button key={scene.id} className={"scene-tile art-" + scene.art} onClick={() => start(scene)}>
        <span className="tile-art"><Art scene={scene}/>{done(scene) && <span aria-label="Completed"><Check size={18}/></span>}</span>
        <span className="tile-copy"><small>{scene === resume ? "In progress" : stages[stageOf(scene)]} · Lesson {i+1}</small><strong>{scene.title}</strong><ChevronRight size={21}/></span>
      </button>)}</div>
    <p className="local-note">Lesson progress and review dates are saved in this browser.</p>
  </div>;

  const { scene, step, queue } = session;
  const total = scene ? 1 + queue.length * 2 : queue.length;
  const build = !!scene && step > 0 && step <= queue.length;
  const card = scene ? queue[(step - 1) % queue.length] : queue[step];
  function advance(helped = false) {
    const nextStep = step + 1;
    const complete = nextStep === total;
    const state = { ...book };
    if (scene) {
      state.resume = complete ? undefined : { id: scene.id, step: nextStep, helped: false };
      if (complete && !done(scene)) state.finished = [...book.finished, scene.id];
    }
    if (card && !build) {
      state.cards = { ...book.cards, [keyOf(card)]: schedule(memory(card), helped, Date.now()) };
    }
    save(state);
    setNow(Date.now());
    setSession({ scene, queue, step: nextStep });
    scroll();
  }
  function markHelp() {
    if (scene && book.resume && !book.resume.helped && !build) save({ ...book, resume: { ...book.resume, helped: true } });
  }
  return <div className="course play">
    {notice}
    <div className="course-row"><h1>{scene?.title ?? "Quick review"}</h1>
      <button className="outline-action" onClick={() => {setSession(undefined); scroll();}}><X size={17}/> Lessons</button></div>
    <progress max={total} value={step} aria-label="Lesson progress"/>
    {step === total ? <div className="lesson-panel finish">
      <div className="win-confetti" aria-hidden="true">{Array.from({length:16},(_,i)=><i key={i} style={{"--piece":i} as React.CSSProperties}/>)}</div>
      <Art scene={scene ?? queue[0].scene}/><h2>{scene ? "You did it!" : "Review complete"}</h2>
      <p>{queue.some(c => memory(c)?.level === 0) ? "Come back in 10 minutes to try the replies you needed help with." : "These replies will come back for review. The more you remember, the longer the gap."}</p>
      <div className="lesson-buttons">
        {due.length > 0 ? <button className="go" onClick={review}>Keep reviewing <ArrowRight/></button> :
          <button className="go" onClick={()=>start(next)}>{resume ? "Resume lesson" : done(next) ? "Replay" : "Next"} · {next.title} <ArrowRight/></button>}
        <Link className="outline-action" href={scene ? "/speak?scene=" + scene.id : "/speak"}>{scene ? "Try a twist with AI" : "Try a conversation"}</Link>
      </div>
      {scene && <div className="scene-tip"><Lightbulb size={20}/>{scene.twist}</div>}
    </div> : scene && step === 0 ? <div className="lesson-panel">
      <h2>Read the scene</h2><p>{scene.goal} You’ll play the part in blue.</p>
      <div className="dialogue">{scene.turns.flat().map((line,i) => <div key={i}>
        <strong lang={languageTag(language)}>{line[column(language)]}</strong><Listen language={language} text={line[column(language)]}/><p>{line[0]}</p>
      </div>)}</div>
      <Tip scene={scene} language={language}/>
      <div className="lesson-buttons"><button className="go" onClick={()=>advance()}>Build the replies <ArrowRight/></button><button className="outline-action" onClick={()=>{
        const jump = queue.length+1;
        save({...book,resume:{id:scene.id,step:jump,helped:false}});
        setSession({...session,step:jump});scroll();
      }}>Skip to recall</button></div>
    </div> : <Challenge key={step} {...{card, build, advance, language, markHelp}} helpedBefore={!!session.helped} />}
  </div>;
}

function Art({scene}: {scene: Scene}) {
  return <Image src={`/illustrations/topic-${scene.art}.webp`} width={768} height={512} alt="" sizes="(max-width:760px) 85vw, 440px"/>;
}

function Tip({scene, language}: {scene: Scene; language: Language}) {
  return <div className="scene-tip"><Lightbulb size={20}/>{scene.tip[language]}</div>;
}

function Listen({language, text}: {language: Language; text: string}) {
  const [error,setError] = useState(false);
  useEffect(()=>()=>window.speechSynthesis?.cancel(),[]);
  if(language !== "german") return null;
  return <button type="button" className="listen-line" aria-label={"Listen to " + text} onClick={()=>{
    if(!window.speechSynthesis) return setError(true);
    window.speechSynthesis.cancel();
    const voice = new SpeechSynthesisUtterance(text);
    voice.lang = "de-DE"; voice.rate = .85;
    voice.onerror = e => { if(!["interrupted","canceled"].includes(e.error)) setError(true); };
    window.speechSynthesis.speak(voice);
  }}><Volume2 size={18}/>{error && "Audio unavailable"}</button>;
}

function Challenge({card,build,advance,language,markHelp,helpedBefore}: {
  card: Card; build: boolean; advance: (helped: boolean)=>void; language: Language;
  markHelp: ()=>void; helpedBefore: boolean;
}) {
  const {scene,turn} = card;
  const [partner,reply] = scene.turns[turn];
  const target = reply[column(language)];
  const cue = partner[column(language)];
  const tag = languageTag(language);
  const {saveWord,words} = useAccount();
  const saved = words.some(w => w.german === target && (w.language ?? "german") === language);
  const [saveError,setSaveError] = useState("");
  const [typed,setTyped] = useState("");
  const [picked,setPicked] = useState<number[]>([]);
  const [support,setSupport] = useState(0);
  const [helped,setHelped] = useState(helpedBefore);
  const [feedback,setFeedback] = useState<"retry"|"correct"|"shown">();
  const [listenOnly,setListenOnly] = useState(false);
  const [tiles] = useState(()=>{
    const list = target.replace(/[.,!?]/g,"").split(" ");
    for(let i=list.length-1;i>0;i--) {
      const j = Math.floor(Math.random()*(i+1));
      [list[i],list[j]]=[list[j],list[i]];
    }
    if(list.join(" ") === target.replace(/[.,!?]/g,"")) list.reverse();
    return list;
  });
  const answer = build ? picked.map(i=>tiles[i]).join(" ") : typed;
  const clean = (line: string) => line.replace(/[.,!?]/g,"");
  function assist(){
    setHelped(true);
    markHelp();
  }
  function check(){
    if (answersMatch(clean(answer),clean(target),language)) setFeedback("correct");
    else {assist();setFeedback("retry");}
  }
  function choose(indices: number[]) {setPicked(indices);setFeedback(undefined);}
  const finished = feedback === "shown" || feedback === "correct";
  return <section className="lesson-panel">
    <div className="role-cue">
      <Art scene={scene}/>
      <div>
        <strong lang={tag}>{listenOnly ? null : cue}</strong>
        <Listen language={language} text={cue}/>
        {!listenOnly && <details><summary>Translation</summary>{partner[0]}</details>}
        {language === "german" && <button className="quiet" onClick={()=>setListenOnly(!listenOnly)}><Headphones size={16}/> {listenOnly ? "Show text" : "Hide text"}</button>}
      </div>
    </div>
    <p>{build ? "Build your reply" : "Reply from memory"} · {languageNames[language]}</p>
    <h2>{reply[0]}</h2>
    {!finished && <form onSubmit={e=>{e.preventDefault();if(answer.trim())check();}}>
      {build ? <>
        <div className="tile-answer" lang={tag}>{picked.map((i)=><button type="button" key={i} onClick={()=>choose(picked.filter(n=>n!==i))}>{tiles[i]}</button>)}
          {!picked.length && <span lang="en">Tap the words in order</span>}
          {!!picked.length && <button type="button" aria-label="Undo last word" onClick={()=>choose(picked.slice(0,-1))}><Undo2 size={17}/></button>}
        </div>
        <div className="word-tiles" lang={tag}>{tiles.map((word,i)=><button type="button" disabled={picked.includes(i)} key={i} onClick={()=>choose([...picked,i])}>{word}</button>)}</div>
      </> : <input aria-label="Your reply" lang={tag} spellCheck={false} autoComplete="off" autoCorrect="off" value={typed} onChange={e=>{setTyped(e.target.value);setFeedback(undefined);}} placeholder={language==="chinese" ? "Type pinyin, tones optional" : "Type your reply"}/>}
      {feedback==="retry" && <p role="status">That differs from the scene. Try the wording you learned or show the reply to compare.</p>}
      {support>0 && <div className="scene-tip"><Lightbulb size={18}/><span lang={tag}>{support===1 ? firstLetterHint(target) : target}</span></div>}
      <div className="lesson-buttons">
        <button className="go" disabled={!answer.trim()}>Check reply <Check size={18}/></button>
        {support<2 && <button type="button" className="outline-action" onClick={()=>{assist();setSupport(support+1);}}>{support===0 ? "Hint" : "Show reply"}</button>}
        {support===2 && <button className="outline-action" type="button" onClick={()=>setFeedback("shown")}>Practice later</button>}
      </div>
    </form>}
    {finished && <div className="reply-result" role="status">
      <p>{feedback==="shown" ? "Here’s the model reply" : "You’ve got it!"}</p>
      <strong lang={tag}>{target}</strong><Listen language={language} text={target}/>
      <Tip scene={scene} language={language}/>
      <div className="lesson-buttons">
        <button className="go" onClick={()=>advance(helped)}>Continue <ArrowRight size={18}/></button>
        <button className="outline-action" disabled={saved} onClick={async()=>{
          try { await saveWord({german:target,english:reply[0],language});setSaveError(""); }
          catch {setSaveError("Couldn’t save this reply. Try again.");}
        }}><Bookmark size={16}/>{saved ? "Saved to My words" : "Save reply"}</button>
      </div>{saveError}
    </div>}
  </section>;
}
