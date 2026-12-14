# Voight-Kampff

Herdr as the Voight-Kampff machine from *Blade Runner* (1982; Los Angeles, 2019): your agents are
subjects under test, each one a "Nexus" whose pupil fluctuates while it works and dilates when it
needs you; your spaces are small phosphor monitors, your tabs are channel keys on the examiner's
console, and the terminals sit in dark gunmetal housings under an amber lamp. Thin Josefin Sans
wordmark, engraved Michroma labels, IBM Plex Mono readouts, and colour (amber, red) only where
something is happening.

![Voight-Kampff](preview.png)

## What you see

The window has 14 px padding and 10 px gaps over a dark interview-room picture
(`mods/vk-crown/art/room.png`, `fit: cover`), with no title bar (traffic lights moved off-screen)
and IBM Plex Mono as the UI font. Every housing is `#111315f0` with a 1 px `#33383d` border and
8 px corners. Terminals get 14 px / 12 px padding and opacity 0.92. Layout colours: accent
`#ffa63d`, background `#181c1f`, canvas `#0a0a09`, chrome `#111315`, surface and popover
`#181b1e`, border `#33383d`, input and selected `#24282c`, hover `#1d2024`.

- **Top, the deck (72 px)** (`vk-crown`): on the left a vent grille carrying a dark screwed-on
  plate `#0c0d0e` engraved VOIGHT-KAMPFF (Michroma 22 px, bone `#e8e2d4`, letter-spaced), a hairline
  divider, then MODEL 6 (amber, 9.5 px) over L.A.P.D. PROPERTY (`#a59f92`, 8.5 px). On the right
  the clock `21:43` (IBM Plex Mono Light 28 px, amber) over "LOS ANGELES · 29 NOV 2019" (the real
  day and month, the year always 2019). Then two toggle switches with lamps: the frame switch
  (square lamp, amber and up while the window is maximized, hollow and down when it is not) and
  the power switch (round green lamp (the iris olive, drawn in `tex/lamp-green.svg`), lever up).
- **Left, SUBJECTS (300 px, 240–460)** (`vk-subjects`): three small monitors on one bezel
  (`#181b1e`, 10 px corners, label plate under each), each with a glass shade, two sets of scan
  lines and a slow brightness drift.
  - SUBJECTS: one 30 px row per space: `SUBJ 01`, the name in capitals, a 6 px status lamp, the
    tab count. The shown space is inverted (pale `#cfe3ea` bar, dark `#0a1418` text); the others
    are phosphor on `#0a1418`. Below the rows, "+ NEW SUBJECT".
  - TRANSCRIPT (92 px): a cursor "Q." and one of 50 test questions typing itself out, two
    characters every 55 ms, held about 5 s, cleared, next.
  - RESPIRATION (150 px): a pale grey `#b9c7c9` screen with seven overlapping near-black circles
    drifting and swelling (the "inky dancing blob"), and 40 hairline bars along the foot; label
    shows `N ACTIVE` (agents working).
- **Centre, the terminals**: each pane has a 30 px housing header (`vk-pane`) with a red eyepiece
  lens, the program name (IBM Plex Mono 13 px) and folder (`~/…`, 11 px, `#5b7882`), machined
  ribs, ten amber voice lamps, a status phrase in Michroma, and five keycaps 22 x 20 px (split
  right, split down, full, zoom, close). Pane gap 10, radius 10, background `#181c1ff0`, 5 px border
  `#181b1e`, focus border 5 px `#3b3024`, unfocused veil 0.35, header always shown.
- **Side panel (hidden until opened, 368 px, min 280; Markdown 640 px)**: 6 px padding, a 30 px
  header strip (`panel-head`, "FILES", "DIFF" or "MARKDOWN", with full, zoom and close keys in
  the same housing style) over Herdr's Files, Changes or the Markdown panel.
