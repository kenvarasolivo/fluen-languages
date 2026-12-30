# Fluen

An output-first language learning app for writing and conversation. German and Mandarin Chinese (pinyin only) are available now. Supabase email/password accounts store saved vocabulary and writing progress across devices. Guests can practice with browser storage.

## Brand

**Fluen — Language in action.** An output-first language learning app. The promise: turn what you know into what you can say. Every practice session asks learners to produce language through writing or conversation, understand their feedback, and use what they learn in the next attempt. The brand speaks to language learners broadly; German and Mandarin Chinese (pinyin only) are available. Keep current availability explicit.

The interface uses bold sky-blue backgrounds, rounded panels, tactile buttons, and expressive illustrated characters. The selling point is active language learning through output: learn by writing, speaking, and applying feedback. Conversation supports spoken dictation and typed replies; pronunciation is not assessed.

Every learning feature must support all languages registered in `lib/practice.ts` and follow the shared language selector. Keep prompts, feedback, saved records and accessible language tags scoped to the selected language. Chinese uses Latin pinyin, with optional input tone marks and standard tone-marked model text. Avoid language-specific feature restrictions unless the underlying capability genuinely requires one (for example, browser speech support).

Correct answers get a cheerful character bounce and confetti celebration. Incorrect answers get a gentle movement, encouraging guidance, and a retry of the same sentence. There are no points, streaks, game levels, or win/loss counters. Animations respect reduced-motion preferences. Illustration prompts and generation details live in `docs/illustrations.md`.

## Run

`npm install`, then `npm run dev`. Open http://localhost:3000.

Keep `GEMINI_API_KEY` in `.env.local` or `.env`. Optional `GEMINI_MODEL` overrides the default `gemini-3.1-flash-lite`, configured for minimal thinking. Existing environment files are preserved; keys stay on the server. Temporary upstream 503/504 errors are retried once, using the same Lite model. Quota errors are not retried, and there is no fallback to Flash or Pro.

## Install as an app (PWA)

