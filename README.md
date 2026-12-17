# Little Pages

A parent’s workspace for illustrated learning pages, printable books, and activities to explore together. The interface and learning content support **English, German, Italian, French, and Spanish** independently.

## Start

Requires **Node.js 22.9 or later** and `npm ci`. The server uses `pg`; the standalone browser app has no runtime dependencies.

The current workspace has an isolated PostgreSQL database configured in the ignored `.env` file. Start the app with:

```sh
npm ci
npm run db:setup
npm run dev
```

Open http://127.0.0.1:4173. The server prints whether it uses PostgreSQL or browser storage. Without database environment variables it serves the local-storage app. `PORT=8080 npm run dev` chooses another port.

For a new installation, copy `.env.example` to `.env`, supply a PostgreSQL connection, then run the commands above. Use either `DATABASE_URL` or standard `PGHOST`, `PGPORT`, `PGDATABASE`, `PGUSER`, and `PGPASSWORD`. URL passwords must be percent-encoded; the separate `PG*` variables accept the raw password. Keep credentials out of source control.

For a directly openable app without a server:

```sh
npm run build:standalone
open outputs/little-pages.html
```

The generated HTML includes application code, styles, the vocabulary snapshot, SVG illustrations, and all 47 real nature-game photos with their credits. It stores work locally and does not connect to PostgreSQL. Web fonts are optional external resources; system fonts work offline. Speech depends on the browser and installed language voices.

### Isolated local PostgreSQL

The configured native PostgreSQL 14 cluster lives in `.local/pgdata`, listens only on **127.0.0.1:55432**, and has a dedicated `little_pages` database and password-protected role. Its Unix socket is in `.local/`. Credentials are already stored privately in `.env`; do not recreate or reinitialize the existing cluster.

If it is stopped, run this from the repository root (with PostgreSQL tools on `PATH`):

```sh
pg_ctl -D .local/pgdata -l .local/postgres.log -o "-h 127.0.0.1 -p 55432 -k $PWD/.local" start
npm run db:setup
npm run dev
```

To stop just this cluster after stopping the app and importer:

```sh
pg_ctl -D .local/pgdata stop -m fast
```

An alternative fresh local environment is `compose.yaml`, with PostgreSQL 17, a persistent named volume, a one-off migration service, and a read-only application container. Set `POSTGRES_PASSWORD` privately in `.env` or your shell and run `docker compose up --build`. Stop the native app first because both use port 4173. Compose creates a separate database; it does not migrate the existing native cluster or attach its files. Keep its database volume when stopping the stack.

## Home and books

The app opens on **Home**: **Daily word** first, **My books** next, then all activities. Geography, calendar/clock, and nature games have illustrated feature cards. The Home learning-language selector is independent of the interface language and of book content. Saved templates appear in Books and are excluded from Home’s working-book cards.

**My books** is its own navigation tab. Open a book there (or from its Home card) to enter the editor; Books stays selected, with a back control to the library. Existing `#books`, `#editor`, `#words`, `#activities`, and `#daily` links still work; `#home` opens Home. Preview and print controls belong to the Books area.

## Make a book

- Create books with a learner name, default learning languages, and A4 or US Letter paper.
- **Make an A–Z book** starts a complete toddler picture book: one letter per page, one or two reviewed picture words, and letter tracing. The main language selects independently authored words for that alphabet: 26 pages in English, Italian, and French; 27 in Spanish, with Ñ after N; 29 in German, including Ä/Ö/Ü. Rare initials keep one honest example. New books default to this template; **Change template** also offers the original three-page A–B–C starter and saved templates.
- In **Book settings**, enable **Save as a reusable template**. Templates have their own library section and an editing notice. **Create a book** makes an independent copy with fresh book/page/section/custom-word IDs and a new learner name. Choose **Keep these words** or **Choose new words where possible**. Random copies preserve initials, topics, word types, page languages/layouts, counts/positions, custom words, and authored sentences/conjugations; familiar toddler words stay within the reviewed beginner collection. Some slots remain unchanged when no alternative exists. Change individual words in the editor afterward. Uncheck the template option to return a template to the working-book list.
- Templates and their copies persist in the same PostgreSQL workspace as other books and round-trip in v2 backups; existing v1/v2 books remain readable. The standalone build also writes five ready-to-import `outputs/toddler-alphabet-{en,de,it,fr,es}.json` backups.
- **Add page** separates **Language pages**, **Number pages**, and **Custom pages**. Language pages keep the full letter chooser and existing language activity templates; number pages offer tracing, count-and-circle, coloring, missing numbers, comparison, and counting. German Ä/Ö/Ü and Spanish Ñ are included.
- Drag sections onto the canvas or tap to add them. Reorder sections using handles or up/down controls; duplicate and remove sections with undo/redo.
- Drag pages in the Pages panel or thumbnail strip to reorder them. Copy a page, including its custom translations, into another book.
- Edit headings, notes, page palettes, word columns, letter case, and visible translations. **Page picture style → Outlines for coloring** gives pictures black borders and white interiors, including in preview and print.
- Preview the book with an optional answer key. Print through the browser or select **Save as PDF** in its print dialog. Enable background graphics for pastel colors.

Long learning pages flow onto multiple printed sheets. The preview represents a logical learning page and can scroll; print preview shows the physical sheets.

### Custom covers and free pages

Choose **Add page → Custom pages → Book cover** or **Free design page**. Covers start at the front of the book; pages can be reordered normally. The full canvas is yours, with no learning sections or automatic footer. Add text, rectangles, ovals, and uploaded pictures. Drag elements and resize with the corner handle; use the inspector for position, size, rotation, opacity, fonts, colors, alignment, and layer order. Arrow keys move the focused element one canvas pixel; Shift moves ten. Each drag/resize is one undo action. **Use as page background** fills/crops a picture behind the other layers. The library and filmstrip show the actual custom cover.

PNG, JPEG and WebP uploads are decoded and re-encoded locally, preserving transparency where supported. Inputs are limited to 20 MB/40 megapixels; optimized pictures are at most 2,400 pixels per side and 180 KiB. Graphics are embedded once per book and reused by reference. They remain inside private workspace JSON, standalone/local books, templates, page copies and backups; they are never included in the public software image. SVG and remote URLs are rejected. Custom text stays exactly as authored when changing languages or randomizing vocabulary.

