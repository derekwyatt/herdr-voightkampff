// Voight-Kampff console for the `VoightKampff` layout: the front edge of the machine, where the
// examiner's hands rest. The tabs are channel keys; the panels and sides are plain white square
// pushbuttons (the film's three keys, multiplied), each with a pinpoint amber lamp that lights
// when it's on.
//   ▫SPACES  [▬ CH 01 CLAUDE CODE] [▬ CH 02 ZSH] [+]  ║║║║║║║║  ▫ ▫ ▫ ▫ ▫  ▫ ▫
//                                                               ■ ■ ■ ■ ■  ■ ■
//                                                            FILES DIFF MD … EYE STACK
// A channel key's lamp: bone for the shown tab, amber flickering while it works, a steady phos
// lamp when done, red strobing when blocked. Behaviour kept from the themed headers: drag to
// reorder, double-click to rename, right-click menu, scroll to switch, per-space side panel
// memory. SPACES and EYE fold away the subject monitors and the eye; STACK docks them split
// (spaces left, eye right) or stacked (both in the left column), and the EYE key moves left with
// it. Between the tabs and the keys sits a piece of the Spinner's dash, relabelled for this machine:
// CHAN / ACTV / WAIT and a sweeping white LED row. It also opens the test (vk-boot) the first time the layout shows.

import { View, div, image } from "gpui-kit";
import { h_flex, v_flex, ScrollHandle } from "gpui-base";
import { spaces, panes, agents, run, openOverlay, shared, setShared, layout, nextCommand, focused, settings, layoutOptions } from "herdr";
import { TabDrag } from "./tabdrag.js";

const C = { black: "#050505", housing: "#111315", face: "#181b1e", faceHi: "#24282c", edge: "#33383d", rib: "#0b0c0d",
  bone: "#e8e2d4", boneDim: "#a59f92", phos: "#cfe3ea", phosDim: "#5b7882", amber: "#ffa63d", amberDim: "#5c3a12", red: "#ff3b2f" };
const LABEL = "Michroma";
// In this layout Claude Code goes by the replicant model the machine was built to find.
// Claude Code is a Nexus, numbered by its model: Fable 7, Opus 6, Sonnet 5, Haiku 4 (6 until the
// model is known). claude-restart publishes each terminal's model as shared "claude.models".
const NEXUS = [[/fable/i, 7], [/opus/i, 6], [/sonnet/i, 5], [/haiku/i, 4]];
const nexus = (terminal) => `Nexus ${NEXUS.find(([re]) => re.test((shared("claude.models") ?? {})[terminal] ?? ""))?.[1] ?? 6}`;
const alias = (s, terminal) => String(s).replace(/claude code/gi, nexus(terminal));
const MONO = "IBM Plex Mono";
const LED = "DSEG14 Classic";
const NBSP = "\u00a0";
const rint = (a, b) => Math.round(a + Math.random() * (b - a));
const two = (n) => String(n).padStart(2, "0");
const spread = (s) => [...String(s)].map((ch) => (ch === " " ? NBSP + NBSP : ch)).join(NBSP);
const drawn = new Map();
const draw = (key, make) => {
  if (!drawn.has(key)) { if (drawn.size > 400) drawn.clear(); drawn.set(key, make()); }
  return drawn.get(key);
};

