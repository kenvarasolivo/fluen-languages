import type { Metadata, Viewport } from "next";
import "@fontsource-variable/nunito";
import "./globals.css";
import "./practice.css";
import "./free-writing.css";
import { LanguageProvider } from "@/components/language-provider";
import { AccountProvider } from "@/components/account-provider";
import { PwaRegistration } from "@/components/pwa";
export const metadata: Metadata = {
  applicationName: "Fluen",
  appleWebApp: { capable: true, title: "Fluen", statusBarStyle: "default" },
  icons: {
    icon: { url: "/icon.svg", type: "image/svg+xml", sizes: "any" },
    apple: "/icons/apple-touch-icon.png",
  },
  title: "Fluen — Language in action",
  description:
    "The output-first language learning app. Turn what you know into what you can say through writing, conversation, and clear AI feedback. German and Chinese (pinyin) available now.",
};
export const viewport: Viewport = { themeColor: "#f5f7fc", viewportFit: "cover" };
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body><PwaRegistration /><AccountProvider><LanguageProvider>{children}</LanguageProvider></AccountProvider></body>
    </html>
  );
}