- **SKILLS panel (hidden until opened, 400 px, 380–720)**: the skillsgate mod.
- **Right, SUBJECT (360 px, 280–560)** (`vk-eye`): "SUBJECT" and `02 / 04` (which one is on
  screen of how many); the subject's name in Josefin Sans 22 px (bone, red when blocked); the
  eye monitor, a square rounded CRT with an olive-green iris, black pupil and a glint under
  interlace scan lines; VOICE, sixteen amber cells; readouts `PUPIL 4.1mm`, `BLUSH .31`, `RESP 14`
  in the status colour; a 48 px polygraph strip (PULSE in `#5b7882`, BLUSH in amber, scrolling over
  a graticule, `×1`, `×2` or `×4` by state); then one 38 px row per agent and a footer "03
  SUBJECTS · 01 RESPONDING · 01 AWAITING". Each row: a status square, the name
  (`SPACE / PROGRAM`, capitals), `SUBJ N6-42` (the number is the Nexus model, the two digits are
  fixed per agent) and the state phrase.
- **Bottom row (76 px)**: the console (`vk-console`, weighted to fill): SPACES key, the tabs as
  channel keys, +, the CHAN / ACTV / WAIT dash, then the panel keys. Beside it, usage limits
  (`usage-limits`, 860 px, min 130).
- **Theme** `themes/VoightKampff.json`: background `#0a0a09`, foreground `#d8d2c4`, selection
  `#3a3328`, cursor `#ffa63d`; status colours working `#ffa63d`, blocked `#ff3b2f`, done `#cfe3ea`,
  idle `#5b7882`; ANSI 0–15 `#121212 #ff5a4a #9fbf7a #ffa63d #6f9fb3 #c98aa8 #8fc1cc #d8d2c4
  #55524b #ff8576 #bcd89a #ffc27a #9cc3d4 #e0aac4 #b9e0e8 #f4efe4`.
- **Console keys**: each key is an aircraft toggle switch (a 21 x 28 lever, up when on, down when
  off) with a 5 px pinpoint lamp above it (amber `#ffa63d` on, `#5c3a12` off) and its name
  engraved below (Michroma 8.5 px). Channel keys (tabs) are 168 x 44 px dark keys with a 4 px lamp
  strip along the top, a small `CH 01`, and the name in capitals (13 px).
- **The Nexus name**: wherever the layout would print "Claude Code" it prints "Nexus 7"
  (Fable), "Nexus 6" (Opus, and the default), "Nexus 5" (Sonnet) or "Nexus 4" (Haiku), by the
  model the terminal runs. Display only.

## How it behaves

- **Agent status** everywhere (pane header, tab lamp, space lamp, subject row, eye):
  - working: amber `#ffa63d`; pane lamps dance, tab lamp flickers, status phrase PUPIL
    FLUCTUATION; the eye's pupil swings between 10% and 19% of the screen's side (period 2.6 s,
    uneven, three out-of-step swings) and the iris tissue bunches with it; voice cells flicker;
    RESPIRATION's blob thrashes about 2.2 times faster with larger swings and the bars rise.
  - blocked: red `#ff3b2f` and strobing; INVOLUNTARY DILATION; the pupil dilates wide and fast
    (15–36%, period 1.4 s) under a throbbing red cast; WAIT on the dash goes red above zero;
    RESPIRATION gains a flickering red line.
  - done: pale `#cfe3ea`; BLUSH RESPONSE; the pupil is small and nearly still (8.5–9.5%).
  - idle: dim `#5b7882`; AT REST; the pupil is still at its smallest (11.5%).
  - The eye moves only when the subject on screen is the agent whose terminal has the keyboard
    and is working or blocked; otherwise the screen is still. Idle subjects on an out-of-date
    Claude Code carry a bone RETIRE tag in place of the phrase.