// Side panel widths: Markdown reads better wide.
const PANEL_PX = { files: 368, changes: 368, markdown: 640, "markdown-local": 640 };
// The side panel's Markdown block: the layout's "markdown" option picks md-review ("markdown", the
// standard one) or markdown-panel ("markdown-local"); the other one stays hidden, so its mod may be missing.
const mdChild = () => (layoutOptions().markdown === "markdown-panel" ? "markdown-local" : "markdown");
// Add-on keys (layout options, on unless switched off in Settings > Look).
const addOn = (key) => layoutOptions()[key] !== false;
// px: the width this space last had for this panel (local change), else the panel's default.
const showPanel = (id, px) => {
  run("layout.select", { stack: "panel-body", child: id });
  run("layout.resize", { id: "panel", px: px ?? PANEL_PX[id] ?? 368 });
  run("layout.show", { id: "panel" });
};
function find(node, id) {
  if (node?.id === id) return node;
  for (const child of node?.children ?? []) {
    const found = find(child, id);
    if (found) return found;
  }
  return null;
}
// Docking. Split: the "sidebar" column holds the subject monitors, the "monitor" column the eye. Stacked:
// "monitor" stays hidden and "sidebar" holds the subjects over "agents-docked", a second eye.
const DOCK = "vk.dock";
// VITALS: the respiration, transcript and pulse screens (vk-subjects, vk-eye) show while this is on.
// Kept in shared state for the other mods, and in localStorage so it survives a restart.
// The white LED row: the light steps from LED to LED, 10 s each way. P is the position on each
// step (0..11 then back 10..1). The new LED lights at once; the one it left decays like phosphor,
// dimming through GLOW over the step and going dark just before the next LED lights. Each step is
// split into SUB ticks of one shared .frames clock; every face (lit, or one glow level) is a holder
// that only has width on its own ticks (the flipbook trick: its text is a run of zeros then).
const LEDS = 12;
const SWEEP_MS = 20000;
const P = [...Array(LEDS).keys(), ...Array.from({ length: LEDS - 2 }, (_, k) => LEDS - 2 - k)];
const GLOW = [0.8, 0.6, 0.45, 0.33, 0.23, 0.15, 0.08, 0];
const SUB = GLOW.length;
const TICK_MS = Math.round(SWEEP_MS / P.length / SUB);
const ticks = (on) => P.flatMap((_, s) => Array.from({ length: SUB }, (_, k) => (on(s, k) ? "00" : "")));
const prev = (s) => P[(s + P.length - 1) % P.length];
const LIT = Array.from({ length: LEDS }, (_, j) => ticks((s) => P[s] === j));
const FADE = Array.from({ length: LEDS }, (_, j) => GLOW.map((_, g) => ticks((s, k) => k === g && P[s] !== j && prev(s) === j)));
// Console key styles (see key()); the choice is shared and kept in localStorage.
const KEYS = "vk.keys";
const KEY_STYLES = ["white", "backlit", "toggle", "legend", "crt"];
const keyStyle = () => (KEY_STYLES.includes(shared(KEYS)) ? shared(KEYS) : "toggle");
const cycleKeys = () => {
  const next = KEY_STYLES[(KEY_STYLES.indexOf(keyStyle()) + 1) % KEY_STYLES.length];
  setShared(KEYS, next);
  try { localStorage.setItem(KEYS, next); } catch {}
};
const VITALS = "vk.vitals";
const vitalsOn = () => shared(VITALS) !== false;
const toggleVitals = () => {
  const next = !vitalsOn();
  setShared(VITALS, next);
  try { localStorage.setItem(VITALS, next ? "on" : "off"); } catch {}
};
const dockMode = () => (shared(DOCK) === "stacked" ? "stacked" : "split");
const isShown = (id, root = layout()) => { const n = find(root, id); return Boolean(n && !n.hidden); };
const shownNow = (root, mode) => (mode === "stacked"
  ? { index: isShown("sidebar", root) && isShown("spaces", root), lapd: isShown("sidebar", root) && isShown("agents-docked", root) }
  : { index: isShown("sidebar", root), lapd: isShown("monitor", root) });
const set = (id, on) => run(on ? "layout.show" : "layout.hide", { id });
const place = (mode, { index, lapd }) => {
  if (mode === "stacked") {
    set("monitor", false); set("spaces", index); set("agents-docked", lapd); set("sidebar", index || lapd);
  } else {
    set("agents-docked", false); set("spaces", true); set("sidebar", index); set("monitor", lapd);
  }
};
const toggleSide = (which) => {
  const mode = dockMode(), s = shownNow(layout(), mode);
  place(mode, { ...s, [which]: !s[which] });
};
const switchDock = () => {
  if (!find(layout(), "agents-docked")) return;
  const mode = dockMode(), next = mode === "split" ? "stacked" : "split";
  const s = shownNow(layout(), mode);
  setShared(DOCK, next);
  place(next, { index: s.index, lapd: true });
};
const toggleMarkdown = () => {
  const root = layout(), panel = find(root, "panel"), body = find(root, "panel-body");
  if (panel && !panel.hidden && body?.active === mdChild()) run("layout.hide", { id: "panel" });
  else showPanel(mdChild());
};
const timelineOn = () => {
  const f = focused();
  return Boolean(f?.tab && panes().some((p) => p.tab === f.tab && p.mod === "over9k-prompts"));
};

