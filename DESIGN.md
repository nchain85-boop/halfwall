---
name: 半墙 Halfwall
description: One small flat on a seamless table, with the hour as its colour
colors:
  table-morning: "#b4cddb"
  table-midday: "#a9ccd3"
  table-sunset: "#e2a583"
  table-dusk: "#56527c"
  table-evening: "#1f2c4a"
  table-late: "#121b33"
  ink: "#17261f"
  ink-night: "#f3e8cd"
  sun: "#f0b51f"
  plate-morning: "#e3ebeb"
  plate-evening: "#161f36"
  tile-morning: "#f3f5f1"
  tile-night: "#aab1c6"
  field: "#fffdf5"
  error: "#a3271b"
  error-night: "#ffb4a4"
  cut-retro: "#2f6b4a"
  cut-cream: "#cf8f6e"
  cut-dark: "#b98d56"
  cut-japan: "#3a4f73"
  studio-ground: "#dfe8e8"
  studio-paper: "#fbfcf8"
  studio-soft: "#44564e"
  studio-rule: "#c3d0cd"
typography:
  mark:
    fontFamily: "Noto Sans SC Variable, PingFang SC, Microsoft YaHei, sans-serif"
    fontSize: "44px"
    fontWeight: 900
    lineHeight: 1
    letterSpacing: "0.01em"
  total:
    fontFamily: "Familjen Grotesk Variable, Noto Sans SC Variable, PingFang SC, Microsoft YaHei, sans-serif"
    fontSize: "34px"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "Familjen Grotesk Variable, Noto Sans SC Variable, PingFang SC, Microsoft YaHei, sans-serif"
    fontSize: "24px"
    fontWeight: 700
    lineHeight: 1.2
  title:
    fontFamily: "Familjen Grotesk Variable, Noto Sans SC Variable, PingFang SC, Microsoft YaHei, sans-serif"
    fontSize: "20px"
    fontWeight: 700
    lineHeight: 1.2
  body:
    fontFamily: "Familjen Grotesk Variable, Noto Sans SC Variable, PingFang SC, Microsoft YaHei, sans-serif"
    fontSize: "16px"
    fontWeight: 500
    lineHeight: 1.4
  label:
    fontFamily: "Familjen Grotesk Variable, Noto Sans SC Variable, PingFang SC, Microsoft YaHei, sans-serif"
    fontSize: "16px"
    fontWeight: 600
    lineHeight: 1.2
  note:
    fontFamily: "Familjen Grotesk Variable, Noto Sans SC Variable, PingFang SC, Microsoft YaHei, sans-serif"
    fontSize: "13.5px"
    fontWeight: 500
    lineHeight: 1.4
rounded:
  control: "10px"
  button: "12px"
  plate: "14px"
  panel: "18px"
  sheet: "20px"
  round: "50%"
spacing:
  gap: "8px"
  row: "14px"
  sheet: "20px"
  edge: "26px"
components:
  button-main:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.plate-morning}"
    typography: "{typography.label}"
    rounded: "{rounded.button}"
    padding: "8px 12px"
    height: "50px"
  button-main-night:
    backgroundColor: "{colors.ink-night}"
    textColor: "{colors.plate-evening}"
  button-plain:
    backgroundColor: "color-mix(in srgb, #17261f 11%, transparent)"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.button}"
    padding: "8px 12px"
    height: "50px"
  button-plain-hover:
    backgroundColor: "color-mix(in srgb, #17261f 19%, transparent)"
  button-round:
    textColor: "{colors.ink}"
    rounded: "{rounded.round}"
    size: "44px"
  nav-label:
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.control}"
    padding: "0 10px"
    height: "44px"
  picker:
    backgroundColor: "{colors.plate-morning}"
    textColor: "{colors.ink}"
    rounded: "{rounded.panel}"
    padding: "8px 10px 12px"
    width: "720px"
  picker-card-image:
    backgroundColor: "{colors.tile-morning}"
    rounded: "{rounded.button}"
  list-sheet:
    backgroundColor: "{colors.plate-morning}"
    textColor: "{colors.ink}"
    rounded: "{rounded.panel}"
    padding: "0 20px 22px"
    width: "420px"
  input:
    backgroundColor: "{colors.field}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.control}"
    padding: "11px 13px"
  toast:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.table-morning}"
    rounded: "{rounded.plate}"
    padding: "0 8px 0 18px"
    height: "48px"