Limits: 40 elements per page, 30 pictures per book, and 2,000,000 encoded picture characters across the workspace keep recovery copies and backups bounded. Unused pictures can be removed from the picture library after their last element is removed. Browser storage quotas still apply; existing saved data is preserved when a save fails. A custom page uses exactly one A4 or Letter sheet in print. The standalone and backup format remain compatible with existing v1/v2 books; no SQL migration is needed for these optional JSON fields.

### Letter workbooks for age two

Every letter page has **three activities on the same sheet**: letter tracing, picture-to-word matching, and a rotating counting, letter-search or drawing task. Uppercase/lowercase tracing, matching arrangements, word choices, task order and the third activity vary with the letter and language. An adult reads the word choices; the child can point or connect them. Letter headings retain their colored pastel frame and decorations, with only the uppercase/lowercase pair as text. Picture matching omits numeric/letter codes and circle markers; the optional answer key names each picture directly. Counting tasks vary across 3, 4, 5, 6, 7, 8 and 10, with larger comparison groups. Tracing can use a finger or crayon. Letters and numbers are centered by their visible shape inside each ruled writing row, including accents and descenders. Activity dimensions, writing-row heights and letter sizes stay unchanged; only the outline baseline moves. Alignment refreshes after fonts load and before printing, including in portable HTML exports. Rare initials use an honest single picture with another familiar word as a distractor. The **Full-page activities** layout reduces the decorative heading and distributes activities over the usable sheet height. Large pictures, four tracing forms and a separate row for the child’s own marks give fingers and crayons room. Mixed-language word choices use two columns for translations. A4 and Letter proportions apply in the editor, preview and print; extra authored sections may use another sheet rather than be cropped. Existing books adopt the layout without changing saved words or activities.

**Elements → Match picture to word** also adds the new section to any learning page. The inspector controls the target picture count, side-by-side/card arrangement, translations, answer visibility and shuffle. The first words supply pictures; all words are choices. Duplicate labels are collapsed without turning distractors into targets. A saved seed keeps choices stable through reload, copies and print. Existing cross-language word matching remains available separately.

Run `node scripts/create-toddler-collection.mjs` to create `outputs/toddler-letter-workbooks/index.html`, printable HTML books, individual editable backups and `collection.json`. **My books → Import backup** adds independent copies. Existing book revisions use a private snapshot and revision-checked database update instead of importing duplicates. Earlier editions in `outputs/toddler-age-two/` and `outputs/toddler-age-two-varied/` remain available.

| Book | Letter pages, each with 3 activities | Extra play pages | Total with cover/guide |
| --- | ---: | ---: | ---: |
| English | 26 | 12 | 40 |
| German, including Ä/Ö/Ü | 29 | 14 | 45 |
| Italian | 26 | 13 | 41 |
| French | 26 | 15 | 43 |
| Spanish, including Ñ | 27 | 12 | 41 |
| Five-language mixed | 30 | 18 | 50 |

The 164 letter pages use reviewed concept references. Extra play pages remain between letters, with different themes and orders across books. Single-language instructions are authored in that language; the mixed book keeps five-language word labels. These are parent-led activities: choose one or two tasks and follow the child’s interest.

`--revise-from <private snapshot> --baseline <prior collection.json>` retains book/page identities, metadata, non-letter pages, extra sections and changed authored sections while replacing the reviewed letter-page structure. `--revise-counting-from <private snapshot> --baseline <prior collection.json>` updates reviewed quantities and matching counting prompts while preserving parent edits, identities, extra sections and unrelated pages. `--render-existing <collection.json>` refreshes HTML and PDF links without changing identities. The generator never writes the database. Regeneration without these options creates fresh identities. Existing PDFs are preserved and linked when present; PDF creation uses the browser print dialog.

Checks validate complete alphabets, correct target initials, tracing and picture matching on every letter page, varied third tasks, stable concept pairs, safe settings, translations and backup round-trips. An isolated PostgreSQL-backed Arc workspace verified French worksheets, matching layout/picture-count controls, undo, reload, the 390 × 844 inspector and a 43-sheet French print preview. Original covers/guides, authored sections and unrelated data are protected by snapshot/revision checks. No physical print was performed. The full-page spacing revision was checked in Arc: the French book prints as 43 sheets, the five-language book as 50 and the German book (including its added section) as 45, matching their logical page counts. All 30 mixed-language letter pages also print on 30 US Letter sheets. A visible French letter page uses the sheet through the counting task above the footer. Automated checks cover paper dimensions, tracing space in all five languages and unchanged saved content. The simpler heading and marker-free matching were visually checked in Arc on a mixed-language page with ten pictures; its A4 and US Letter print previews each use one sheet. Counting revision checks verify varied quantities, complete 1–10 practice rounds and preservation of parent edits. All 181 application tests pass. Arc confirmed the original 65/100 px writing rows and 64/62/80/74 px letter sizes, with equal top/bottom ink margins to 0.001 px for Ü, ü, G and g. Number tracing retains its original 94 px design font. The pastel frame and decorations remain, with only the letter pair as heading text. The three-page check (workbook, standard letters and numbers) prints on three sheets in both A4 and US Letter.

## Homeschooling preparation

Open `outputs/homeschool-kindergarten-grade1.html` directly for a printable, English-language family planning guide covering Kindergarten 1, Kindergarten 2, and Grade 1. It includes a multilingual routine, developmental learning progressions, logical/independent thinking, twelve recurring practical science themes, a first-month plan, weekly planning fields, and portfolio prompts. Its source links distinguish the proposed family sequence from official curriculum requirements; the Swiss example notes that Lehrplan 21 Cycle 1 extends through Grade 2. Language roles, starting stage, and local alignment remain configurable rather than assuming a child’s age or canton.

The guide is separate from the app’s navigation and PostgreSQL workspaces. Optional notes/checklists use the dedicated browser key `little-pages-homeschool-plan-v1`; the guide never reads or changes books and sends no notes to a server. Stage filtering affects the screen only; print CSS includes all three stages. Printable text mirrors prevent long notes being clipped inside form controls. The guide’s direct-file desktop and 375 px layouts, stage filtering, and note/checkbox reload persistence were checked in Brave; test notes were cleared. A print preview was opened, but a complete paginated review was not completed after Brave returned `cgWindowNotFound`. Nothing was sent to a physical printer.