// The Questions window (the questions mod: what Claude asked in passing). Its key lights while the
// window is up and counts the open questions; the mod keeps both in shared state.
const questionsOn = () => shared("questions.shown") === true;
const questionsLabel = () => {
  const n = Number(shared("questions.open")) || 0;
  return n ? `QUERY ${n}` : "QUERY";
};
const toggleQuestions = () => run("mod.open", { name: "questions" });

export default class VkConsole extends View {
  init(_props, cx) {
    this.tabdrag = new TabDrag(8); // dragging tabs to reorder them (tabdrag.js)
    this.scroll = ScrollHandle.new(); // keeps the shown tab in view as you cycle (as the shipped `tabs` does)
    this.panels = JSON.parse(localStorage.getItem("panels") ?? "{}");
    // Local change: each space remembers how wide you dragged each panel ({ space: { panel: px } }).
    try { this.sizes = JSON.parse(localStorage.getItem("panel-sizes") ?? "{}"); } catch { this.sizes = {}; }
    // Keys (keys.json, layout:VoightKampff): ctrl-shift-m the Markdown panel, ctrl-shift-b the
    // subject monitors, ctrl-shift-a the eye, ctrl-shift-d split/stacked docking.
    try { if (shared(VITALS) === undefined || shared(VITALS) === null) setShared(VITALS, localStorage.getItem(VITALS) !== "off"); } catch {}
    try { if (!shared(KEYS)) setShared(KEYS, localStorage.getItem(KEYS) ?? "toggle"); } catch {}
    const COMMANDS = { markdown: toggleMarkdown, index: () => toggleSide("index"), lapd: () => toggleSide("lapd"), dock: switchDock, vitals: toggleVitals, keys: cycleKeys };
    cx.spawn(async (cx) => { for (;;) { COMMANDS[await nextCommand()]?.(); cx.notify(); } });
    if (!globalThis.vkBooted) {
      globalThis.vkBooted = true;
      cx.timer.after(60, () => openOverlay({ mod: "vk-boot", kind: "dialog", modal: true, frame: "none", width: 1, height: 1 }));
    }
  }

  syncPanel(space, panel, body, enabled) {
    if (!space || !panel) return;
    // panel-head's zoom hides the terminal area; if the panel is gone or back to a plain width, bring it back.
    if (find(layout(), "main")?.hidden && (panel.hidden || panel.size?.px)) run("layout.show", { id: "main" });
    const now = panel.hidden ? null : body?.active ?? null;
    if (space.id !== this.space) {
      const first = this.space === undefined;
      this.space = space.id; this.pending = null;
      if (!(first && !(space.id in this.panels))) {
        const stored = this.panels[space.id] ?? null, want = enabled.includes(stored) ? stored : null;
        this.shownNow = want;
        if (want !== now) {
          this.pending = { want, until: Date.now() + 1000, px: want ? this.sizes[space.id]?.[want] ?? PANEL_PX[want] ?? 368 : null };
          if (want) showPanel(want, this.sizes[space.id]?.[want]);
          else run("layout.hide", { id: "panel" });
          return;
        }
        // The same panel is open in both spaces: give it this space's width.
        const mine = want ? this.sizes[space.id]?.[want] : null;
        if (mine && mine !== panel.size?.px) {
          this.pending = { want, until: Date.now() + 1000, px: mine };
          run("layout.resize", { id: "panel", px: mine });
          return;
        }
      }
    }
    if (this.pending) {
      const settling = this.pending.want !== now || (this.pending.px && this.pending.px !== panel.size?.px);
      if (settling && Date.now() < this.pending.until) return;
      this.pending = null;
    }
    // A panel just opened here by something that doesn't know this space's width for it (a rail
    // key, a link, a panel key of another mod): give it that width.
    const opened = now && now !== this.shownNow;
    this.shownNow = now;
    const kept = opened ? this.sizes[space.id]?.[now] : null;
    if (kept && panel.size?.px && Math.round(panel.size.px) !== kept) {
      this.pending = { want: now, until: Date.now() + 1000, px: kept };
      run("layout.resize", { id: "panel", px: kept });
      return;
    }
    // Settled in this space: note the open panel's width whenever it changes (a drag of its edge).
    const px = now ? Math.round(panel.size?.px ?? 0) : 0;
    if (px > 0 && this.sizes[space.id]?.[now] !== px) {
      this.sizes[space.id] = { ...this.sizes[space.id], [now]: px };
      localStorage.setItem("panel-sizes", JSON.stringify(this.sizes));
    }
    if (this.panels[space.id] === now) return;
    this.panels[space.id] = now;
    localStorage.setItem("panels", JSON.stringify(this.panels));
  }