Fluen includes a web app manifest, standalone display, home-screen icons, and a production service worker, using [Next.js PWA support](https://nextjs.org/docs/app/guides/progressive-web-apps). Serve the production build over HTTPS (localhost also works): `npm run build`, then `npm start`.

In Chrome/Edge, use **Install Fluen** in the footer when the browser offers installation, or the browser's install menu. On iPhone/iPad, open Fluen in Safari and use **Share → Add to Home Screen**. Installed apps open directly to free writing; the manifest also includes writing, conversation, and vocabulary shortcuts for supporting platforms.

Offline navigation shows a branded reconnect screen once the worker has installed. Full offline page loading is not supported. An already-open writing session can still use its loaded exercise bank and manual checking; AI feedback, conversations, sign-in, and account sync need the network. The worker caches only the reconnect screen and icons, never account pages, API responses, or Supabase traffic. Updates take effect after existing app windows close, without reloading an active exercise. Increment the cache version in `public/sw.js` when updating the offline screen or icons. Worker registration is disabled in development.

Run `npm run test:pwa` to check offline fallback, precached files, cache cleanup, and network-only handling of API, account, and Next.js router traffic.

## Practice

- `/lessons` — 18 illustrated dialogues per language. Read the exchange, assemble three replies, then recall them from memory. Hints and retries in recall bring a line back after ten minutes. Unaided replies are due after 1, 3, 7, 14 and 30 days. Reviews cover up to six lines at once. Each scene includes an optional AI conversation with a new goal. Lesson progress, one active lesson and review dates are local to the browser, account and language. Saving individual replies to My words uses normal vocabulary sync.
- `/` — landing page (also accessible via `/about`)
- `/write` — English-to-German or Chinese pinyin translation, A1–C2, six topics, single sentences or two ideas joined with a connector. Hints, model translations, and AI corrections that accept valid alternatives.
- `/speak` — German or Chinese pinyin AI chat, short conversational replies, on-demand corrections, vocabulary and English translations, microphone dictation, and German read-aloud.
- `/words` — vocabulary with search, playback, and removal; synced to Supabase when signed in.
- `/learn-words` — complete beginner practice: 48 useful words per language in six sets, English prompts and target-language answers, hints, answer reveal, German playback, and saved mastery. German nouns include articles; bare nouns also count. Pinyin tones are optional. Revealing a word does not count as mastery. Learners can save words to their collection and move into sentence practice.
- `/login` — email/password sign-in and account creation.
- `/free-write` — open-ended writing in the selected language (German or Chinese pinyin, up to 6,000 characters). Write without spellcheck interruptions, then explicitly request AI feedback. Switch to English translation mode to translate words, mixed-language phrases or paragraphs with short vocabulary notes. Saved translations reopen with both versions. Inline edits and English explanations keep the original text and paragraph breaks; a clean corrected view is also available. Chinese input accepts missing or incorrect tones and displays standard pinyin tone marks in corrections. Each language keeps its own in-session draft, feedback and saved library when switching languages. Signed-in learners can save both versions, reopen saved writing and delete entries. Sign-in opens in a new tab to keep a guest's current draft and feedback.

Microphone input uses browser SpeechRecognition, usually available in Chrome/Edge. It needs microphone permission and HTTPS or localhost. The browser/provider may process speech remotely. Dictation creates editable text; send it to receive feedback. Read-aloud uses browser speech synthesis, and German voice quality depends on installed voices. Conversation is turn-based; pronunciation is not assessed.

Writing practice defaults to English prompts with German (or Chinese pinyin) answers; the direction selector also supports translating into English. Sentences remain the main learning mode. The preloaded bank contains 372 standalone German sentences and 144 two-idea exercises, plus 108 Chinese pinyin sentences and 144 two-idea exercises across all six levels and topics. The German expansion adds 192 hand-authored practical prompts, weighted toward beginners: asking for help, appointments, shopping, transport, meals, work, and relationships. Each prompt includes complete word-by-word meanings. Each connected pool includes “and,” “but,” “because,” and “although,” with authored reasons and contrasts that fit the topic. The prompt names the required connector meaning, hints show the target connector and word order, and AI checking accepts equivalent connectors while requiring the requested relationship. Questions, hints, vocabulary and model translations work without an API key. Reroll instantly replaces the question, clears the current attempt and animates the new prompt (respecting reduced-motion preferences). Prompts do not repeat within the selected pool until all have been seen; exhausted pools revisit the least recently seen question. The sentence API also uses this bank without calling Gemini.

Writing practice offers two explicit options: **Check myself** instantly reveals the authored model answer and vocabulary for learners to compare with their own writing, without grading or any API call; **Check with AI** requests correctness feedback and corrections. Manual checking allows retrying the same sentence or moving on, and Ctrl/Cmd + Enter reveals the model answer. The check API requires `useAI: true` before an unmatched answer can reach Gemini; model-answer matches still use its free deterministic shortcut. Conversation also uses Gemini. AI failures show error messages and retry paths. Guest vocabulary belongs to this browser and is lost if its storage is cleared. Signed-in vocabulary and writing progress are saved to the user?s Supabase account.

The vocabulary section explains every word in sentence order, including pronouns, articles, connectors and grammatical particles. Built-in exercises use authored contextual meanings; AI feedback and chat are instructed to provide the same complete breakdown. Chinese model answers and AI feedback show correct pinyin tone marks even when the learner's accepted answer omits them.

Select Chinese (pinyin) in practice settings for Mandarin written entirely in Latin pinyin. Checking ignores missing or incorrect tone marks, optional tone numbers, punctuation, capitalization and syllable spacing. Type ü as u, v or u: on a standard keyboard. The same rules apply to AI feedback on alternative answers and chat messages. Chinese voice features are disabled because browser speech services do not reliably support pinyin text. Saved words retain their language; older saved words default to German.

## Supabase setup

Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in `.env.local` (the legacy `NEXT_PUBLIC_SUPABASE_ANON_KEY` is also supported). The browser uses the public API key and the signed-in user's token. Row-level security restricts every record to its owner. Keep the service-role key server-side; never give it a `NEXT_PUBLIC_` prefix.

Run `supabase/migrations/202610070001_fluen.sql` in Supabase SQL Editor to create the two Fluen tables and access policies. Enable Email authentication and configure the Site URL and allowed redirect URLs for the app's addresses, including `http://localhost:3000/login` in development. With email confirmation enabled, new users confirm their email before signing in.

To replace the old app's tables, first run `npm run supabase:backup`; it saves all inspected legacy table rows in the git-ignored `.local-backups/` directory. This is a row export, not a full schema/Auth/Storage backup. Then run `supabase/cleanup-legacy.sql` in SQL Editor. It removes the 13 inspected legacy tables, their dependent objects through `CASCADE`, and signup triggers referencing the old `profiles` table. Existing Auth accounts, Storage and Fluen tables are preserved. Both SQL files are transactional and support reruns.

Alternatively, add `SUPABASE_DB_URL` (a PostgreSQL connection string from Supabase Connect) or `SUPABASE_ACCESS_TOKEN` (a personal management token) to `.env.local`, then run `npm run supabase:setup -- --cleanup-legacy`. This backs up legacy rows, applies the migration, and removes legacy tables. Omit `--cleanup-legacy` to create only the Fluen tables. URL, anon key and service-role key alone cannot execute schema migrations. Scripts never log credentials.

Signed-in saved words and completed writing exercises sync to Supabase. Guest data stays in this browser and is kept separate from account data; signing out restores guest data. Guest words and progress are not automatically imported into an account. Failed progress writes remain queued during the current page session and are retried by **Retry sync**. Other devices' changes are loaded when the app is reopened. Conversation history is not persisted.

Run `npm run test:supabase` to verify actual PostgreSQL access policies, duplicate completion handling, account deletion and legacy signup-hook cleanup using a local PGlite database.

Free writing also requires `supabase/migrations/202611260001_free_writing.sql`. Apply it in Supabase SQL Editor, or run `npm run supabase:setup` with a working database connection; setup applies migrations in order without legacy cleanup by default. The new `fluen_paragraphs` table stores the original, corrected text and line feedback, with owner-only access and account-deletion cleanup. Guest paragraphs are not persisted. AI checking uses the existing server-only Gemini configuration. `npm run test:writing` covers input/output validation, exact text reconstruction, the AI route with a deterministic provider, and the migration against PostgreSQL via PGlite.

Also apply `supabase/migrations/202611260002_free_writing_languages.sql` to add each paragraph's language; existing paragraphs default to German. `npm run supabase:setup` now applies all three migrations in order. Saved writing is filtered by the current language, and pinyin feedback rejects Chinese characters in corrected text and explanations while preserving the original exactly.

Free writing offers 16 optional starter questions per language, covering your day, learning, memories, relationships, feelings, food and future plans. Questions appear in German or tone-marked pinyin with an English translation. **Another question** cycles through the full set before repeating. **Write without a question** hides the suggestion; **Need an idea?** restores it. These actions preserve the current draft and feedback and make no AI requests.

## Checks

`npm run typecheck`, `npm run test:bank`, `npm run test:feedback`, `npm run test:supabase` and `npm run build`. The bank tests cover all settings, pool cycling, provider-free question and model-answer API paths, and explicit AI opt-in for unmatched answers. Feedback tests cover accessible announcements, correctness celebrations without scores, and reduced-motion support.