## Languages and vocabulary

The top language selector changes the **parent interface**. The language bar above the canvas changes a page’s **main learning language** and the languages shown on multilingual activities. Custom headings and notes remain as authored.

The catalog has **1,797 concepts and 8,985 translations**, organized into 12 topics and 11 word categories: nouns, verbs, adjectives, adverbs, pronouns, determiners/articles, prepositions, conjunctions, interjections, number words, and everyday expressions. Search works across all translations and ignores accents; filters combine learning language, word type, topic, and initial letter.

The illustrated vocabulary covers animals, foods, plants, household objects, clothing, vehicles, professions, music, school supplies, and travel, along with routines, crafts, feelings, weather, shapes, and directions. Examples include donkey, polar bear, abacus, flute, compass, cable car, brushing teeth, pouring, cloudy, and shy. Everyday expressions include natural equivalents of “you’re welcome,” “it’s my turn,” “enjoy your meal,” and “happy birthday.” Entries have all five translations and an SVG or emoji visual cue. New verbs are available as vocabulary cards and in translation and word-type activities; conjugation practice remains limited to the explicitly authored tables below.

The animal collection has **403 animal-related entries**. Twelve reviewed batches add **288 words**, each with all five translations and its own original SVG teaching illustration:

- **96 birds:** garden, woodland, wetland, and world birds including tits, thrushes, woodpeckers, wagtails, warblers, curlew, avocet, tern, teal, peregrine falcon, blue jay, and northern cardinal.
- **60 insect entries and eight other small animals:** bees, wasps, beetles, named butterflies and moths, dragonflies, mayfly, caddisfly, stonefly, crane fly, backswimmer, and water boatman, alongside woodlouse, centipede, millipede, tick, earthworm, slug, harvestman, and tarantula.
- **62 mammals:** farm, woodland, mountain, and world animals including dormice, deer, chamois, ibex, capybara, platypus, aardvark, pangolin, okapi, chinchilla, jerboa, gerbil, gliding mammals, arctic fox, and snow leopard.
- **62 pond, sea, amphibian, and reptile entries:** newt, axolotl, turtles, walrus, orca, river and sea fish, moray, lionfish, pufferfish, nautilus, horseshoe crab, crayfish, sandhopper, adder, sand lizard, and fire salamander.

Search names in any language—for example, **Blaumeise** finds **blue tit / cinciarella / mésange bleue / herrerillo común**. The **Animals** topic filter collects the entries. They work in word cards, multilingual pages, backups, translation games, letter activities, and coloring outlines. Existing broad concepts stay separate from more specific ones, such as deer/roe deer and bee/bumblebee. Illustrations show representative examples, including male plumage for some birds, rather than every age, sex, or regional variation. The collection combines individual animals, broader groups, life stages, and related vocabulary.

Concepts have stable IDs. For example, `noun.car` resolves to `car`, `Auto`, `automobile`, `voiture`, and `coche`. Changing a language translates the selected meaning and preserves the chosen concepts. To rebuild an alphabet section for the new spelling, select it and use **Fill with letter words**.

Add custom words with a word type, emoji, and any translations you know. Missing custom translations appear as a dash. Vocabulary CSV export includes the current filtered selection, all five language columns, and custom words from the active book.

Words use dictionary forms. Some parts of speech or glosses differ across languages; articles and adjective endings depend on context. Sentence activities use complete authored versions with the appropriate articles, agreement, and word order. The catalog is application data, rather than a comprehensive dictionary or automatic translation service.

The 40 newest everyday phrases have reviewed word references in all five languages. In a phrase’s vocabulary detail, select an underlined word to open its base entry: for example, English **is → be**. Contractions such as **I’m** offer both **I** and **be**. A back button returns to the phrase. The full phrase retains its natural spelling, grammar, spaces, and punctuation; references are authored separately for each language. Of 660 word groups, 655 have references (706 base-word references in total). Five occurrences remain plain text where a suitable entry is unavailable, including Spanish **está**; it is not incorrectly linked to **ser**. Older expressions without annotations show an availability notice.

## Learning sections and activities

The editor offers 13 reusable sections:

- Letter spotlight, word cards, letter tracing, letter search, drawing space, and notes.
- A picture with its word in every selected language.
- Matching words between two languages.
- Picture sentences and printable sentence ordering.
- Present-tense verb practice with optional answers.
- Word-type sorting, counting pictures, and number play. Counting uses a visible 4 × 3 grid with exactly one picture per occupied cell. A saved seed spreads the pictures randomly and keeps their positions stable until **Shuffle pictures** is clicked.

In the page editor, **Learn together** opens fifteen interactive activities: Swiss cantons, world countries, weekdays, months, reading the clock, tree/bush/find matching, animal-track matching, counting, comparing groups, missing numbers, translation matching, sentence ordering, verb completion, word-type recognition, and initial-letter recognition. Number practice starts at 1–10, with an optional gentler 1–5 range. Printable number tasks also support zero; coloring tasks always use outlines. Activities have gentle retry feedback, no timer, and a discovery counter. Translation practice can use the current page’s words or the whole library.

There are **32 curated picture sentences**, each written in all five languages, and **24 common verbs** with six explicit present-tense forms per language (720 forms). Other tenses and arbitrary sentence generation are not implemented. New conjugation tables and sentence translations should be reviewed explicitly rather than inferred mechanically.

The original SVG vocabulary illustrations now include walnut, hazelnut, and acorn drawings, alongside six tree drawings, separate leaf/track clues, and 288 animal drawings in `dist/animal-art.js`. The geography collection adds 221 credited country flags and canton coats of arms. These assets stay local vectors in color and coloring mode. Remaining concepts use device emoji, which can vary by platform and sometimes provide an approximate visual cue. Custom words can use an emoji chosen by the parent. Outline mode converts SVG shapes to black strokes and white fills; emoji are traced locally into SVG edges using a browser canvas. Unsupported outlines show an availability notice. Emoji contour quality depends on the device’s artwork; the original SVG illustrations give the cleanest coloring shapes.