---

# Design System: 半墙 Halfwall

## Overview

**Creative North Star: "The Model on the Table"**

The page is one physical model of a flat standing on a seamless table. The table, the sky and the page background are the same surface, and its colour is the hour. Everything else is a short label set on that table, close enough to read and small enough to forget.

Colour and texture belong to the flat: walnut, corduroy, cane, tatami, marble. The interface borrows from it and never competes. A style button is a sliver of that style's wall. The 半墙 mark is cut the way the walls are cut. The sun you drag is the sun that lights the rooms.

The studio page is the working side of the same world. It keeps the mark, the typeface, the ink and the sun yellow, and swaps the live table for one quiet fixed ground, because someone is reading a list there.

**Key Characteristics:**
- One model fills the screen; labels stay at its edges.
- The background is the time of day and moves with the slider.
- One ink colour does the work of text, icons, rings and main buttons, and flips to cream after dark.
- Four styles that differ in shape and material as well as colour.
- Movement comes from the model: walls and furniture travel through the floor.
- English and Chinese carry the same weight everywhere.

## Colors

One live background, one ink, one yellow; the rest of the colour is in the furniture.

### Primary
- **Table of the Hour** (`--ground`): the page background, the 3D sky and the browser's theme colour, written by `Stage.onDay` from the keys in `src/scene/day.ts`. It runs from morning blue (#b4cddb) through midday (#a9ccd3), sunset (#e2a583) and dusk (#56527c) to evening (#1f2c4a) and late night (#121b33), blending between keys. The hexes here are samples; the source of truth is `day.ts`.

