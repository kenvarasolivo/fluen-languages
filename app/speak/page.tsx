import { Conversation } from "@/components/conversation";
export default async function SpeakPage({searchParams}: {searchParams: Promise<{scene?: string}>}) {
  const {scene} = await searchParams;
  return <Conversation key={scene} sceneId={scene} />;
}