## Activities and the daily word

Two **A little world to discover** geography games appear first in the activity collection:

- **The Swiss cantons:** all 26 cantons, with the whole map of Switzerland present in every round, one highlighted canton and location dot, its actual coat of arms, and three name choices. The map uses the 2026 swisstopo boundaries, including Moutier in Jura. Open the reference list for every canton’s emblem and vocabulary entry.
- **Countries of the world:** 195 learning countries (193 UN members plus Vatican City/Holy See and Palestine), with a local SVG flag, a highlighted country, and a position marker on a globe. Arrow buttons turn the globe east/west/north/south. The **+ / −** buttons zoom from **100% to 800%**, with a percentage readout and **Reset zoom** button. **Back to the marked country** restores the direction while keeping the chosen zoom. These controls preserve the question, feedback, and score; a new round or changed learning language/continent starts at 100%. Tiny countries retain a visible marker. Filter by Europe, Africa, Asia, North America, South America, or Oceania. Dependent territories and other entities are included only in the geographic backdrop.

Every eligible canton/country appears before the set repeats. Wrong answers allow a retry; correct answers reveal all five names, listening controls, and a vocabulary link with a return path. Prompts and names use the learning language while settings keep the interface language. Quick rounds, filters, and globe rotation stay in memory and never edit books. All 221 place names are also searchable vocabulary concepts with original-source vector flags/coats, multilingual printable cards, backups, and coloring outlines.

Map boundaries are simplified teaching illustrations. Swiss data is credited to **Federal Office of Topography swisstopo** under its OGD terms; world shapes/representative points come from **Natural Earth** (public domain). Country names use Unicode CLDR/ICU with reviewed common names; canton labels retain official Swiss spelling. Local public-domain emblem/flag assets keep source URLs, author credits, SHA-256 hashes, and modifications in `dist/assets/geography/CREDITS.json`. The small vendored D3 projection module and Unicode notices are retained in `dist/assets/geography/LICENSES.txt`. The app and standalone make no runtime requests to map or image providers; source links are available inside each game.

Three **Days, months & time** activities appear on Home and Activities, and in the editor’s **Learn together** menu:

- **Days of the week:** choose the next day, previous day, or missing day in a short sequence. All seven days cycle before repeating. The learning guide starts the week on Monday and explains Sunday → Monday.
- **Months of the year:** the same three tasks cover all twelve months, including December → January. Open **Explore together** to see the ordered names, listen to them, or open a five-language vocabulary card and return to the round.
- **What time is it?:** read an original analog clock and choose between three digital/word answers. Start with whole hours, then add half hours or quarter hours. The short hand moves continuously between hour marks. A hand legend, accessible hand-position descriptions, and example clocks support learning. All 48 quarter-hour positions cycle before repeating at the hardest level; easier levels use only their selected minute values.

Questions, calendar names, and clock readings use the learning language; controls use the independently selected interface language. Solved rounds reveal all five translations. Clock phrases have reviewed links to available base words, including feminine number forms such as Italian **una → uno**; unlinked words remain plain text with an availability explanation. Readings are explicitly authored, including German **8:30 → halb neun**. They use a beginner 12-hour face without AM/PM, regional alternatives, or minute-by-minute practice. These are interactive tasks; no new printable page templates were added. Their rounds and difficulty stay in memory, while the activity-language preference is saved separately from books.

The two **Nature discoveries** games keep observation and vocabulary together:

- **Nature detective:** 29 real-photo clues match 18 plants: oak, maple, birch, beech, horse chestnut, ginkgo, walnut, sweet chestnut, pine, ash, apple, pear, hazel, elder, hawthorn, blackthorn, holly, and dog rose. Match leaves, acorns, walnuts, hazelnuts, beech nuts, chestnuts, conkers, winged seeds, pine cones, apples, pears, hedgerow fruits, flowers, and birch bark. Conkers link to horse chestnut; chestnuts link to sweet chestnut.
- Choose **All**, **Trees**, or **Bushes & hedgerows**, then focus on leaves, nuts/fruit, seeds/cones, flowers, or bark. The bush group includes hazel, elder, hawthorn, blackthorn, holly, and dog rose; some can also grow as small trees. Unsupported combinations show an explicit availability message and keep the filters usable. This is a selected learning set, not an exhaustive plant guide.
- **Whose footprints?:** six original track clues match dog, cat, deer, duck, horse, and rabbit. Drawings distinguish claws, paw pads, divided hooves, webbing, and the rabbit’s grouped prints.
- Each round has three unique picture-and-word choices. A wrong answer invites another try; a correct plant match reveals **find → plant**, a short observation tip, both names in all five languages, listening controls, and links to both vocabulary entries. Return from an entry without losing the round. Every eligible clue cycles before repeating, including different finds from the same plant. Changing a filter resets the round and preserves the discovery counter.

All **47 reviewed real photographs** are stored locally and embedded in the standalone; the game does not hotlink them. Answer choices combine a plant photo with a small detail. Open **Photo credits** inside the game for the photographs used in that round. Photographer, image title, source, license or public-domain declaration, and prior source credits are retained in [`dist/assets/nature/CREDITS.md`](dist/assets/nature/CREDITS.md). Image terms are separate from the project’s Apache-2.0 content. Wikimedia Commons supplied resized thumbnails; the app displays their full frames. If a photo cannot load, an explicit notice accompanies an SVG or emoji illustration. Vocabulary/print cards use SVG or emoji cues; the original six trees retain their coloring drawings.

