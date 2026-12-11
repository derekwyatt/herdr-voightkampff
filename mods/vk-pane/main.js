// Voight-Kampff pane header: a strip of the instrument's housing above each terminal.
//   (o) CLAUDE CODE  ~/dev/herdr  ||||||||||||||||  ▮▮▮▮▮▮▮▮▮▮  PUPIL FLUCTUATION  [▯][▯][▯][▯][▯]
//   ------------------------------------------------------------------------------ (lit top edge, rib bottom)
// Eyepiece lens (red + halo when focused), name + folder, machined ribs, amber voice-level lamps
// that dance while the agent works, the status phrase in engraved caps, five dark keycaps with
// engraved glyphs (split right, split down, full, zoom, close). Blocked: red, strobing.
// A narrow pane sheds the status phrase, then the lamps, then the folder; the keys go last, one at
// a time from the left (split right first), and the close key never goes.
// Click: focus the pane. Props from the app: { pane, terminal }.

import { View, div, svg } from "gpui-kit";
import { h_flex } from "gpui-base";
import { panes, props, run, home, shared } from "herdr";

const C = { black: "#050505", housing: "#111315", face: "#181b1e", faceHi: "#24282c", edge: "#33383d", rib: "#0b0c0d",
  bone: "#e8e2d4", boneDim: "#a59f92", smoke: "#7d8f99",
  screen: "#0a1418", phos: "#cfe3ea", phosDim: "#5b7882", phosFaint: "#22363d",
  amber: "#ffa63d", amberDim: "#5c3a12", red: "#ff3b2f", redDim: "#4a0f0b" };
const MARK = "Josefin Sans";
const LABEL = "Michroma";
// In this layout Claude Code goes by the replicant model the machine was built to find.
// Claude Code is a Nexus, numbered by its model: Fable 7, Opus 6, Sonnet 5, Haiku 4 (6 until the
// model is known). claude-restart publishes each terminal's model as shared "claude.models".
const NEXUS = [[/fable/i, 7], [/opus/i, 6], [/sonnet/i, 5], [/haiku/i, 4]];
const nexus = (terminal) => `Nexus ${NEXUS.find(([re]) => re.test((shared("claude.models") ?? {})[terminal] ?? ""))?.[1] ?? 6}`;
const alias = (s, terminal) => String(s).replace(/claude code/gi, nexus(terminal));
const MONO = "IBM Plex Mono";
const WORD = { working: "PUPIL FLUCTUATION", blocked: "INVOLUNTARY DILATION", done: "BLUSH RESPONSE", idle: "AT REST" };
const HALO = { from: 0.3, to: 1, period: 1800, easing: "ease-in-out" };
const STROBE = { from: 0.2, to: 1, period: 500, easing: "ease-in-out" };
const ICON = (n) => `mods/vk-pane/icons/${n}.svg`;
const LAMPS = 10;
const RIBS = 140;
// Cached per-lamp loop (random periods picked once, identical across renders).
const LAMP_LOOPS = Array.from({ length: LAMPS }, () => ({ from: 0.15, to: 1, period: 180 + Math.floor(Math.random() * 341), easing: "ease-in-out" }));

function folder(cwd) {
  if (!cwd) return "";
  const h = home();
  return cwd === h ? "~" : cwd.startsWith(h + "/") ? "~" + cwd.slice(h.length) : cwd;
}
// Machined grooves: thin vertical lines, rib / faceHi alternating every 3px, clipped.
const ribs = () => h_flex().flex_1().min_w(0).h(10).overflow_hidden().items_center()
  .children(Array.from({ length: RIBS }, (_, i) => div().w(1).h(10).flex_none().mr(2).bg(i % 2 ? C.faceHi : C.rib)));
const lamps = (on) => h_flex().flex_none().gap(2).items_center()
  .children(LAMP_LOOPS.map((lp) => on
    ? div().w(4).h(10).flex_none().bg(C.amber).loop("opacity", lp)
    : div().w(4).h(10).flex_none().bg(C.amberDim)));

export default class VkPane extends View {
  init() { this.width = 0; }

