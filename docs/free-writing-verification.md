# Free writing verification

Journeys derived from the feature request: express ideas in the selected language (German or Chinese pinyin); explicitly request inline corrections without losing the original meaning or text; save and reopen both versions in a private account library.

## Automated evidence

- RED: `node scripts/free-writing-test.mjs` executed the valid-paragraph assertion against placeholder exports and failed (`false !== true`). Checkpoint: `d3cf6a5`.
- GREEN: `npm run test:writing` passes input validation, exact per-line response alignment, malformed provider output rejection, blank paragraphs, lossless inline changes including repeated words and the large-line fallback, explicit AI opt-in, malformed requests, missing API configuration and provider errors.
- The same command runs the additive migration twice in PGlite and verifies saved original/review round trips, cross-account reads and writes, anonymous access rejection, constraints, and deletion when an account is deleted.
- `npm run typecheck`, `npm run test:bank`, `npm run test:feedback`, `npm run test:supabase`, `npm run test:pwa`, and `npm run build` passed.
- A live local `/api/free-write` request using the configured Gemini provider returned HTTP 200 with corrected word order, articles, vocabulary and prepositions; the original strings and empty line were retained exactly.

## Browser evidence

Headless Chrome exercised the actual React UI with mocked AI and Supabase HTTP responses: guest feedback, clean/inline views, exact original retention, cross-tab sign-in retaining the guest draft and result, failed save then successful retry, saving both versions, reopening, responsive review, sign-out clearing private content, and AI failure preserving the draft. No browser runtime errors occurred. The browser harness and screenshots are local QA artifacts under the ignored `.local-backups/` directory; the committed deterministic route and database checks run with `npm run test:writing`.

The interface inspector passed at 1440, 768 and 390 pixels with zero failures. Its one warning concerns unequal editor/library heights: the compact library deliberately stays content-sized alongside the writing area rather than adding empty padding. All desktop, tablet, phone and reviewed-state screenshots were inspected. Existing Fluen typography, palette and component conventions were retained; no new visual direction, imagery or sample content ships.

ROUND 1
Seen in one second: a quiet German writing desk inside Fluen.
Idea (one sentence): write your ideas first, then review gentle changes in place.
Live thing: editable paragraph with inline and clean feedback views.
Layout words by section: editor=main workspace / library=compact right rail / feedback=line review.
Scores: design 7 · usability 6 · creativity 7 · content 8 → overall 6.9
Caps applied: usability reduced for a wrapped phone navigation row and a too-short editor.
Top three problems: phone navigation wrapped to two rows; inherited textarea CSS reduced writing space; adjacent deleted/replacement words needed separation.
Fixes: five-column phone navigation, correctly scoped editor height, a small margin between adjacent replacement marks.

ROUND 2
Seen in one second: free writing in German with a clear check action.
Idea (one sentence): write your ideas first, then review gentle changes in place.
Live thing: editable paragraph, inline changes, clean view, private saved versions.
Layout words by section: editor=main workspace / library=compact right rail / feedback=line review.
Scores: design 8 · usability 8 · creativity 7 · content 8 → overall 7.8
Caps applied: none for the app-screen scope.
Remaining limitation: the editor and compact library have different heights by design.

## Deployment and limits

`npm run supabase:setup` could not connect to the configured database: the server rejected the connection (PostgreSQL code `XX000`). No remote migration success is claimed. Apply `supabase/migrations/202611260001_free_writing.sql` using a working connection or Supabase SQL Editor before account saving is available. Local PostgreSQL policy tests passed; browser persistence used mocked HTTP responses, not a real signed-in account. AI meaning preservation is instructed, not mechanically guaranteed. No numerical coverage percentage was collected.

The migration is additive and preserves existing tables. To roll back the feature, deploy the previous app while retaining the new table and its saved writing; any eventual table removal should be a separate migration after exporting retained writing.

## Multilingual follow-up

- RED: `npm run test:writing` failed with `200 !== 400` because an unsupported language reached AI. Checkpoint: `036d501`.
- GREEN: the same command now verifies German and Chinese routing, invalid language rejection, pinyin-specific coaching rules, rejection of Han characters in corrected text, and Chinese output with exact original lines retained.
- PostgreSQL tests apply `202611260002_free_writing_languages.sql` twice, prove existing paragraphs retain German, save Chinese writing with its language, filter each language independently, and reject unsupported language values. Account access tests continue passing for both languages.
- Browser checks cover changing the shared language selector, preserving separate drafts, pinyin language tags, Chinese corrections, saving and reopening a Chinese paragraph, independent saved libraries, and clearing both language desks on sign-out. AI/Supabase responses are mocked for these browser checks.
- A live Chinese Gemini request returned HTTP 200, replaced English vocabulary gaps with pinyin, supplied correct tone marks without flagging tone-free input, retained original lines and preserved the blank paragraph.
- Type checking, production build and the existing bank, feedback, Supabase and PWA suites passed again.
- Both free-writing migrations must be applied before multilingual account saving works. The previously rejected remote database connection has not been changed or successfully used.

## Optional starter questions

- User journey: find an open-ended starting point, try a different question, or write without one, in either supported language.
- RED: `npm run test:writing` failed with `Free writing offers optional starter questions` because the prompt bank was missing. Checkpoint: `cc21038`.
- GREEN: the same suite checks at least 16 distinct questions per registered language, English support text, matching question coverage across languages, daily-life/learning questions, and pinyin-only Chinese prompts.
- Browser checks cycle all 16 German questions without repeats, verify wraparound, hide and restore the suggestion, preserve the draft, and show Chinese pinyin with the matching English translation. Existing free-writing browser flows still pass.
- Prompts are authored content and require no provider calls, new database columns or new dependencies. They are optional inspiration, not a grading reference.
- Production build and type checking passed. The responsive inspector reported zero failures at desktop, tablet and phone sizes; all generated screenshots were reviewed. Its compact-library height warning remains intentional.
- The first full browser run timed out during mocked cross-tab authentication. A repeat against the warmed development server passed the complete flow, including all new starter controls; this harness timing limitation is not hidden.

ROUND 3 (starter questions)
Seen in one second: a German or pinyin question offers a way into the writing desk.
Idea (one sentence): offer a gentle starting point while leaving the learner free to choose their subject.
Live thing: 16-question cycle, hide/restore controls, unchanged draft.
Layout words by section: editor=prompt then writing area / library=compact right rail / feedback=line review.
Scores: design 8 · usability 8 · creativity 7 · content 9 → overall 8.0
Caps applied: none for the app-screen scope.
Remaining limitations: the phone editor needs a scroll when the optional question is shown; questions can be hidden to recover space. The library stays content-sized.
