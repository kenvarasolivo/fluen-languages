import type { Metadata } from "next";
import { FreeWriting } from "@/components/free-writing";

export const metadata: Metadata = {
  title: "Free writing · Fluen",
  description: "Express your ideas freely in German or Chinese pinyin, get gentle inline corrections, and save both versions.",
};
export default function FreeWritePage() { return <FreeWriting />; }
