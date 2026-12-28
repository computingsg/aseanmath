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

## Licence
As in [mathsg](https://github.com/computingsg/mathsg/blob/main/LICENSE), where this page came from. Code: MIT. Content and illustrations: CC BY-NC-SA 4.0 © ComputingSG. Fonts: SIL Open Font License (`fonts/OFL.txt`).
