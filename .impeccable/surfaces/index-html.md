---
version: 2
slug: "index-html"
primary_target: "index.html"
related_targets: ["menu.html"]
---

# Surface: Konso home (index.html)

Scope: the single public page of the pre-launch site. Rebuilt 2026-11-19 as a dark green poster page, restyled 2026-11-22 and reworked 2026-11-24 into the rice-paper-and-green-ink page described in DESIGN.md. Mode: Persuade.
Audience: South Goa holidaymakers and locals on phones; friends following the build.
Action: want to come on opening week and remember the name. The page has no booking, ordering, phone or email yet (none exist), so its exits are the menu, the revolving table menu and a Maps link to Cavelossim. Never present the Maps link as the venue's pin.
Owner brief (still true): the food does the talking; Pan Asian kitchen and bar; opening soon; no invented contacts, dates, reviews or addresses; short copy.
Owner choices since the first brief: a full priced menu on the home page (22 Nov), cream bands and cards (iFoods and SpiceRoute references, logo green on cream), and a chilli-red seal and ticker (24 Nov).

## Direction contract

THESIS: A warm paper menu in green ink, with bottle-green rooms where the food is lit. Refuses the category default of a full-bleed photo hero with "Book a table", and it refuses to fake a way to book.
FIRST VIEWPORT: info strip, header, then the dumpling film filling the rest of the screen edge to edge. Headline on the left over a green scrim ("Dim sum, wok fire and craft cocktails", "wok fire" in gold), lede, two buttons, the red "Opening soon" seal bottom right.
PHONE: header in two rows (mark and Sound, then Signatures / Menu / Bar / Visit); the film fills the screen with the words at the bottom on a scrim and the seal top left (lede hidden under 700px high); menu sections fold into tap rows with the first open.
MOTION: scroll parallax and one pinned wok moment on desktop, all transform and opacity; a ticker; looping films. All of it respects Reduce Motion, and the Pause motion pill stops the ticker and every film.
FINISH: every shipping raster carries its provenance in its .json sidecar; run `python3 src/menu-sync.py` after menu changes; critique and audit 2026-11-29 findings are fixed.
