import Link from "next/link";
import Image from "next/image";
import { ArrowDown, ArrowRight, ArrowUpRight } from "lucide-react";
import { Header, Footer } from "@/components/header";
import { PracticeSaveHint } from "@/components/guest-save-notice";
import { LandingDemo, PracticeChooser } from "@/components/landing-demo";
import "./landing.css";

export default function Home() {
  return <div className="fluen-landing">
    <Header />
    <main>
      <section className="landing-hero" aria-labelledby="landing-title">
        <div className="hero-stage">
          <h1 id="landing-title"><span>LANGUAGE</span><span>IN ACTION.</span></h1>
          <div className="hero-sculpture"><Image src="/illustrations/fluen-conversation-sculpture.png" alt="Glossy blue and orange speech bubbles saying Hallo! and 你好" width={1536} height={1024} priority sizes="(max-width: 700px) 100vw, 65vw" /></div>
          <span className="hero-side-note">A little practice.<br />A whole new voice.</span>
          <a href="#how-it-works" className="hero-discover" aria-label="Explore how Fluen works"><ArrowDown size={22} /></a>
        </div>
        <div className="hero-invitation">
          <p>Learn a language by using it.<br />Your thoughts. Your words. Real conversations.</p>
          <Link href="/free-write" className="landing-button">Start practicing <ArrowUpRight size={20} /></Link>
          <PracticeSaveHint />
        </div>
        <div className="hero-bottom"><span>German &amp; Chinese (pinyin)</span><span>From your first words to your own voice.</span><span>A1–C2. At your pace.</span></div>
      </section>
      <section className="landing-method" id="how-it-works" aria-labelledby="method-title">
        <div className="cafe-scene">
          <h2 id="method-title">Start with<br />a coffee.</h2>
          <p>Try ordering in German or Chinese. Pick the missing word and see why it fits.</p>
          <Image src="/illustrations/topic-food.webp" width={768} height={512} alt="Two friends at a café" sizes="(max-width: 760px) 68vw, 36vw" />
        </div>
        <LandingDemo />
      </section>
      <section className="landing-practice" id="practice" aria-labelledby="practice-title">
        <h2 id="practice-title">How do you want to practice?</h2>
        <PracticeChooser />
      </section>
      <section className="landing-close" aria-labelledby="close-title">
        <svg viewBox="0 0 900 160" fill="none" aria-hidden="true">
          <path d="M0 113C145 184 332 152 310 78C292 17 194 59 264 114C310 150 416 124 442 85" stroke="#7993ec" strokeWidth="3" strokeLinecap="round" strokeDasharray="7 12"/>
          <path fill="#ff9052" d="M568 18q3 19 18 21-15 2-18 21-2-19-18-21 16-2 18-21M608 67q1 10 10 11-9 1-10 11-2-10-10-11 8-1 10-11"/>
        </svg>
        <Image src="/icon.svg" unoptimized width={100} height={100} alt="" />
        <h2 id="close-title">What’s on your mind?</h2>
        <p>Write a few lines about your day, then ask for AI feedback.</p>
        <Link href="/free-write" className="landing-button">Start writing <ArrowRight size={20} /></Link>
      </section>
    </main>
    <Footer />
  </div>;
}