### Secondary
- **Sun Yellow** (#f0b51f): the sun on the day arc. Also the core of the ring on a focused picker card, an 18% tint on a hovered picker picture, and the "New" tag on the studio page. By night the sun becomes a crescent moon in the ink colour.

### Tertiary
- **Cut Edges**: the top edge of every wall takes one solid colour per style: retro green (#2f6b4a), cream blush (#cf8f6e), dark brass (#b98d56), Japanese indigo (#3a4f73). They live in the 3D model only.
- **Wall Slivers**: each style button shows paint, dado and rail, in that order. Cream #fbf5ea, #e8d8be, #dfbf92. Retro #fbeecb, #6fa582, #6b3a1f. Dark #5b5e61, #33261e, #b98d56. Japanese #efe8d9, #cfae7c, #8a5f36.

### Neutral
- **Ink** (#17261f by day, #f3e8cd after dark): text, icons, outlines, underlines and the main button. The root gains `.night` after 18.93 and the ink flips once. From 18.3 to 19.5 the root also has `.dusk`: the ink goes to #000 before the flip and #fff after it, because the table is too mid-toned for the soft inks.
- **Plate** (`--plate`): solid backing for panels and close-up labels. By day 38% table with 62% warm white #fffdf5; by night 62% table with 38% near-black #080b16. In the morning that is #e3ebeb, in the evening #161f36.
- **Tile** (`--tile`): the ground behind furniture pictures. By day 16% table in warm white (morning #f3f5f1); by night a fixed #aab1c6, so dark pieces still show.
- **Field White** (#fffdf5): inputs, with dark ink text at every hour.
- **Error** (#a3271b, #ffb4a4 at night): error text only.
- **Studio neutrals**: ground #dfe8e8, paper #fbfcf8, secondary text #44564e, rules #c3d0cd.

### Named Rules
**The Hour Rule.** On the flat's page, surfaces derive from `--ground` with `color-mix`. A new panel uses `--plate` or `--tile`, so it stays right at every hour.

**The One Ink Rule.** Emphasis is ink, weight and underline. Tints of ink (9 to 19%) make hover and secondary fills.

## Typography

**Display Font:** Noto Sans SC Variable, for the 半墙 mark only
**Body Font:** Familjen Grotesk Variable, with Noto Sans SC Variable for Chinese, then PingFang SC and Microsoft YaHei

Both faces are self-hosted through Fontsource. Familjen Grotesk is plain with a slight quirk, which suits short labels; Noto Sans SC sits beside it at the same sizes and weights.

### Hierarchy
- **Mark** (900, 44px, line-height 1; 36px on phones, 34px on the studio page): 半墙, always cut. "Halfwall" sits beside it at 600, 21px.
- **Total** (700, 34px, 1.1, -0.02em; 38px on the studio page): the price, the only large number on a surface.
- **Headline** (700, 24px, 1.2): sheet titles. The studio page uses 30px for the page title and 27px for the open request.
- **Title** (700, 20px, 1.2): the piece named in the picker. Room headings are 17px in the list and 18px on the studio page.
- **Body** (500, 16px, 1.4): default text; 15px for supporting lines, studio notes held to 62ch.
- **Label** (600, 16px, 1.2): buttons and header controls.
- **Note** (500, 13.5px, 1.4): the line saying the studio is invented. The smallest size in use.

### Named Rules
**The Weight 500 Rule.** Text starts at 500 and steps to 600 and 700. Weight 900 belongs to the mark.

**The Steady Figures Rule.** Prices, sizes and times use tabular numerals; prices and sizes also never wrap (`.num`).

## Layout

The canvas fills the viewport and the labels pin to its edges. On a wide screen the mark is top left, the list and language top right, styles down the left, rooms down the right, and the day arc along the bottom (600px at most). Page edges are 26px, and 20px on phones.

On upright screens (up to 640px wide, or taller than wide) the rooms become a row under the header and the styles a row of four above the arc. Room names use their short forms. On short screens (up to 520px high) picker cards turn sideways, with the picture beside the name. The camera pulls back until the whole flat fits in either orientation, and a little further on short screens to leave the arc its room.

Choices for a piece open along the bottom (720px at most) and the camera moves so the piece stays clear of them. The list opens on the right (420px at most, 10px inset) and rises from the bottom at 86dvh on phones.

The studio page is an inbox (290 to 360px) beside one open request, 28px apart in a 1240px container. Below 860px it shows one or the other.

Spacing is tight inside groups (2 to 8px), 14px between a picture and its text, 20px inside sheets, and about 26px above a room heading against 4px below it. Controls are at least 44px high; list actions are 50px.

## Elevation & Depth

The interface casts no shadows. Depth belongs to the model: a real sun shadow on the table, shading in the corners, lamplight after dusk and the shallow focus of a photographed miniature. Panels separate from the scene by being solid.

### Shadow Vocabulary
- **Chosen ring** (`box-shadow: inset 0 0 0 3px var(--ink)`): the selected picker picture. It is a ring, drawn with a shadow.
- **Focus core** (`box-shadow: inset 0 0 0 7px var(--sun)` under a 3px ink outline at -3px): the focused picker picture, showing 4px of yellow inside the ink.

### Named Rules
**The Close Rule.** Labels sit straight on the table while the whole flat is in view. When the camera comes near enough for the flat to pass under them, the root gains `.close` and each group gets a solid plate, faded in over 0.45s.

**The Clear Backdrop Rule.** The list opens over an undimmed scene, so the flat stays visible while you read its price.

## Shapes

The recurring form is the half wall: a pale upper part, a rail, a coloured lower part. It appears in the 3D rooms, the style buttons and the site icon. The mark repeats it in type: the top half of 半墙 is cut at mid-height and drops to 32% opacity, while the lower half stays solid.

Interface corners are soft and grow with the surface: 10px for controls and fields, 12px for buttons and pictures, 14px for label plates and the toast, 18px for panels, 20px for the phone sheet and the studio's request panel. Round shapes are the icon buttons, the sun and the moon.

Icons are authored strokes on a 24 grid with round caps and joins (2.4 wide, 2.6 on the studio page): close, previous, next. The drawn lines are the day arc (3 units, 5 on phones) and the thin outline round each wall sliver (1.6).

## Components

### Buttons
Solid and quiet, with the ink doing the emphasis.
- **Main:** ink fill, plate-coloured text, 12px corners, at least 50px high and full width in a sheet. Hover mixes in 14% plate.
- **Plain:** 11% ink tint; 19% on hover. Two share a row under the main button.
- **Round:** 44px icon button with no fill; 10% ink tint on hover.
- **Link:** 700 weight, underlined, used for Undo and small actions.
- **Focus:** 3px ink outline, offset 1px (2px on the studio page). Hover styles sit inside `@media (hover: hover)`, so a tap never leaves one behind.

### Navigation
Plain words on the table.
- **Styles:** a wall sliver (20 by 25px) and the name. The chosen sliver grows from its base to 1.32 and its name turns 700 with a 3px underline.
- **Rooms:** names only, with the same weight and underline when chosen.
- **Header:** the list button always shows the live total; the language button shows the other language.
- **States:** 9% ink tint on hover, 3px ink outline set 2px inside on focus. Chosen items carry `aria-pressed`.

### Day Arc (signature)
A curve from early morning to late night with a sun to drag. The travelled part is solid ink, the rest 26%. The line is cut away around the sun or moon by an SVG mask that travels with it, so the table shows through the hollow of the crescent. The part of the day and the clock sit underneath. A real range input lies over the drawing, so touch, keyboard and screen readers all work. After dark the sun turns into a crescent.

### Picker (signature)
Four choices for one piece, one from each style, along the bottom of the screen.
- **Head:** previous, the piece and its size, next, close.
- **Cards:** picture on a tile, name, price. No card outline or fill.
- **Chosen:** 3px ring inside the picture, name at 700 and underlined.
- **Focus:** the same 3px ink ring in the same place, gaining a 4px yellow core. The ring always sits inside the picture, so a card shows one ring at a time.

### List and Sheets
A solid plate with a sticky head. The total comes first, then the line saying prices are invented, then actions, then rows by room. A row is a picture (84 by 63px), the piece, its product name and size, and its price; tapping it goes to the piece.

### Inputs
Field white with a 2px border of 55% ink, 10px corners and a bold label above. Optional fields say so in words. Focus adds the 3px ink outline. Errors are written beneath the field in the error colour and focus returns to it.

### Tip and Toast
Reversed plates: ink fill, table-coloured text. The tip names the piece under a mouse with its price. The toast reports one thing and may offer Undo; it stays 3.6s, or 12s with an action.

### The Flat (signature)
- **Walls:** those facing you slide down to a 0.3m stub and rise again as you turn. The rail sits at 1.04m of a 2.55m wall.
- **Furniture:** pieces leave and arrive through the floor. A swap takes 0.36s out and 0.85s in; a new style sweeps across from the window side.
- **Cream:** looped wool, fluted fronts, pale oak, curves. Plain windows, blush edge.
- **Retro:** walnut, chrome tube, cane, terrazzo, wine corduroy, yellow steel. Painted green dado, green edge.
- **Dark:** black steel, smoked oak, veined marble, cognac leather. Grey plaster above a slatted dado, brass edge. It gets extra light, because its rooms soak it up.
- **Japanese:** cedar, tatami, paper light, indigo cloth, everything low. Shoji windows, indigo edge.

### Studio Page
Fixed ground, one paper panel, a table with 1px rules and a 3px rule above the total. The open request in the inbox takes the paper colour. "New" is ink on sun yellow; "Answered" is plain secondary text.

## Do's and Don'ts

### Do:
- **Do** build new surfaces on the flat's page from `--ground`, `--plate`, `--tile` and `--ink`, and check them in the morning, at dusk and at night.
- **Do** give a new style its own furniture shapes, materials, window type and one solid cut-edge colour, and draw its button as a sliver of its wall.
- **Do** bring objects in and out through the floor, and ease interface panels with `cubic-bezier(0.16, 1, 0.3, 1)` over 0.45s.
- **Do** write every interface string in English and Chinese together, and let the layout hold both.
- **Do** say that the studio, furniture and prices are invented wherever a surface introduces a total or a request.
- **Do** make changes instant under reduced motion, and keep every control reachable by keyboard with a 3px ink outline.

### Don't:
- **Don't** put a fixed background colour on the flat's page; the hour sets it.
- **Don't** add drop shadows, blur or dimmed backdrops to interface panels; the model carries the depth.
- **Don't** make a style by recolouring another style's furniture.
- **Don't** show two rings on one picker card or draw one outside its picture, or a hover style outside `@media (hover: hover)`.
- **Don't** let labels run over the flat without their plates.
