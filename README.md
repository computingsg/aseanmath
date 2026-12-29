# Maths Thinkers around ASEAN

One page that links to the maths sites of all 11 ASEAN countries, with a boat puzzle for each.
**Live site:** https://computing.sg/aseanmath/ (it used to be at `mathsg/asean.html`, which now sends visitors here)

A plain static page, with no build step: `index.html`, `css/asean.css`, `js/asean.js`, `img/asean/` and `fonts/`.
The country links are relative, so to follow them locally, serve the folder above this one.

After changing the page, run `python3 tools/secure.py --write`. It writes the security policy into the page and checks it. GitHub runs the check on every push and once a week.

## How the page works
- **Idea:** the page is one sea. The page colour (`--sea`) matches the water in `fleet.webp`, so the picture melts into the page. Each country has one traditional boat, drawn in that country site's own picture style.
- **Order:** the cards are alphabetical, which is how ASEAN lists its members. The puzzle list above them (`#puzzles`) goes from easier to harder.
- **Puzzles:** each card has the skill and what to know first, the story, the question on its own line, a hint, and "Check my thinking" (answer, drawing, working, and what a common wrong answer means). Say exactly what is counted and in what unit. Nothing in a puzzle may depend on the painted picture. Every drawing needs an `aria-label` that says the same thing. Colours always come with letters or shapes.
- **"More like this"** goes to one topic on that country's site (`../mathmy/#/t/p3t20`). If a topic is renamed or moved there, change it here.
- **Links** are relative (`../mathmy/`), so they work wherever the sites are hosted together. Each country is linked from the map shape, the map label and its card.
- **Map:** drawn from Natural Earth 1:50m data (public domain).
- **Changing a picture:** keep the file name and raise its `?v=` number. Canva source: design DAHedYftqlQ (page 1 is the fleet, then the countries in page order).
- The `name-*.woff2` fonts hold only the letters of each language's own name. New words in those scripts need a new subset.

## The teachers' pages (`teach/`)
A training programme for maths teachers: AI literacy on the maths they teach, towards the AI Ready ASEAN outcomes and
MOE Singapore's emerging 21st century competencies. Built first for primary teachers in Singapore (December 2026).
**Live:** https://computing.sg/aseanmath/teach/

| Page | What it is | Files |
|---|---|---|
| `teach/index.html` | The programme: the loop, the outcomes, the plan for secondary and JC | plain HTML |
| `teach/primary.html` | The 8-hour course in 8 parts (`#part-0` to `#part-7`) | `js/primary.js` holds every part as data |
| `teach/workflow.html` | The lesson workflow for Singapore primary teachers: aim, pick, assess, enable, lesson plan, cascade plan (`?example` opens the worked example, `?t=t09` opens a topic) | `js/workflow.js`, `js/wfprompts.js`, `js/wfexample.js`, `data/q/*.json` |
| `teach/finder.html` | Search one country's pages, see the 21CC check, copy a prompt (`?c=th&q=calendar&t=p3t13`) | `js/finder.js`, `js/prompts.js`, `data/*.json` |
| `teach/class.html` | Four class lessons for P1 to P3 and P4 to P6, two class-screen tools, the planner | `js/class.js` |