  // From the Spinner's dash, which read ALT / VEL / PTCH: cyan labels over yellow figures. Here the
  // labels say what is counted: CHAN, the tabs (channels) in this space; ACTV, the agents working;
  // WAIT, the agents waiting on you (red above zero). Under them a row of white LEDs with a light
  // sweeping back and forth across it.
  spinnerDash(tabs) {
    const list = agents();
    const fig = (k, v, hot = false) => v_flex().items_center().gap(2)
      .child(div().font_family(LABEL).text_size(9).text_color("#5fd8ff").child(k))
      .child(div().font_family(LED).text_size(12).text_color(hot ? C.red : "#ffd23a").child(String(v).padStart(4, "0")));
    const blocked = list.filter((a) => a.status === "blocked").length;
    // One LED's lit (or afterglow) face, shown only on its steps.
    const state = (slots, color, level = 1) => h_flex().absolute().top(0).left(0).h(4).overflow_hidden()
      .child(div().h(4).whitespace_nowrap().text_size(8).text_color("#00000000").frames(slots, TICK_MS))
      .child(div().absolute().top(0).left(0).w(5).h(4).rounded(1).bg(color).opacity(level));
    return v_flex().flex_none().gap(5).px(10).py(5).rounded(4).bg("#02070d").border(1).border_color(C.edge)
      .child(h_flex().gap(14)
        .child(fig("CHAN", tabs)).child(fig("ACTV", list.filter((a) => a.status === "working").length)).child(fig("WAIT", blocked, blocked > 0)))
      .child(h_flex().h(4).gap(3).children(Array.from({ length: LEDS }, (_, j) => div().relative().w(5).h(4).rounded(1).bg("#e8eef033")
        .children(GLOW.map((level, g) => state(FADE[j][g], "#f4fbff", level))).child(state(LIT[j], "#f4fbff")))));
  }

  // A plain white square pushbutton, its amber pinpoint lamp lit when on, its name engraved below.
  // A console key in the chosen KEY_STYLE (shared "vk.keys", cycled by vk-console.keys; toggle is the
  // chosen default, the others are kept to try):
  //   white    plain white square pushbutton, amber pinpoint lamp above, name engraved below
  //   backlit  dark keycap with its name on the face, lit amber from behind when on
  //   toggle   aircraft toggle switch: a lever up (on) or down (off) in a round collar
  //   legend   the Spinner's dash: a flat legend strip, glowing cyan when on
  //   crt      a tiny phosphor screen with the name, inverted when on (as the spaces list)
  key(id, label, action, on = false) {
    const style = keyStyle();
    const base = (el) => el.id(id).flex_none().cursor_pointer()
      .on_mouse_down("left", (_e, cx) => cx.stop_propagation()).on_click(action);
    const engraved = () => div().font_family(LABEL).text_size(8.5).text_color(on ? C.bone : C.boneDim).child(label);
    if (style === "backlit") {
      return base(div()).h(34).px(9).flex().items_center().justify_center().rounded(3)
        .bg(on ? "#2b1b08" : "#1c1f22").border_1().border_color(on ? "#8a5a1e" : "#2c3136").border_b(3).border_color(on ? "#5c3a12" : "#0b0c0d")
        .font_family(LABEL).text_size(9).text_color(on ? C.amber : C.boneDim)
        .hover((s) => s.bg(on ? "#352210" : "#24282c"))
        .child(label);
    }
    if (style === "toggle") {
      return base(v_flex()).items_center().gap(2)
        .child(div().w(5).h(5).rounded(3).bg(on ? C.amber : C.amberDim))
        .child(image(`mods/vk-crown/tex/toggle-${on ? "up" : "down"}.svg`).w(21).h(28))
        .child(engraved());
    }
    if (style === "legend") {
      return base(v_flex()).items_center().gap(4)
        .child(div().h(20).px(7).flex().items_center().rounded(2)
          .bg(on ? "#5fd8ff" : "#061826").border_1().border_color(on ? "#9be8ff" : "#163848")
          .font_family(MONO).font_weight(500).text_size(10.5).text_color(on ? "#04121c" : "#3f8fae")
          .hover((s) => s.border_color("#5fd8ff")).child(label))
        .child(div().w(18).h(2).rounded(1).bg(on ? "#5fd8ff" : "#163848"));
    }
    if (style === "crt") {
      return base(div()).h(26).px(7).flex().items_center().rounded(4).bg(on ? C.phos : "#0a1418")
        .border_1().border_color(on ? C.phos : C.edge)
        .font_family(MONO).text_size(11).text_color(on ? "#0a1418" : C.phosDim)
        .hover((s) => s.text_color(on ? "#0a1418" : C.phos)).child(label);
    }
    return base(v_flex()).items_center().gap(3)
      .child(div().w(5).h(5).rounded(3).bg(on ? C.amber : C.amberDim))
      .child(div().w(24).h(22).rounded(2).bg(on ? "#ffffff" : C.bone).border_b(3).border_color("#8d887c")
        .hover((s) => s.bg("#ffffff")))
      .child(engraved());
  }

