"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { BookOpen, Languages, Mic, Plus, Send, SlidersHorizontal, Square, Volume2, VolumeX, X } from "lucide-react";
import { scenes } from "@/lib/scenes";
import { Header } from "./header";
import { useLanguage } from "./language-provider";
import { FeedbackCard, Words, speak } from "./feedback";
import {
  defaults, topics, levels, languageNames, languageTag, request,
  type Language, type Message, type Reply, type Settings, type Vocabulary,
} from "@/lib/practice";

type ChatMessage = Message & { vocabulary?: Vocabulary[] };

const greetings: Record<typeof topics[number], [string, string, string]> = {
  "Everyday life": ["Hey, wie läuft dein Tag? 😊", "Hāi, nǐ jīntiān guò de zěnmeyàng? 😊", "Hey, how’s your day going? 😊"],
  "Travel & adventure": ["Wo wärst du jetzt am liebsten?", "Nǐ xiànzài zuì xiǎng qù nǎr?", "Where would you most like to be right now?"],
  "Food & cafés": ["Ich hab Hunger 😅 Was isst du heute?", "Wǒ è le 😅 Nǐ jīntiān chī shénme?", "I’m hungry 😅 What are you eating today?"],
  "Work & study": ["Hey, woran arbeitest du gerade?", "Hāi, nǐ zuìjìn zài máng shénme?", "Hey, what are you working on these days?"],
  "People & culture": ["Was hörst du gerade für Musik?", "Nǐ zuìjìn zài tīng shénme yīnyuè?", "What music are you listening to lately?"],
  "Ideas & opinions": ["Lieber Stadt oder Land?", "Nǐ gèng xǐhuan chéngshì háishi xiāngcūn?", "City or countryside?"],
};

function greeting(settings: Settings): ChatMessage {
  const [de, zh, translation] = greetings[settings.topic as typeof topics[number]];
  return { role: "assistant", text: settings.language === "chinese" ? zh : de, translation };
}

function Bubble({ message, language }: { message: ChatMessage; language: Language }) {
  const [panel, setPanel] = useState<"english" | "words" | "feedback" | null>(null);
  const mine = message.role === "user";
  const { translation, vocabulary, feedback } = message;
  return (
    <div className={mine ? "chat-turn mine" : "chat-turn"}>
      <div className="chat-text">
        <span className="sr-only">{mine ? "You" : "Fluen"}</span>
        <p lang={languageTag(language)}>{message.text}</p>
      </div>
      <div className="turn-actions">
        {translation && <button aria-expanded={panel === "english"} onClick={() => setPanel(panel === "english" ? null : "english")}>
          <Languages size={15}/>English</button>}
        {!mine && language === "german" && <button aria-label="Listen to this reply" onClick={() => speak(message.text, language)}><Volume2 size={16}/></button>}
        {!!vocabulary?.length && <button aria-expanded={panel === "words"} onClick={() => setPanel(panel === "words" ? null : "words")}>
          <BookOpen size={15}/>Words</button>}
        {feedback && <button aria-expanded={panel === "feedback"} onClick={() => setPanel(panel === "feedback" ? null : "feedback")}>
          {feedback.correct ? "View feedback" : "See suggestion"}</button>}
      </div>
      {panel === "english" && <p className="chat-english">{translation}</p>}
      {panel === "words" && vocabulary && <Words words={vocabulary} language={language}/>}
      {panel === "feedback" && feedback && <FeedbackCard feedback={feedback} language={language}/>}
    </div>
  );
}

type Recognition = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult:
    | ((event: {
        results: {
          length: number;
          [key: number]: { [key: number]: { transcript: string } };
        };
      }) => void)
    | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
};
type SpeechWindow = Window & {
  SpeechRecognition?: new () => Recognition;
  webkitSpeechRecognition?: new () => Recognition;
};
export function Conversation({sceneId}: {sceneId?: string}) {
  const { language } = useLanguage();
  return <Chat key={language} sceneId={sceneId}/>;
}