Nature prompts and observation tips use the learning language; controls use the interface language. Games leave books and undo history untouched. Quick-game rounds and filters are held in memory; daily progress is saved separately. Plant and find concepts also work in ordinary vocabulary cards, backups, and printing. Observation tips are simplified teaching guidance, with features checked against [Woodland Trust tree identification](https://www.woodlandtrust.org.uk/trees-woods-and-wildlife/british-trees/how-to-identify-trees/), [RHS leaf guidance](https://www.rhs.org.uk/education-learning/school-gardening/resources/curriculum-linked/how-to-identify-trees-by-their-leaves), [Kew’s ginkgo profile](https://www.kew.org/plants/ginkgo-tree), and [wildlife track guidance](https://gf.nd.gov/sites/default/files/publications/tracks_signs_of_nd_wildlife.pdf).

**Activities** in the main navigation opens an area for games without opening or editing a book. All ten quick activities are available here with their own learning-language selector. They use the word library; book-page practice remains available inside the editor. Initial-letter practice also has a letter selector, including German umlauts and Spanish Ñ.

**Daily word** is a Wordle-style game for growing readers to explore with a parent:

- One five-letter puzzle per local calendar day, separately for English, German, Italian, French, and Spanish. The answer schedule contains 32 curated illustrated concepts per language, rotating every 32 days. Adding catalog entries does not change an unfinished puzzle.
- Six tries, with exact-position, other-position, and absent-letter feedback. Repeated letters are scored only as many times as they occur. Symbols and accessible letter descriptions supplement the colors.
- Physical typing and an on-screen keyboard, including the selected language’s accented letters. Accents, umlauts, and ñ retain their spelling; an unaccented letter is a different letter.
- An optional picture clue with the first letter. The word and listening button appear after completing the puzzle. There is no timer.
- Guesses must be five-letter entries from the app’s word library, across all word types. This is a small learning dictionary, not a full general-purpose Wordle dictionary. Custom book words are not included.

Daily guesses, clues, discoveries, and the activity-language preference are independent of books. In server mode they are saved to the private PostgreSQL workspace, with a device copy for recovery; the standalone saves them only in that browser. Reloading resumes that day’s game, and each language has its own puzzle. Another day becomes available at local midnight, including when returning to a tab. Book backups do **not** contain daily-game progress. The conflict-recovery workspace download includes activity data, but the normal book import restores books only. Unreadable activity data is preserved; local storage failures are shown while play can continue in memory.

Direct links: [Activities](http://127.0.0.1:4173/#activities) and [Daily word](http://127.0.0.1:4173/#daily). The same `#activities` and `#daily` fragments work on the standalone HTML file.

## Saving and recovery

With PostgreSQL configured, opening the app automatically copies readable existing browser books and activity progress into a private database workspace. Local copies remain available. The status strip distinguishes connecting, saving, saved, offline, and conflict states; offline edits retry when connectivity returns, when the tab receives focus, and every five seconds while unavailable.

Each workspace is identified by a random **HttpOnly, SameSite cookie**; the database stores only its token hash. There are no user accounts or sign-in/device-sharing flow yet. Keep the cookie and download backups; opening a different browser or origin creates a separate workspace. Clearing the cookie does not delete the previous database workspace.

Writes bind the expected workspace ID and use optimistic revisions. Two app replicas or tabs cannot silently overwrite a newer revision. If offline device edits and database edits conflict, both are preserved and further writes are blocked. Download the device workspace copy before **Use server copy** becomes available. Automatic recovery never replaces unreadable local JSON. Failed saves remain visible and readable books can still be downloaded.

- Download book JSON backups and import them from My books. Import adds separate copies.
- Version 1 books and backups migrate to version 2, preserving custom text and unfamiliar words.
- Download unreadable original data before explicitly starting a fresh local workspace.
- A tab checks the latest device copy before saving and also listens for other-tab edits; changed books block content writes until reloaded. The database adapter always uses its own acknowledged revision rather than trusting another tab’s newer metadata. A changed session cookie cannot redirect a pending write into a different workspace.
- The standalone and a server without database configuration use browser storage. File storage and localhost storage are separate; use book backups to transfer work.

### PostgreSQL data and imports

`db/migrations/` contains checksummed, transactional SQL migrations. Vocabulary concepts and five-language translations, import provenance/hashes, authored verb forms, picture sentences, UI messages, and pinned daily schedules are queryable tables. The 47 photo records in `nature_photos` preserve species, concept IDs, local paths, source/author/license details, dimensions, and SHA-256 hashes. Photo files are packaged with the app; the standalone embeds their exact bytes. The 35 nature pairs (29 plant finds and six tracks) are queryable in `nature_matches`, with foreign keys to clue/answer concepts, plant groups, clue kinds, and keys for the five-language observation tips in `ui_messages`. A composite foreign key binds a clue photo to its exact plant and kind. Migration 005 preserves existing leaf/track IDs while allowing several clues per plant. Phrase annotations, ordered tokens, and foreign-key-backed base-word references live in `phrase_annotations`, `phrase_tokens`, and `phrase_token_words`. Migration 006 adds `calendar_sequences`, `clock_phrases` (240 localized readings), and `clock_word_links`, with foreign keys to existing concepts. Edit the reviewed source `data/time-learning.json`, run `db:setup`, and rebuild the standalone. The server exposes `/api/time-learning` and generates `/data/time-learning.js` from PostgreSQL; the generated snapshot supports static and standalone use. Migration 007 adds `geography_regions`, `geography_symbols`, `geography_sources`, and `geography_backdrops`. The 26 cantons reference Switzerland, every region references an existing vocabulary concept, and symbol hashes/credits/bytes are queryable. Reviewed source is in `data/geography.json` with vocabulary batch 025; `db:setup` seeds the data and generates `dist/data/geography.js` and `geo-symbols.js`. The server exposes `/api/geography` and both database-backed modules. Workspace documents preserve the validated book/activity schema in JSONB; the `saved_books`, `saved_pages`, and `saved_daily_games` views expose their contents for SQL queries. App instances keep no user files on disk.

```sh
npm run db:setup          # Migrate, import reviewed batches, seed content, export snapshot
npm run db:status         # Counts only; no book contents or credentials
npm run data:watch        # Keep importing new batches every 30 seconds
npm run data:import -- data/imports/004-school-kitchen-discoveries.json
npm run data:phrases      # Import reviewed data/phrase-links/*.json annotations
npm run data:snapshot
npm run build:standalone
```

The watcher imports published `.json` batches from `data/imports/` in filename order, followed by `data/phrase-links/`. Prepare a batch under a different extension, review it, and rename it to `.json` when complete. Each vocabulary batch supplies stable concept IDs, word type/topic, an emoji cue, all five NFC translations, and source/license attribution. Missing translations, unsafe graphics, duplicate IDs, invalid categories, and changed published batches are rejected. Phrase batches bind the exact current phrase text and ordered word surfaces in all five languages to known concept IDs; use an empty reference list for unavailable words. Contractions can reference several base entries. Stale text and unknown IDs are rejected; the browser also suppresses stale annotations. Imports are atomic, idempotent, audited by hash, and never delete existing concepts. Failures retry; a failed snapshot/build remains pending for the next pass. `IMPORT_INTERVAL_SECONDS` changes the interval (minimum five seconds); `npm run data:watch -- --once` performs a single pass.

Published batches are immutable. Make corrections in a **new batch ID**, review the intended changes, then import it explicitly with `npm run data:import -- path/to/correction.json --allow-updates` (or `npm run data:phrases -- path/to/references.json --allow-updates` for phrase references). The watcher does not grant update permission or seed changes to authored nature/photo/UI modules; run `db:setup` for those releases. Concept identity and category cannot change. Re-export the snapshots after a manual import.

The current data includes the original 844-concept catalog plus eight 40-concept additions covering sport/science/clothing, routines/descriptions, time/numbers/conversation, school/kitchen/everyday discoveries, actions/opposites, calendar/sequencing words, places/travel/accessibility, and everyday needs/requests, plus 56 base words supporting those phrases, six illustrated tree concepts for nature matching, and another 40 outdoor words covering plants, landforms, animal homes, actions, and descriptions. Examples include fern, twig, pond, dew, burrow, sprout, leafy, and evergreen. A further 22 entries add tree/bush names and their finds, including walnut, hazelnut, conker, rose hip, and elderflower. Twelve animal batches add 288 words with original vector illustrations and fallback emoji cues. These are original curated application entries under the project’s Apache-2.0 license. Source references in batches record spelling/sense checks; dictionary definitions were not copied. Batch 025 adds 195 country names and 26 Swiss canton names, with Unicode label provenance and credited public-domain symbols.

PostgreSQL serves the live catalog to the browser on reload through `/data/lexicon.js` and `/api/catalog`, and phrase references through `/data/phrase-links.js` and `/api/phrase-links`. Both `dist/data/` modules are generated fallback and standalone snapshots; do not edit them by hand. If the database is unavailable, bundled data can load while the workspace status explicitly reports offline. Authored grammar, nature pairs, UI messages, and daily schedules are seeded into SQL for future clients; the current browser still runs their checked-in modules. Adding verbs does not manufacture conjugation tables, and adding concepts does not change daily answers.

The database layer requires PostgreSQL JSONB, SQL views, advisory locks, and transactional upserts. PostgreSQL 14 and 17 have been exercised; other PostgreSQL-compatible products need their own compatibility check. The implementation uses parameterized queries and [node-postgres transactions](https://node-postgres.com/features/transactions). Schema/import jobs must finish before new app replicas receive traffic.

## Layout and extension points

| File | Responsibility |
| --- | --- |
| `dist/app.js` | Events, editing actions, dialogs, speech, downloads, printing |
| `dist/views.js` | Parent UI and activity views |
| `dist/model.js` | Books/pages/sections, template flags, transactions, undo, schema validation and migration |
| `dist/book-templates.js` | Reviewed toddler alphabets, independent template copies, and constrained word randomization |
| `dist/picture-matching.js` | Concept-based picture/word pairs, seeded choice order, optional translations and printed answers |
| `dist/custom-pages.js`, `dist/custom-design.js`, `dist/design-editor.js` | Bounded embedded graphics, custom-page rendering, and pointer/keyboard editing |
| `data/imports/`, `dist/data/lexicon.js` | Reviewed import batches and generated browser snapshot |
| `dist/vocabulary.js` | Word lookup, visual resolution, multilingual search and alphabets |
| `dist/animal-art.js`, `dist/illustrations.js` | Original animal/vector drawings, representative features, and visual lookup |
| `data/phrase-links/`, `dist/data/phrase-links.js`, `dist/phrases.js` | Reviewed per-language phrase references, generated snapshot, and safe base-word lookup |
| `dist/i18n.js` | Complete five-language UI and instruction messages |
| `dist/grammar.js` | Explicit conjugations and complete picture sentences |
| `dist/activities.js` | Pure question generation and answer checks |
| `dist/nature.js`, `dist/nature-art.js` | Reviewed plants/finds, deterministic filtered rounds, SVG tracks and drawing fallbacks |
| `dist/nature-photos.js`, `dist/data/nature-photos.js`, `dist/assets/nature/` | Real plant/find photos, rendering, source/license metadata, and bundled credits |
| `dist/daily-word.js` | Pinned daily puzzles, letter scoring, localized keyboards, activity progress |
| `dist/bootstrap.js`, `dist/persistence.js` | Server workspace migration, local recovery, revision/conflict handling |
| `db/` | PostgreSQL schema, validated imports, workspace APIs, HTTP serving |
| `scripts/db.mjs`, `scripts/import-loop.mjs`, `db/content.mjs` | Database setup, shared content seeding, catalog exports and continuous imports |
| `scripts/browser-fixture.mjs` | Disposable schema and browser origin for parent-flow checks |
| `Dockerfile`, `compose.yaml`, `deploy/kubernetes.yaml` | Container and future deployment setup |
| `dist/numeracy.js` | Stable randomized grids, number options, sequences, and comparisons |
| `dist/outline.js` | SVG line art and local emoji-edge tracing |
| `dist/page-renderer.js` | Printable learning sections |
| `dist/ui-utils.js` | Escaping, icons, theme CSS |
| `dist/styles.css`, `dist/learning.css` | Base design, multilingual views, responsive and print styling |
| `scripts/build-standalone.mjs`, `scripts/photo-assets.mjs` | Dependency-free module bundling and exact photo embedding into `outputs/little-pages.html` |
| `tests/` | Catalog, model, rendering, and action regression tests |

Follow the repository’s `AGENTS.md`. Keep it slim and reconcile existing instructions when the architecture or workflow changes.

Grammar reference points used during implementation: [Duden: essen](https://www.duden.de/konjugation/essen), [Académie française: manger](https://www.dictionnaire-academie.fr/conjuguer/A9M0490), [Treccani: presente](https://www.treccani.it/enciclopedia/presente_%28Enciclopedia-dell%27Italiano%29/), and [El Colegio de México: regular conjugation paradigms](https://dem.colmex.mx/Conjugacion/Regular). Vocabulary spot checks include [Duden: Kalmar](https://www.duden.de/rechtschreibung/Kalmar_Tintenfisch), [Treccani: lecca-lecca](https://www.treccani.it/vocabolario/lecca-lecca/), [Treccani: pancake](https://www.treccani.it/vocabolario/pancake/), [OQLF: bagel](https://vitrinelinguistique.oqlf.gouv.qc.ca/fiche-gdt/fiche/26520190/baguel), [Treccani: moffetta](https://www.treccani.it/vocabolario/moffetta/), [Duden: Maraca](https://www.duden.de/rechtschreibung/Maraca), [RAE: banyo](https://www.rae.es/dpd/banyo), and [FundéuRAE: yoyó](https://www.fundeu.es/consulta/yoyo-yo-yo/). Vocabulary and example sentences are original curated application content, not copied dictionary entries.

## Verification

```sh
npm run check
npm test
npm run test:db
npm run test:container # requires Docker; uses only disposable resources
npm run build:standalone
```

The Node harness covers all locales, complete translations/graphics, reviewed imports versus the generated snapshot, multilingual search and print markup, book migrations and backups, escaping, undo/redo, parent actions, daily puzzles, stable counting grids, and number activities. Persistence tests exercise initial migration, browser fetch binding, offline recovery, strict revision conflicts, delayed tab notifications, and input arriving during a database request. `test:db` creates and removes only a temporary schema in the configured local PostgreSQL database; it tests real migrations, imports, private sessions across independent app replicas, accented daily-game round trips, validation, concurrent writes, catalog serving, nature pairs/tips, interrupt-safe disposable fixture cleanup, and health probes. It requires the database and permission to listen on a loopback test port.

Verified in this workspace:

- Custom pages were checked in an isolated PostgreSQL-backed Arc workspace: a cover was inserted before the learning pages, a real JPEG was uploaded and used as a full-page background, text was edited, frames were dragged/resized, and one undo restored a resize. Keyboard placement and reload persistence worked. Preview retained the photo and authored text; print preview showed four physical sheets for the four-page book. The 390 × 844 layout exposed the upload tools, layers, canvas, and scrolling inspector. Automated regressions cover all five locales, independent graphics/element identities, randomized templates, page transfer, backups, undo, unsafe data rejection, and PostgreSQL replica round-trips. No physical print or direct-file standalone interaction was performed.

- Book templates were checked in a disposable PostgreSQL-backed Brave workspace through `cua_repl`: an English interface created a complete 29-page German template with Apfel/Affe, then a personalized randomized copy and its print preview. Books separated two working books from the saved template. The 375 px library and template dialog were visually checked; Shift+Tab/Tab wrapped between the last and first dialog buttons, and Escape returned focus to the template action. Exact checksums confirmed the original book and template were unchanged. Tests also cover every localized alphabet, seeded randomization, independent custom words/IDs, optional template-flag validation, backup/reload/undo/redo, and PostgreSQL replica round-trips. No physical print or direct-file standalone play-through was performed for these changes.

- Syntax/module checks (55 files), the standalone build, and its generated module syntax pass. All **173 normal tests** and **26 PostgreSQL integration tests** pass; normal `npm test` skips the separate database suite. Nature regressions cover all five languages, complete clue cycles, unique plant choices, every filter combination including unavailable states, both vocabulary links, retries, score handling, book preservation, multilingual backup/print cards, exact JPEG hashes/credits/embedding, and SQL photo/plant/type constraints. Geography regressions cover all 221 names/vectors/credits, full canton/country/continent cycles, interior canton markers, tiny-country globe markers, hemisphere/zoom viewport clipping, 100–800% projection scaling and fixed marker sizes, polygon winding (including Honduras), coloring, backups/print markup, retries, rotation and zoom state, word-card returns, book preservation, SQL constraints, and API/snapshot delivery. Calendar/clock regressions cover complete cycles, week/year boundaries, difficulty ranges, hand angles, five-language grammar and word links, retries, score handling, book preservation, SQL constraints, and API/module delivery. Animal regressions cover every new vector and coloring outline, five-language search, distinct related concepts, backup/print preservation, and page-scoped translation games. Phrase, persistence, migration, counting, and daily-game checks continue to pass.
- The native PostgreSQL 14 database contains **1,797 concepts, 8,985 translations, 26 vocabulary imports, 35 nature matches, 47 photo records, 40 annotated phrases, 19 calendar positions, 240 localized clock readings, 26 cantons, and 195 countries**. The two existing normal workspaces remain present; browser tests used only disposable schemas. Initial browser-to-PostgreSQL book/activity migration was previously verified in Brave.
- The current image completed concurrent initialization and two-replica checks against disposable **PostgreSQL 17** with a read-only app filesystem. Custom covers and embedded graphics, randomized templates, workspace persistence, secure cookies, stale-write conflicts, rejected cross-origin writes, and the catalog/geography APIs passed. Its temporary containers and internal network were removed. The earlier production image also verified all 288 animal drawings, bundled JPEG delivery, and the complete imported catalog. See the tenant deployment README for live rollout status.
- In a fresh disposable Brave workspace through `cua_repl`, Home presented the expanded game. Plant/clue selectors switched between all plants, bushes, and trees. Acorn → oak and hazelnut → hazel matches revealed five-language labels; the acorn vocabulary card returned to the solved round. With English controls and French learning content, the 375 px layout displayed real hazelnut and walnut photos, tree choices, chestnut/apple/pear matches, walnut → walnut tree translations, and the new source/license links. The test tab and schema were removed. A separate locally served standalone browser check displayed the current catalog and a leafhopper card with its bundled vector and all five translations. No browser-offline or direct-file pass was performed; tests verify all 47 embedded image bytes and preserved credits.
- The 288-drawing animal collection was visually reviewed in Brave across three import rounds, with refinements to body shapes, markings, and attached limbs. Disposable PostgreSQL-backed checks covered five-language cards, cross-language searches, independently selected UI/learning languages, adding multilingual book cards, printable coloring previews, and exact book checksum restoration after two undo actions. The latest check searched German **Taubenschwänzchen** with English UI and French learning content; its moth card fit all five labels at 375 px and rendered as a coloring outline in the book preview. Earlier checks covered blue tit and peacock butterfly cards. The rebuilt standalone displayed the new fire salamander drawing and all five labels. Test tabs, schemas, and temporary artwork servers were removed; existing normal workspaces were preserved.
- Geography was checked through `cua_repl` in a disposable PostgreSQL-backed Brave workspace: all 26 canton emblems were visually reviewed; the Bern round kept Switzerland and its coat of arms visible, allowed a retry, revealed all five names, and opened/returned from its vocabulary card. The globe showed the Philippines and El Salvador with local flags, was rotated and recentered without changing the question, and retained English settings with French learner prompts/names. A correct El Salvador answer revealed all five labels. Visual review caught and fixed a reversed Honduras polygon that initially filled the ocean; the corrected land/ocean view was rechecked. The exact book checksum was unchanged. A further zoom check confirmed the zoom controls and 100% readout in Brave’s accessibility tree, with the disposable workspace’s book checksum unchanged. Repeated `elementHasNoFrame` / `noWindowsAvailable` errors and stale screenshots prevented verification of zoom interaction, keyboard activation, and the rendered globe layout. Geography’s narrow layouts, continent-filter interaction, and standalone browser play-through also remain visually unverified. Automated logic/markup, SQL/API, standalone syntax/asset, and container checks pass.
- The latest calendar/clock browser check used a disposable PostgreSQL workspace in Brave. Home and Activities exposed all three new tasks; the weekday layout and gentle retry were visually checked, and the accessibility tree confirmed a solved Thursday round with all five translations. Further clicks/scrolling repeatedly failed with `noWindowsAvailable` / `elementHasNoFrame`, so month/clock play-throughs, their narrow layouts, and the new standalone activities have not yet been visually verified. Logic, markup, database, container, and standalone module checks pass.
- Earlier browser parent-flow checks covered independent UI/content languages, Home’s daily → books → activities order, Books/editor navigation, creating multilingual books, adding cards, sentence/conjugation/matching feedback, phrase base-word links and contractions, undo, reload persistence, keyboard dialog focus, printable previews, and 375–400 px layouts. Nothing was sent to a physical printer. A complete browser play-through of the daily game, every catalog/editor/print combination, speech, and emoji appearance across platforms remain unverified; logic/markup tests do not prove browser layout.

### Isolated browser checks

Run `npm run dev:test` to start a disposable PostgreSQL-backed app for manual browser checks. It imports all reviewed batches and seeds the same authored content as `db:setup`, under a new `lp_browser_…` schema. The command prints a unique `*.localhost` origin on an available port. Its browser storage and cookies are separate from the normal app; existing books are never copied into it.

Use that printed URL for creating/editing books, activities, reloads, backups, preview, narrow layouts, and keyboard checks. Stop it with Ctrl+C to remove only that run’s schema. `BROWSER_TEST_PORT` optionally selects a port; the normal app’s `PORT` is intentionally ignored. The fixture verifies its schema before any migrations/imports and has no fallback to the public schema. An abrupt kill can leave the temporary schema behind; inspect the exact `lp_browser_…` name before removing an orphan. Browser interaction still uses `cua_repl`; this command does not automate a browser.

## GitHub image and Kubernetes hosting

`.github/workflows/publish.yaml` checks the code, runs the normal and PostgreSQL suites, builds the standalone, and tests a read-only container with two replicas and concurrent initialization. The source repository is https://github.com/buttahtoast/little-pages. Successful pushes to `main` publish **linux/amd64** and **linux/arm64** images to `ghcr.io/buttahtoast/little-pages`, tagged `sha-<full commit>` and `latest`. Version tags also publish their tag name. GitHub Actions uses its scoped `GITHUB_TOKEN`; registry credentials are not stored in the repository. The Docker base and action versions are pinned by digest/commit. The package must be public for credential-free Kubernetes pulls.

The tenant deployment is maintained in `/Users/pariah/Projects/Development/baehlers/base/little-pages`, included by both its base and active recovery overlay. Its HTTPS origin is **https://little-pages.baehlers.buttah.cloud**. The existing Envoy Gateway login and `baehlers:admin` group protect the whole app and API. Two stateless replicas use a dedicated `little_pages` role/database on the existing `psql-services` CNPG cluster. Credentials use the tenant's SOPS operator; PostgreSQL TLS verifies the server against the mounted CNPG CA. No app volume or sticky sessions are required.

Each pod initializes migrations and reviewed catalog content with `setup --no-snapshot` before starting the server. Concurrent setup and cross-replica workspace writes are exercised by `npm run test:container`. The deployment pins an immutable release image, uses read-only non-root containers, startup/liveness/readiness probes, rolling updates, and a disruption budget. The recovery overlay manages only the new role; restored application credentials stay unmanaged. Database retention and Flux prune protection preserve the database if the app manifests are removed.

Production verification on 2026-12-17: Flux reconciled the deployment and both replicas became ready on separate nodes. Live checks confirmed 1,797 concepts, 221 geography regions, PostgreSQL TLS 1.3 with CA verification, cross-replica template saves, secure cookies, revision conflicts, and rejected cross-origin writes. The temporary verification workspace was removed. Both the site and API redirect anonymous visitors to tenant login; Arc completed tenant sign-in and displayed the editor with “Saved to your workspace.”

To release an update, push the tested source to `main`, wait for the publishing workflow, and update the tenant Kustomization to that image's `sha-<full commit>` tag or digest. Render the active tenant overlay with `kubectl kustomize recovery --load-restrictor LoadRestrictionsNone`, validate it against the cluster, and reconcile/apply the app changes. Keep `COOKIE_SECURE=true` and `PUBLIC_ORIGIN` at the exact HTTPS origin. `deploy/kubernetes.yaml` remains a generic example, not the tenant's deployment source.

Existing local books are not bundled into the public image or automatically moved to another origin. Export/import book backups to transfer them. Workspace cookies remain browser-specific; gateway login controls access but does not merge workspaces between devices. The standalone continues to use local storage, and `.openai/hosting.json` is retained independently of Kubernetes hosting.