  render() {
    const space = spaces().find((p) => p.active);
    const shown = this.tabdrag.arrange(space?.tabs ?? []);
    // Scroll the row so the shown tab stays in view when it changes (tab.next/prev, a click, a move).
    const active = shown.findIndex((c) => c.active);
    if (shown[active]?.id !== this.selected || active !== this.selectedIndex) {
      this.selected = shown[active]?.id; this.selectedIndex = active;
      if (active >= 0) this.scroll.scroll_to_item(active);
    }
    const reveal = (_size, cx) => { if (active >= 0) { this.scroll.scroll_to_item(active); cx.notify(); } };
    const ps = panes();

    // A channel key: a long dark key with its lamp strip along the top.
    const pad = (c, i) => {
      const program = ps.find((p) => p.tab === c.id && p.program?.agent)?.program ?? ps.find((p) => p.tab === c.id)?.program;
      const name = alias(/^(tb)?\d+$/.test(c.name) ? program?.name ?? "Terminal" : c.name, ps.find((p) => p.tab === c.id && p.program?.agent)?.terminal);
      const st = c.status, lit = c.active, blocked = st === "blocked";
      const lamp = blocked ? C.red : st === "working" ? C.amber : st === "done" ? C.phos : lit ? C.bone : C.faceHi;
      return v_flex().id(`tab-${c.id}`).relative().h(44).w(168).flex_none().rounded(3).overflow_hidden()
        // A rename or status mark on this or an earlier tab can push the shown one out.
        .when(i <= active, (el) => el.on_size_change(reveal))
        .bg(lit ? C.faceHi : C.face).border(1).border_color(lit ? C.boneDim : C.edge).border_b(3).border_color(lit ? C.boneDim : C.rib)
        .cursor_pointer().hover((s) => s.bg(C.faceHi))
        .on_mouse_down("left", (e, cx) => this.tabdrag.press(c, shown, e, cx))
        .on_window_mouse_move((e) => this.tabdrag.see(c.id, e))
        .on_mouse_down("right", (_e, cx) => { cx.stop_propagation(); openOverlay({ mod: "menu", kind: "popup", width: 200, props: { tab: "tab", target: { id: c.id, space: space.id } } }); })
        .child(div().w_full().h(4).flex_none().bg(lamp)
          .when(blocked, (el) => el.loop("opacity", draw(`strobe:${c.id}`, () => ({ from: 0.15, to: 1, period: rint(450, 600) }))))
          .when(st === "working", (el) => el.loop("opacity", draw(`flicker:${c.id}`, () => ({ from: 0.3, to: 1, period: rint(260, 700), easing: "linear" })))))
        .child(v_flex().px(10).pt(4).gap(1)
          .child(div().font_family(LABEL).text_size(8.5).text_color(lit ? C.boneDim : C.phosDim).child(`CH ${two(i + 1)}`))
          .child(div().truncate().font_family(MONO).text_size(13).line_height(1).text_color(blocked ? C.red : lit ? C.bone : C.boneDim)
            .child((c.zoomed ? `${name} (zoom)` : name).toUpperCase())));
    };

    const root = layout();
    const panel = find(root, "panel"), body = find(root, "panel-body");
    const skillsgate = find(root, "skillsgate-panel");
    const enabled = [...(shared("workspace.panels") ?? ["files", "changes"]), mdChild()];
    this.syncPanel(space, panel, body, enabled);
    const mode = dockMode(), sides = shownNow(root, mode);
    const lapdKey = () => this.key("side-lapd", "EYE", () => toggleSide("lapd"), sides.lapd);
    const panelKey = (id, label) => {
      const on = panel && !panel.hidden && body?.active === id;
      return this.key(`panel-${id}`, label, () => (on ? run("layout.hide", { id: "panel" }) : showPanel(id, this.sizes[space?.id]?.[id])), on);
    };

    // A gap in the keys: a short run of machined ribs.
    const ribs = (n) => h_flex().flex_none().h(30).gap(2).children(Array.from({ length: n }, () => div().w(1).h_full().bg(C.faceHi)));
    return h_flex().size_full().min_w(0).gap(14).items_center()
      .on_scroll_wheel((e) => { if (Math.abs(e.delta.y) >= 1) run(e.delta.y > 0 ? "tab.prev" : "tab.next"); })
      .child(this.key("side-index", "SPACES", () => toggleSide("index"), sides.index))
      // Stacked, the eye lives in the left column, so its key moves left beside SPACES.
      .when(mode === "stacked", (el) => el.child(lapdKey()))
      .child(ribs(4))
      .child(h_flex().id("tab-scroll").flex_1().min_w(0).items_center().gap(8).overflow_x_scrollbar().track_scroll(this.scroll)
          .on_size_change(reveal)
          // A press on a tab starts a drag; moves and the release are followed window-wide (tabdrag.js).
          .on_window_mouse_move((e, cx) => this.tabdrag.move(e, cx))
          .on_window_mouse_up("left", (_e, cx) => this.tabdrag.release(cx))
        .children(shown.map((c, i) => this.tabdrag.place(pad(c, i), c.id)))
        .child(div().id("tab-new").w(44).h(44).flex_none().flex().items_center().justify_center().rounded(3)
          .bg(C.face).border(1).border_color(C.edge).border_b(3).border_color(C.rib)
          .font_family(MONO).font_weight(300).text_size(22).text_color(C.boneDim)
          .cursor_pointer().hover((s) => s.bg(C.faceHi).text_color(C.bone))
          .on_mouse_down("left", (_e, cx) => cx.stop_propagation())
          .on_click(() => openOverlay({ mod: "new-menu", kind: "popup", width: 250, height: 512 })).child("+"))
        // The rest of the strip is bare machine: vent slots, screws, the maker's plate is on the crown now.
        .child(div().relative().flex_1().min_w(60).h(44).overflow_hidden().rounded(4).border(1).border_color(C.rib)
          .child(image("mods/vk-crown/tex/vents.svg").absolute().top(0).left(0).w(1600).h(700))
          .child(div().absolute().top(4).left(4).child(image("mods/vk-crown/tex/screw.svg").w(8).h(8)))
          .child(div().absolute().bottom(4).right(4).child(image("mods/vk-crown/tex/screw.svg").w(8).h(8)))))
      .child(ribs(4))
      .child(this.spinnerDash(shown.length))
      .child(ribs(4))
      .when(enabled.includes("files"), (el) => el.child(panelKey("files", "FILES")))
      .when(enabled.includes("changes"), (el) => el.child(panelKey("changes", "DIFF")))
      .child(panelKey(mdChild(), "MD"))
      .when(Boolean(skillsgate) && addOn("skillsgate"), (el) => el.child(this.key("panel-skillsgate", "SKILLS",
        () => run("layout.toggle", { id: "skillsgate-panel" }), !skillsgate.hidden)))
      .when(addOn("timeline"), (el) => el.child(this.key("panel-timeline", "TIME", () => run("mod.open", { name: "timeline-toggle" }), timelineOn())))
      .when(addOn("questions"), (el) => el.child(this.key("questions", questionsLabel(), toggleQuestions, questionsOn())))
      .child(this.key("vitals", "VITALS", toggleVitals, vitalsOn()))
      .child(ribs(4))
      .when(mode !== "stacked", (el) => el.child(lapdKey()))
      .when(Boolean(find(root, "agents-docked")), (el) => el.child(this.key("dock", "STACK", switchDock, mode === "stacked")));
  }
}
