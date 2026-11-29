---
name: Konso
description: Pre-launch site for Konso, Pan Asian Kitchen | Bar, Cavelossim. Warm rice paper and green ink, with bottle-green rooms for the film, the bar and the footer.
colors:
  rice-paper: "#F6EEDC"
  rice-paper-deep: "#EDE1C6"
  card-paper: "#FFFAEC"
  green-ink: "#10301C"
  muted-ink: "#46513F"
  chilli-red: "#B3261A"
  bottle-green: "#06180D"
  strip-green: "#041209"
  room-surface: "#0B2A14"
  steam-cream: "#F2E8D2"
  quiet-cream: "#C9BFA4"
  gold-foil: "#D89D3C"
  gold-highlight: "#F0BE62"
  gold-on-paper: "#87591A"
  logo-cream: "#F7F1E3"
  logo-green: "#061C0E"
  seal-cream: "#FBEFD8"
  veg-green: "#4CAF5A"
  non-veg-brick: "#C0562E"
typography:
  display:
    fontFamily: "Prata, Georgia, serif"
    fontSize: "clamp(38px, 4.6vw, 72px)"
    fontWeight: 400
    lineHeight: 1.04
    letterSpacing: "-0.01em"
  headline:
    fontFamily: "Prata, Georgia, serif"
    fontSize: "clamp(30px, 3vw, 44px)"
    fontWeight: 400
    lineHeight: 1.12
    letterSpacing: "-0.01em"
  poster-word:
    fontFamily: "Prata, Georgia, serif"
    fontSize: "clamp(56px, 6.6vw, 96px)"
    fontWeight: 400
    lineHeight: 0.95
  title:
    fontFamily: "Prata, Georgia, serif"
    fontSize: "21px"
    fontWeight: 400
    lineHeight: 1.12
  body:
    fontFamily: "Montserrat, Helvetica Neue, Arial, sans-serif"
    fontSize: "15.5px"
    fontWeight: 400
    lineHeight: 1.7
  body-lead:
    fontFamily: "Montserrat, Helvetica Neue, Arial, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.7
  menu-description:
    fontFamily: "Montserrat, Helvetica Neue, Arial, sans-serif"
    fontSize: "13.5px"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "Montserrat, Helvetica Neue, Arial, sans-serif"
    fontSize: "12px"
    fontWeight: 600
    letterSpacing: "0.18em"
rounded:
  pill: "999px"
  card: "22px"
  window-foot: "14px"
  note: "10px"
  film-frame: "16px"
  focus: "2px"
spacing:
  gutter: "clamp(16px, 4vw, 56px)"
  max: "1240px"
  tap-target: "44px"
components:
  button:
    backgroundColor: "{colors.green-ink}"
    textColor: "{colors.logo-cream}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "0 28px"
    height: "48px"
  button-hover:
    backgroundColor: "{colors.chilli-red}"
    textColor: "#FFFFFF"
  button-line:
    backgroundColor: "transparent"
    textColor: "{colors.green-ink}"
    rounded: "{rounded.pill}"
  button-line-on-green:
    textColor: "{colors.gold-highlight}"
    rounded: "{rounded.pill}"
  signature-card:
    backgroundColor: "{colors.card-paper}"
    textColor: "{colors.green-ink}"
    rounded: "{rounded.card}"
    padding: "12px"
  menu-note:
    backgroundColor: "{colors.card-paper}"
    textColor: "{colors.muted-ink}"
    rounded: "{rounded.note}"
    padding: "12px 18px"
  ticker:
    backgroundColor: "{colors.chilli-red}"
    textColor: "{colors.seal-cream}"
    typography: "{typography.title}"
  motion-pill:
    backgroundColor: "{colors.seal-cream}"
    textColor: "{colors.chilli-red}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    height: "44px"
---

# Design System: Konso

## Overview

**Creative North Star: "The Rice-Paper Menu Room"**

A warm paper menu with green ink, a chilli-red seal and a few dark bottle-green rooms where the food is lit. Most of the page is rice paper in two shades with Prata headings in green ink; the header, the wok film, the bar and the footer drop into bottle green, so the page moves from daylight to the room you will sit in. Food and drink are always photographed or filmed, cut out or set in arched windows, never drawn.

It is a neighbourhood pub, not fine dining: warm before posh. The page is long on food and short on claims. It never invents a phone number, a booking, a review or an opening date, and the footer says the dishes are renders.

The rework of 24 Nov 2026 replaced the earlier all-green "dark room" (gold foil names over a fixed emerald ground, no cards, no prices). That world is retired. Gold foil lettering is no longer used on the page; the logo and the wordmark are the only gold lettering.

