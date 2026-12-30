import { Header, Footer } from "@/components/header";
import { Lessons } from "@/components/lessons";
import "./lessons.css";

export default function Home() {
  return <>
    <Header active="lessons" />
    <main className="practice-main"><Lessons /></main>
    <Footer />
  </>;
}