  render() {
    const p = panes().find((x) => x.pane === props()?.pane);
    if (!p) return div();
    const name = alias(p.name || ((p.program?.agent || p.program?.shell) && p.program.name) || p.title || p.program?.name || "shell", p.terminal);
    const st = p.status;
    const pane = p.pane;
    const lit = p.focused;
    const blocked = st === "blocked";
    // What fits (see the header comment). A key is 22 wide plus a 10 gap; 115 keeps the lens and some name.
    const w = this.width === 0 ? 9999 : this.width;
    const roomy = w > 560, showLamps = w > 420, showFolder = w > 340;
    const keys = Math.max(1, Math.min(5, Math.floor((w - 115) / 32)));
    const full = Boolean((shared("fullscreen.state") ?? {})[shared("layout")]);
    const toggleFull = () => { run("pane.focus", { pane }); run("fullscreen.toggle"); };
    const tone = blocked ? C.red : st === "working" ? C.amber : st === "done" ? C.phos : C.phosDim;
    // A dark keycap cut from the housing, like the console's channel keys: an engraved bone glyph,
    // amber and backlit while its mode is on (full, zoom); the close key's edge turns red under the hand.
    const key = (id, icon, command, args, on = false, danger = false) => div().id(id).w(22).h(20).flex_none().flex().items_center().justify_center()
      .rounded(2).bg(on ? "#2b1b08" : C.face).border(1).border_b(2).border_color(on ? "#8a5a1e" : C.edge).cursor_pointer()
      .hover((s) => s.bg(on ? "#352210" : C.faceHi).border_color(danger ? C.red : on ? C.amber : C.boneDim))
      .on_click((_e, cx) => { cx.stop_propagation(); if (typeof command === "function") command(); else run(command, args); })
      .child(svg(ICON(icon)).w(11).h(11).text_color(on ? C.amber : lit ? C.bone : C.boneDim));
    return h_flex().id(`pane-head-${pane}`).size_full().px(10).gap(10).items_center()
      .bg(C.housing).border_t(1).border_color(C.edge).border_b(1).border_color(blocked ? C.red : C.rib)
      .on_size_change((size, cx) => { if (Math.abs(size.width - this.width) > 1) { this.width = size.width; cx.notify(); } })
      .on_click(() => run("pane.focus", { pane }))
      .child(div().relative().w(18).h(18).flex_none().flex().items_center().justify_center()
        .when(lit, (e) => e.child(div().absolute().left(0).top(0).w(18).h(18).rounded_full().bg(C.redDim).loop("opacity", HALO)))
        .child(div().relative().w(8).h(8).rounded_full().bg(lit ? C.red : C.faceHi)))
      .child(div().flex_shrink(1).min_w(0).max_w(240).truncate().font_family(MONO).text_size(13)
        .text_color(blocked ? C.red : lit ? C.bone : C.boneDim).child(name))
      .when(showFolder, (el) => el.child(div().flex_shrink(1).min_w(0).max_w(320).truncate().font_family(MONO).text_size(11)
        .text_color(C.phosDim).child(folder(p.cwd))))
      .child(ribs())
      .when(showLamps, (el) => el.child(lamps(st === "working")))
      .when(roomy && Boolean(WORD[st]), (el) => el.child(div().flex_none().font_family(LABEL).text_size(9).text_color(tone)
        .when(blocked, (e) => e.loop("opacity", STROBE)).child(WORD[st])))
      .when(keys >= 5, (el) => el.child(key(`vk-s-${pane}`, "split-r", "pane.split", { pane, direction: "right" })))
      .when(keys >= 4, (el) => el.child(key(`vk-d-${pane}`, "split-d", "pane.split", { pane, direction: "down" })))
      .when(keys >= 3, (el) => el.child(key(`vk-f-${pane}`, "full", toggleFull, undefined, full)))
      .when(keys >= 2, (el) => el.child(key(`vk-z-${pane}`, p.zoomed ? "zoom-out" : "zoom", "pane.zoom", { pane }, Boolean(p.zoomed))))
      .child(key(`vk-x-${pane}`, "close", "pane.close", { pane }, false, true));
  }
}