**Key Characteristics:**
- Rice paper (#F6EEDC) and a deeper paper band (#EDE1C6); bottle green for the header, wok film, bar and footer.
- One hot accent: chilli red, on the seal, the ticker, the prices, the one hot word in the headline.
- Arches: food sits in arch-topped windows (the four signature cards), echoing the logo's curve. The hero is the exception: a full-bleed film.
- Fine gold hairline ornaments (a diamond between two rules) under every section heading.
- Prata for names and headings, Montserrat for everything that explains, tracked uppercase Montserrat for labels only.

## Colors

Two moods, one palette: paper with green ink, and bottle green with cream and gold.

### Primary
- **Green Ink** (#10301C): headings, body ink and the primary button on paper.
- **Chilli Red** (#B3261A): the seal, the ticker band, prices, the word "wok fire", the selected-tab underline and button hover. 5.6:1 on rice paper.
- **Gold Foil** (#D89D3C) and **Gold Highlight** (#F0BE62): gold on the dark rooms only: the ornament, the outline buttons, hover states and text on green.

### Secondary
- **Gold on Paper** (#87591A): the gold that stays readable on paper (5:1): menu sub-lines, tags, hours labels.

### Neutral
- **Rice Paper** (#F6EEDC) and **Rice Paper Deep** (#EDE1C6): the page and its second band (signatures, visit).
- **Card Paper** (#FFFAEC): signature cards and the menu note.
- **Muted Ink** (#46513F): secondary text on paper, 7:1.
- **Bottle Green** (#06180D), **Strip Green** (#041209), **Room Surface** (#0B2A14): the header, the info strip and footer, and surfaces inside the dark rooms.
- **Steam Cream** (#F2E8D2) and **Quiet Cream** (#C9BFA4): text on the dark rooms.
- **Logo Cream** (#F7F1E3) and **Logo Green** (#061C0E): the logo's own paper and ink, used for the lockups and button text.

### Named Rules
**The Hot Word Rule.** Chilli red is the only warm accent on paper. It lives on the seal, the ticker and the prices. Do not spread it onto headings or large panels. On the dark hero the one hot word is gold highlight instead.
**The Gold Stays In The Dark Rule.** On paper use Gold on Paper (#87591A) or green ink; Gold Foil and Gold Highlight are for text and outlines on green only, where they clear 7:1.

## Typography

**Display Font:** Prata (with Georgia, serif)
**Body Font:** Montserrat, variable 100-900 (with Helvetica Neue, Arial, sans-serif)

**Character:** Prata is the brand kit's high-contrast serif, set with kerning and `text-wrap: balance` and slightly tight tracking. Montserrat is the kit's lockup face: quiet in body, tracked and uppercased for labels.

### Hierarchy
- **Display** (400, clamp(38px, 4.4vw, 68px), 1.04): the hero headline in steam cream over the film; "wok fire" in gold highlight (chilli red fails on the dark film).
- **Poster Word** (400, clamp(56px, 6.6vw, 96px), 0.95): the single word over the wok film ("Toss"), in gold on the dark room.
- **Headline** (400, clamp(30px, 3vw, 44px), 1.12): section headings ("Order these first", "The menu", "Kokum, feni and soju", "Cavelossim, South Goa").
- **Title** (400, 21px): dish names on the cards; menu item names are 17px Prata.
- **Body** (400, 15.5px, 1.7): the few lines of copy; lead lines at 17px. Menu descriptions 13.5px / 1.6, max about 45ch in the two-column list.
- **Label** (600, 12px, 0.18em, uppercase): nav, buttons, tags, hours labels, the Pause motion pill. Twelve pixels is the floor; nothing renders smaller.

### Named Rules
**The Label Row Rule.** Uppercase tracked Montserrat is for controls and tags only. Headings are Prata sentence case; body and captions are sentence case.
**The Twelve Pixel Floor.** No text under 12px. Tracked labels are short, uppercase, and 600 weight to stay legible on a phone in sun.

## Layout

One column of full-width bands, each with its own mood: info strip, sticky header, hero, red ticker, signatures on paper-deep, the wok film, the menu on paper, the bar in green, visit on paper-deep, footer. Content is centred to a 1240px max with a fluid gutter of clamp(16px, 4vw, 56px).

- **Header:** a three-column grid on desktop (mark, centred links, Sound and the See the menu button). Sticky.
- **Hero:** the dumpling film fills the whole screen under the header (100svh minus the header, 16:9 source, `object-fit: cover`). The words sit on the left over a green scrim: a three-line headline, the lede and two buttons, with the red seal bottom right. On phones the film still fills the screen, the words drop to the bottom on a scrim, and the seal moves top left; on short phones (under 700px high) the lede is hidden. Landscape phones keep the words in the left 44%.
- **Signatures:** four cards in a row (two on tablet; a horizontal snap-scroller on phones).
- **Menu:** Food and Drinks tabs; each section is a two-column list with round thumbnails and prices. On phones each section folds into a tap row and the first stays open, so Bar and Visit are never thousands of pixels away.
- **Bar:** the pour film beside the copy, then four cut-out glasses on one line.
- **Phones (≤820px):** the header becomes two rows (mark and Sound, then the four section links), the ghost "See the menu" button is hidden because it repeats "Menu", the hero stacks with the image first, the signatures scroll sideways. Landscape phones keep one header row.

Spacing is generous between bands (clamp(64px, 10vh, 112px)) and tight within a card. Every tap target is 44px or more except inline links inside sentences.

## Elevation & Depth

Flat. There are no drop shadows. Depth comes from band colour (paper, deep paper, green), a 1px hairline border on cards and note boxes, and the scrim that darkens the hero film behind the words. Photos are inside arch windows or cut out; they never float on a shadow.

## Shapes

Round things are the brand: the pill (999px) for every button and the Pause motion control, the arch (a 999px radius on the top corners only) for the signature card photos, the circle for the seal and the menu thumbnails. Cards use a 22px radius with a 14px foot on the arch window; the menu note uses 10px; the bar's pour film sits in a 16px frame. Diet marks are small squares in veg green (#4CAF5A), non-veg brick (#C0562E) or gold-on-paper for "either". Ornaments are two hairlines and two small diamonds in gold.

## Components

### Buttons
- **Primary:** green-ink pill, logo-cream text, label type, 48px high (44 in the header). Hover turns chilli red.
- **Outline:** transparent with a 1.5px ink border; on green rooms the border and text are gold highlight and the hover fills gold.
- **Focus:** a 2px outline in the accent colour, 3px offset.

### Signature cards
Card Paper, 22px radius, 1px hairline, an arch photo on top that crossfades to its film when the film is playing, a Prata title, two lines of copy and the price in chilli red. Hover lifts 6px on a fine pointer.

### Ticker and Pause motion
A chilli-red band of Prata words (Dim sum, Bao, Wok fire, Craft cocktails, Kokum, Cashew feni, Soju, Cold beer) scrolling slowly, with a cream pill at its right end labelled Pause motion. The pill stops the ticker and every looping film and turns into a play triangle; it is the page's control for WCAG 2.2.2. The text fades out under the pill with a mask.

### Navigation
Top bar in bottle green: the gold wordmark left, four tracked labels centred (Signatures, Menu, Bar, Visit), Sound and a See the menu outline button right. Hover turns a link gold and draws a 1px underline. On phones the links drop to a second row.

### Menu
Tabs for Food and Drinks with a chilli underline on the selected one. Each item: a round thumbnail, a Prata name with veg / non-veg / either squares and chilli flames, the price right-aligned in chilli red, a 13.5px description. Prices carry no currency symbol, by the picture-menu rule. The Steamer for Two note sits in a card-paper box above the list.

### Seal
The red "Opening soon" seal, rotated -9°, bottom right over the hero film (top left on phones). It is the only place the status is stated big; the Visit section repeats it once in a sentence.

## Do's and Don'ts

### Do:
- **Do** keep chilli red to the seal, ticker, prices and one hot word.
- **Do** set food and drink in arch windows or as cut-outs; photographs never sit in plain rectangles on the paper bands.
- **Do** keep every control at 44px or more and every label at 12px or more.
- **Do** give every looping or scrolling element a pause control and a Reduce Motion state; animate with transform and opacity only.
- **Do** keep copy honest: no phone, email, booking, review or opening date until they exist; call the Maps link what it is ("See Cavelossim on Maps").

### Don't:
- **Don't** use gold foil lettering or Gold Highlight on paper; that was the retired dark-room look.
- **Don't** add drop shadows, gradient text, or a second hot accent.
- **Don't** repeat "Opening soon" in more places than the seal and the Visit line.
- **Don't** put a menu in a modal, or an uppercase tracked label above a heading.

## Build notes
- The home menu and every `data-dish` price are written by `python3 src/menu-sync.py` from Garden/menu/build.py: run it after any menu change. The Garden source is the only menu truth; `menu.html` is built from it too.
- Motion is GSAP 3.12.5 + ScrollTrigger (vendored in assets/v2/vendor) with Lenis smooth scroll, all transform and opacity, off under Reduce Motion. Headless Chrome on this Mac inherits Reduce Motion: test with the media feature set to no-preference.
- Videos load a screen early and play only while on screen. The Pause motion pill sets `html.is-still`, pauses every video and blocks replays until pressed again.