function Chat({sceneId}: {sceneId?: string}) {
  const { language: selectedLanguage } = useLanguage();
  const [scene, setScene] = useState(() => scenes.find(item => item.id === sceneId));
  const opening = scene?.turns[0][0];
  const [settings, setSettings] = useState<Settings>(() => scene ? {
    ...defaults, language: selectedLanguage,
    topic: topics[["everyday","travel","food","work","culture","ideas"].indexOf(scene.art)],
    level: levels[Math.floor(scenes.indexOf(scene) / 6)]
  } : { ...defaults, language: selectedLanguage }),
    [messages, setMessages] = useState<ChatMessage[]>(() => opening ? [{
      role:"assistant", text:opening[selectedLanguage === "german" ? 1 : 2], translation:opening[0]
    }] : [greeting(settings)]),
    [text, setText] = useState(""),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [failed, setFailed] = useState(""),
    [autoSpeak, setAutoSpeak] = useState(false),
    [listening, setListening] = useState(false),
    [voiceAvailable, setVoiceAvailable] = useState(false),
    [session, setSession] = useState(0);
  const thread = useRef<HTMLDivElement>(null);
  const options = useRef<HTMLDialogElement>(null);
  const language = settings.language ?? "german";
  const chinese = language === "chinese";
  const target = languageNames[language];
  const recognition = useRef<Recognition | null>(null),
    controller = useRef<AbortController | null>(null),
    compose = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    const w = window as SpeechWindow;
    setVoiceAvailable(!!(w.SpeechRecognition || w.webkitSpeechRecognition));
    return () => {
      recognition.current?.abort();
      controller.current?.abort();
      window.speechSynthesis?.cancel();
    };
  }, []);
  useEffect(() => {
    const log = thread.current;
    if (log) log.scrollTop = log.scrollHeight;
  }, [messages, busy]);

  async function send(retry = false) {
    const value = retry ? failed : text.trim();
    if (busy || listening || !value || (failed && !retry)) return;
    const next: ChatMessage[] = [...messages, { role: "user", text: value }];
    setMessages(next);
    if (!retry) setText("");
    setFailed("");
    setBusy(true);
    setError("");
    compose.current?.focus();
    window.speechSynthesis?.cancel();
    const abort = new AbortController();
    controller.current = abort;
    try {
      // Keep local learning panels out of the conversation history.
      const history = next.slice(-20).map(({ role, text }) => ({ role, text }));
      const encoder = new TextEncoder();
      while (history.length > 1 && encoder.encode(JSON.stringify(history)).length > 28000) history.shift();
      const result = await request<Reply>("chat", { settings, sceneId: scene?.id, messages: history }, abort.signal);
      if (abort.signal.aborted) return;
      setMessages([...messages,
        { role: "user", text: value, feedback: result.feedback },
        { role: "assistant", text: result.reply, translation: result.translation, vocabulary: result.vocabulary },
      ]);
      if (autoSpeak) speak(result.reply, language);
    } catch (e) {
      if (abort.signal.aborted) return;
      setMessages(messages);
      setFailed(value);
      setError(e instanceof Error ? e.message : "Please try again.");
    } finally {
      if (!abort.signal.aborted) setBusy(false);
    }
  }

  function reset(value = settings) {
    controller.current?.abort();
    recognition.current?.abort();
    window.speechSynthesis?.cancel();
    setListening(false);
    setBusy(false);
    setSettings(value);
    setScene(undefined);
    setMessages([greeting(value)]);
    setFailed("");
    setText("");
    setError("");
    setSession(previous => previous + 1);
  }
  function toggleMic() {
    if (listening) {
      recognition.current?.stop();
      return;
    }
    window.speechSynthesis?.cancel();
    const w = window as SpeechWindow;
    const Constructor = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Constructor) return;
    const mic = new Constructor();
    recognition.current = mic;
    mic.lang = "de-DE";
    mic.continuous = false;
    mic.interimResults = true;
    const before = text.trim();
    setError("");
    mic.onresult = (e) => {
      let transcript = "";
      for (let i = 0; i < e.results.length; i++)
        transcript += e.results[i][0].transcript;
      setText((before ? before + " " : "") + transcript);
    };
    mic.onerror = (e) => {
      setListening(false);
      if (e.error !== "aborted")
        setError(
          e.error === "not-allowed"
            ? "Microphone permission is blocked. Allow it in your browser’s site settings, or type your reply."
            : e.error === "no-speech"
              ? "We didn’t catch that. Try the microphone again."
              : "Voice recognition isn’t available right now. You can still type your reply.",
        );
    };
    mic.onend = () => {
      setListening(false);
      compose.current?.focus();
    };
    try {
      mic.start();
      setListening(true);
    } catch {
      setError("The microphone couldn’t start. Please try again.");
    }
  }
  return (
    <>
      <Header active="speak" />
      <main className="practice-main chat-main">
        <section className="chat-room" aria-label="Conversation">
          <div className="chat-bar">
            <Image src="/icon.svg" width={42} height={42} unoptimized alt="" />
            <div className="chat-title">
              <h1>Fluen <span>AI</span></h1>
              <p>{settings.level} · {scene?.title ?? settings.topic}</p>
            </div>
            {!chinese && <button aria-label="Read replies aloud" title="Read replies aloud" aria-pressed={autoSpeak}
              onClick={() => { setAutoSpeak(!autoSpeak); if (autoSpeak) window.speechSynthesis?.cancel(); }}>
              {autoSpeak ? <Volume2 size={20}/> : <VolumeX size={20}/>}
            </button>}
            <button aria-label="Chat settings" title="Chat settings" disabled={busy || listening} onClick={() => options.current?.showModal()}>
              <SlidersHorizontal size={19}/>
            </button>
            <button aria-label="New conversation" title="New conversation" disabled={busy || listening} onClick={() => {
              if ((!text && !failed && messages.length <= 1) || window.confirm("Start a new chat? This conversation will be cleared.")) reset();
            }}><Plus size={23}/></button>
          </div>
          {scene && <p className="chat-goal">{scene.twist}</p>}
          <div className="chat-thread" ref={thread} role="log" aria-label="Messages">
            {messages.map((message, index) => <Bubble key={session + "-" + index} message={message} language={language}/>)}
            {failed && <div className="chat-turn mine">
              <div className="chat-text"><p>{failed}</p></div>
              <div className="turn-actions">
                <span>Not sent</span>
                <button onClick={() => void send(true)}>Retry</button>
                <button disabled={!!text} onClick={() => {
                  setText(failed); setFailed(""); setError(""); compose.current?.focus();
                }}>Edit</button>
                <button onClick={() => { setFailed(""); setError(""); }}>Discard</button>
              </div>
            </div>}
            {busy && <div className="chat-dots" role="status"><span className="sr-only">Fluen is typing</span><i/><i/><i/></div>}
          </div>
          {error && <p className="chat-error" role="alert">{error}</p>}
          <form className="chat-input" onSubmit={event => { event.preventDefault(); void send(); }}>
            <textarea rows={1} ref={compose} aria-label={`Your ${target} message`} lang={languageTag(language)}
              placeholder={listening ? "Listening…" : chinese ? "Message in pinyin, tones optional…" : "Message in German…"}
              value={text} readOnly={listening} maxLength={4000} onChange={event => setText(event.target.value)}
              onKeyDown={event => {
                if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                  event.preventDefault();
                  void send();
                }
              }} />
            {!chinese && voiceAvailable && !failed && <button type="button" className={listening ? "recording" : ""}
              aria-label={listening ? "Stop recording" : "Speak in German"} disabled={busy} onClick={toggleMic}>
              {listening ? <Square size={18}/> : <Mic size={21}/>}
            </button>}
            <button className="chat-send" disabled={!text.trim() || busy || listening || !!failed} aria-label="Send message"><Send size={19}/></button>
          </form>
        </section>
        <dialog ref={options} className="chat-options" aria-labelledby="chat-options-title">
          <form key={session} onSubmit={event => {
            event.preventDefault();
            const data = new FormData(event.currentTarget);
            const level = levels.find(item => item === data.get("level")) ?? settings.level;
            const topic = topics.find(item => item === data.get("topic")) ?? settings.topic;
            options.current?.close();
            reset({ ...settings, level, topic });
          }}>
            <button type="button" onClick={() => options.current?.close()} aria-label="Close settings"><X size={20}/></button>
            <h2 id="chat-options-title">Chat settings</h2>
            <label>Level<select name="level" defaultValue={settings.level}>{levels.map(level => <option key={level}>{level}</option>)}</select></label>
            <label>Topic<select name="topic" defaultValue={settings.topic}>{topics.map(topic => <option key={topic}>{topic}</option>)}</select></label>
            <p>Starting a new chat clears this conversation.</p>
            <button className="button primary">Start new chat</button>
          </form>
        </dialog>
      </main>
    </>
  );
}