- **Which subject the eye shows**: the one you clicked in the list (until the keyboard goes to
  another agent's terminal), else a blocked one, else the focused agent, else the first. Rows are
  sorted blocked, working, done, idle. Clicking a row focuses that pane.
- **Blocked agent**: the alert (`vk-alert`) floats top centre of the work area, 640 px, red
  hairline frame, pulsing red eyepiece: "VOIGHT-KAMPFF · SUBJECT AWAITING RESPONSE", the agent's
  name in Josefin Sans 28 px, "Reaction time is a factor in this, so please pay attention.", a
  REACTION TIME clock counting up from when the agent was first seen blocked (`03:12`), and an
  ANSWER button that focuses its pane. With several blocked, it says "N subjects waiting · ANSWER
  goes to the first".
- **Wake-up test (`vk-boot`)**: the first time the layout shows in each app run, a full-window
  dialog runs 8 s. 0–1.6 s the dark room with the ceiling fan turning and a red eyepiece light
  warming; 1.6–5.6 s the eye fills the screen, the examiner's light snaps on at 3 s and the pupil
  tightens, and "It's a test, designed to provoke an emotional response." / "Shall we
  continue?" type out; 5.6–8 s VOIGHT-KAMPFF (Josefin Sans 92 px), "EMPATHY TEST · LOS ANGELES ·
  NOVEMBER 2019" and "N SUBJECTS UNDER TEST". A click or Esc skips it.
- **Deck**: the clock updates each minute. The frame switch maximizes the window or restores it.
  The power switch is guarded: one press throws it down (red lamp strobing); a second press within
  4 s closes the window, which quits Herdr (terminals keep running in the core; on macOS it runs
  `app.quit`); otherwise it springs back up. A click on the VOIGHT-KAMPFF wordmark (no hover
  cue) opens the command palette.
- **Spaces**: click to show; double-click to rename; right-click for the space menu; drag a row
  to reorder it (it lifts and follows the pointer, the others shift, an outlined slot marks the
  landing, the list scrolls near its edges; a space stays among its own machine's spaces).
- **Console**: click a channel key to show the tab, drag to reorder, double-click to rename,
  right-click for its menu, scroll over the console to switch tabs. + opens Herdr's new-tab menu.
  The dash counts tabs (CHAN), working agents (ACTV) and blocked agents (WAIT) as four-digit
  DSEG14 figures (labels `#5fd8ff`, figures `#ffd23a`), over twelve white LEDs with a light
  sweeping across and back every 20 s.
- **Panel keys**: FILES, DIFF, MD, SKILLS, TIME, VITALS, EYE and STACK. SPACES and EYE fold the left
  and right columns away. STACK docks the eye under the SUBJECTS monitor in the left column (the
  EYE key then moves next to SPACES); in that mode the eye screen itself is left out and the voice,
  readouts and rows remain. Each space remembers which side panel it had open and how wide you
  dragged it.
- **VITALS**: shows or hides the vital-sign traces: TRANSCRIPT and RESPIRATION on the left, the
  polygraph strip on the right. On by default; the choice survives a restart.
- **Keys** (`keys.json`, this layout only): Ctrl+Shift+M `vk-console.markdown` (Markdown panel,
  640 px), Ctrl+Shift+B `vk-console.index` (SUBJECTS column), Ctrl+Shift+A `vk-console.lapd`
  (eye column), Ctrl+Shift+D `vk-console.dock` (split or stacked), Ctrl+Shift+I
  `vk-console.vitals`. Global: F11 `fullscreen.toggle`, Ctrl+Shift+Y `mod.open:space-swap`
  (previous space), Alt+Shift+M `mod.open:timeline-toggle` (Timeline). The key style
  (`vk-console.keys` cycles white, backlit, toggle, legend, crt; default toggle) has no key bound.
- **Pane header keys**: split right (`pane.split`, right), split down, full (the fullscreen mod,
  lit amber while on), zoom (`pane.zoom`) and close (`pane.close`, edge turns red on hover). A
  narrow pane sheds the status phrase first (under 560 px), then the lamps (420), then the folder
  (340); keys go last, split right first; close never goes.
- **Notifications**: Herdr's toast, but with Claude Code printed as the Nexus name
  (`vk-toast`, the layout's root `toast`).
- **Unfocused window**: everything dims except the terminals and a shown Markdown panel
  (`focus-dim`).
- **Settings > Look** has this layout's options: which Markdown mod the panel shows (md-review, or
  markdown-panel if you have it), which palette the wordmark opens (Herdr's, or palette-nav if you
  have it), and switches for usage limits, the SKILLS key, the TIME key and the Claude restart pill.

## Built from

- Layout `layouts/VoightKampff.json` (preview `layouts/VoightKampff.svg`): root column (`toast`
  `vk-toast`) → `deck` block (72 px, `window_drag`, `vk-crown`), `middle` row (not resizable) and
  `bottom` row (76 px, not resizable).
  - `middle`: `sidebar` column (300 px, 240–460, resizable) holding `spaces` (weight 1.15,
    `vk-subjects`) and `agents-docked` (hidden, min 160, `vk-eye`); `work-body` row (weight 1,
    floating `alert` top centre with `vk-alert`) holding `main` (the active tab, pane header mod
    `vk-pane`, height 30), `panel` column (368 px, min 280, hidden, padding 6: `panel-head`
    block 30 px with `props.look: "vk"`, over the `panel-body` stack, active `files`: `files`,
    `changes`, `markdown` → md-review, `markdown-local` → markdown-panel, hidden) and
    `skillsgate-panel` column (400 px, 380–720, hidden) with the `skillsgate` block; `monitor`
    column (360 px, 280–560) with the `agents` block (`vk-eye`).
  - `bottom`: `tabs` block (weight 1, `window_drag`, padding 0/14, `vk-console`) and `usage-limits`
    (860 px, min 130, padding 0/16, hidden, props `look: "vk"`, `scale: 1.4`, `panelScale: 1.82`).
  - Root floats: `focus-dim`, `space-swap`, `fullscreen` (bottom start), `claude-restart` (top
    centre, `props.look: "vk"`). `link_handlers: ["link-router"]`. `theme: "VoightKampff"`.
- Options: `markdown` (choice; `set` shows one Markdown block and hides the other), `palette`
  (choice, read by the wordmark), `usage_limits` (switch; `set` shows or hides the block),
  `skillsgate`, `timeline` (switches read by the console), `claude_restart` (switch read by
  claude-restart).
- Own mods:
  - `vk-crown`: the deck. Holds the shared art and fonts: `art/` (`room.png`, `fan.svg`, `arm.svg`),
    `tex/` (vents, screws, toggles, lamps), `tunnel/` and `fonts/` (Josefin Sans, Michroma, IBM
    Plex Mono, DSEG14 Classic, all SIL OFL 1.1, licence files beside them).
  - `vk-console` (+ `tabdrag.js`): tabs, panel keys, dash, panel width memory, docking, VITALS,
    opens `vk-boot` once per run. Reads `shared("claude.models")` for Nexus numbers.
  - `vk-subjects`: SUBJECTS, TRANSCRIPT, RESPIRATION.
  - `vk-eye`: the eye and subject list. The iris is drawn from `mods/vk-eye/iris.svg` (320 x 320)
    and seven soft-edged disc PNGs cut from it (`iris/disc0.png` … `disc6.png`, radii 0.10 …
    0.39 of the screen's side) that scale with the pupil; plus `glint.svg`, `light.svg`,
    `fieldA/B.svg`, `fieldWA/WB.svg` (scan lines), `grat.svg`, `blush.svg`, `pulse.svg`.
  - `vk-pane` (icons in `icons/`), `vk-alert`, `vk-boot`, `vk-toast`, and `panel-head`
    (`props.look: "vk"`; it also supports `"prometheus"`).
  - Shared helpers: `focus-dim`, `fullscreen`, `space-swap`, `claude-restart`, `timeline-toggle`,
    `link-router`.
- Other people's mods, shipped unchanged except where the package NOTICE says: `md-review`
  (Apache-2.0), `over9k-prompts` (the Timeline; MIT; `mod.json` `place: "none"`), `usage-limits`
  (MIT), `skillsgate` (MIT).
- Herdr's own mods it uses: `files` and `changes` (side panel), `menu` (space and tab
  right-click), `new-menu` (the + key).
- `herdr` functions: `spaces`, `agents`, `panes`, `focused`, `layout`, `layoutOptions`, `run`,
  `openOverlay`, `closeOverlay`, `shared`/`setShared`, `window`, `settings`, `home`,
  `nextCommand`, `setAgentOrder`, `props`. Commands: `layout.select`, `layout.show`,
  `layout.hide`, `layout.resize`, `layout.toggle`, `mod.open`, `app.palette`, `overlay.close`,
  `window.maximize`, `window.close`, `app.quit`, `space.new`, `space.select`, `space.move`,
  `space.rename`, `tab.next`, `tab.prev`, `pane.focus`, `pane.split`, `pane.zoom`, `pane.close`,
  `fullscreen.toggle`.
- Programs: claude-restart runs `sh` and its `helper.sh`; link-router runs `sh` and the system
  opener; usage-limits, over9k-prompts and md-review run their own helper scripts.
- `tools/install.sh` installs the package into a Herdr home.

## Watch out

- Questions (the `questions` mod, its own project: herdr-questions): the QUERY key after the Timeline key
  toggles its window (`mod.open {name: "questions"}`, also Ctrl+Shift+Q), lights while shared
  `questions.shown` is true and shows the count from shared `questions.open`. A root float `questions`
  with `props.host` draws nothing and keeps that count current while the window is closed. The window
  takes this layout's look from the mod's own `LOOKS` table. The `questions` option (a switch) hides the
  key and stops the host; the float names the mod, so switch it off, never remove it. It runs `sh` and
  `python3`. Nothing is captured until the person presses Set up in the window, which adds a Stop hook
  to Claude Code's `settings.json`; its auto-answer switch, off at first, makes one Haiku call per turn.
- A floating block whose mod is missing shows an error box, so `claude-restart` is never removed;
  switch it off with the `claude_restart` option instead. A hidden block may name a missing mod:
  that is why the two Markdown blocks are swapped by an option's `set`, and why `usage-limits`
  starts hidden and its option shows it.
- The SKILLS and TIME keys can't tell that their mod is gone: if you delete skillsgate or the
  Timeline mods, switch their keys off in Settings > Look.
- `usage-limits` here is the upstream one, so it ignores `props.look` and draws its own look.
  `hiddenWindows` is read by upstream; `scale` and `panelScale` were not found in its code.
- VITALS (Ctrl+Shift+I) is an internal toggle of the vital-sign traces in `vk-eye` and
  `vk-subjects` (shared `vk.vitals`); it is not the separate `vitals` mod.
- The console, the eye's STACK mode and `vk-boot` all depend on `vk-console` finding the nodes
  `sidebar`, `spaces`, `agents-docked`, `monitor`, `panel`, `panel-body` and `skillsgate-panel`
  by id; keep those ids. Docking with no `agents-docked` block does nothing.
- Fonts must be loaded from `mods/vk-crown/fonts`; the other vk mods use the families by name.
- Install mod folders whole: a mod folder Herdr sees before its `mod.json` gets docked into the
  shown layout (`tools/install.sh` stages them beside the home and moves each in whole).
- The window decides `terminal_padding` and `terminal_opacity` for overlay layouts.
- The eye's numbers (PUPIL, BLUSH, RESP) are fixed per agent and state, not measurements; the year
  2019, MODEL 6 and the SUBJ numbers are decoration.
- On Windows with WSL, `appHome()` is a Windows path; the mods that run scripts convert it to
  `/mnt/c/...` (claude-restart, link-router).

## Done when

- `herdr-app check` passes for every folder in `mods/`.
- Switching to VoightKampff shows the deck with the clock, SUBJECTS, the terminals with housing
  headers, the eye column and the console; `herdr-app status` lists no errors.
- The first show in an app run plays the 8 s wake-up (room, eye, VOIGHT-KAMPFF); a click or Esc
  skips it; `herdr-app do mod.open --name vk-boot` replays it.
- A working agent shows amber and a moving pupil in the eye; a blocked one shows red, the strobing
  lamps, a dilated pupil and the alert at top centre, and ANSWER focuses its pane; with the agent
  done or idle, the pupil is small and still.
- MD (or Ctrl+Shift+M) opens the side panel at 640 px with md-review under a MARKDOWN header; the
  key again closes it. FILES and DIFF open it at 368 px.
- Ctrl+Shift+I hides TRANSCRIPT, RESPIRATION and the polygraph strip, and shows them again.
- STACK (Ctrl+Shift+D) moves the eye under SUBJECTS and the EYE key beside SPACES; again undoes it.
- The power switch throws down and strobes red on the first press and springs back after 4 s.
- A Claude Code terminal shows as "Nexus 6" (or 7, 5, 4 by model) in headers, tabs, the eye and
  toasts.
- With the usage-limits mod deleted the layout still loads with no errors and the bottom-right
  block stays hidden; with the `markdown` option on `markdown-panel` and md-review deleted, MD opens
  markdown-panel instead.
- With the window unfocused, the terminals and the open Markdown panel stay lit and the rest dims.