- **The lesson workflow** (Gi's brief of 29 December 2026): the teacher chooses which of the nine parts of the emerging competencies the lesson should develop (all nine at the start) and a Singapore topic. The page sorts the topic's questions by the site's labels into "already builds a part" and "not yet". One question is assessed against the nine parts, by the teacher first and then by Gemini. A question that is not there yet is enabled: Gemini brainstorms, the teacher chooses, Gemini writes the task, the teacher approves, sends back or rejects. The approved activities become a lesson plan (outcomes, activities, assessments, and one optional "next door" activity that shows the same question on another country's site), and the approved lesson becomes a cascade plan for teacher leaders and student leaders. The final pack prints both plans and the record of who did what.
  - **Gemini is used by copy and paste.** Each prompt in `wfprompts.js` asks for one JSON object, and `READ` in `workflow.js` reads the reply that the teacher pastes back. Change the keys in both places together. The page never calls an AI service, so the security policy stays as it is.
  - **Violet is Gemini's work, green is the teacher's** (`lane('ai' | 'me')`). `WHO` in `workflow.js` holds the responsibilities that are shown at each step and printed in the pack.
  - **The nine parts** and their look-fors are `PARTS` in `js/kinds.js`. MOE's page names the three competencies and does not define the parts, so the look-fors are working definitions and the page says so.
  - **What the page checks** (`planChecks`): every outcome has an activity and an assessment, numbers such as LO1 are used once, times are above 0 and add up, and every approved activity is used in the lesson itself. A cascade plan also needs safeguards, a rollout and someone who keeps the evidence. The checks run again on every edit and at the moment of approval, and an edit clears the teacher's ticks. A failed hard check, or a change to the class, the level or the activities after the draft was written, stops the approval. It cannot check the maths.
  - **What a colleague gets** comes from `taskOf`: the pack and its text copy both use it, with the drawing in words and the choices for pupils, and the answers and working in a separate part. The cascade prompt carries the approved tasks too, and says whether the lesson has been taught.
  - **Saved plans:** Open and Save are at the top of the page. `readPlan` draws every step of a file out of sight before it replaces the current plan, so when a step needs a new field, give it a default for older files.
  - **The worked example** (`wfexample.js`) follows question 3 of the Primary 4 page "Planning Time Wisely" with replies written in advance. The page shows it as a tour of ten screens to read, with Next and Previous, in which every choice is already made and both plans are shown in full. It does not touch the teacher's own plan, and the real workflow has no example buttons. Its first task draft has a slip on purpose. If that question changes on mathsg, check the numbers there again.
- **Activities:** `teach/js/widgets.js` draws them from plain objects: `sort`, `spot`, `guess`, `order`, `match`, `redact`, `dial`, `role`, `map`. `build` and `tutor` are in `primary.js`. Each one works by tap and keyboard and gives its result in words. A teacher's progress is kept in the browser only (`js/store.js`).
- **Topic lists:** `node tools/topics.mjs` writes `teach/data/<country>.json` (for Singapore with tags from the syllabus map, `mathsg/js/content/align.js`) and every question as plain text in `teach/data/q/<country>-<level>.json`, from the 11 country repositories cloned beside this one. Run it again when a country site adds, renames or relabels a page. Labels come from the Singapore site's `think` labels; on other sites they are carried over when the question has the same id and answer, except the labels about a place or culture. "Possible" marks come from a word search (`SIGNS` in that file).
- **Ideas:** `tools/ideas.mjs` has one way to strengthen each Singapore primary page. Both the labels and the ideas are a first pass by AI, and a teacher has not checked them.
- **The tutor:** `teach/skills/primary-maths-tutor/SKILL.md` is adapted from Jane Street's socratic-tutor (MIT). `teach/skills/README.md` says what was kept and changed. `tutorPrompt` in `js/prompts.js` is the same tutor with one page filled in, so change both together.
- **Facts that will date:** MOE's rules by level (Parliament, 6 May 2026), Gemini's Gems and skills, and the AI Ready ASEAN course pages are quoted in `primary.js`, `class.js` and `teach/index.html`. Check them before a new run.
- **After changing a file in `teach/css` or `teach/js`:** raise the `?v=` on it in the five pages, and on the imports inside the modules that changed, because files are cached for 4 hours.
- **Not built yet:** the secondary and JC versions, translations, and a live connection to Gemini. The 8-hour course and the class kit were written before the lesson workflow and still teach with the topic finder.

## Licence
As in [mathsg](https://github.com/computingsg/mathsg/blob/main/LICENSE), where this page came from. Code: MIT. Content and illustrations: CC BY-NC-SA 4.0 © ComputingSG. Fonts: SIL Open Font License (`fonts/OFL.txt`). The tutor skill in `teach/skills/`: MIT, after Jane Street.
