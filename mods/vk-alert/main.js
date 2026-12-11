// Voight-Kampff alert: the machine's panel, floating over the work area (top centre)
// only while an agent is blocked.
//   (( ◉ ))  VOIGHT-KAMPFF · SUBJECT AWAITING RESPONSE                REACTION TIME
//            HERDR / CLAUDE CODE                                           03:12
//            Reaction time is a factor in this, so please pay attention.  [ ANSWER ]
// Hardware panel with a red hairline frame, a big pulsing red eyepiece and a strobing label.
// The clock counts UP from when each agent was first seen blocked (1 s data timer, only while
// something is blocked and the window is visible). ANSWER focuses that agent's pane.

import { View, div } from "gpui-kit";
import { h_flex, v_flex } from "gpui-base";
import { agents, run, shared, window } from "herdr";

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
const HALO = { from: 0.05, to: 0.25, period: 1400, easing: "ease-in-out" };
const PUPIL = { from: 0.35, to: 1, period: 700, easing: "ease-in-out" };
const STROBE = { from: 0.3, to: 1, period: 500, easing: "ease-in-out" };
const two = (n) => String(n).padStart(2, "0");
const waited = (since) => {
  const s = Math.max(0, Math.floor((Date.now() - since) / 1000));
  return `${two(Math.floor(s / 60))}:${two(s % 60)}`;
};

export default class VkAlert extends View {
  init(_props, cx) {
    this.since = new Map();
    cx.timer.every(1000, (cx) => { if (this.since.size && window()?.visible !== false) cx.notify(); });
  }

  render() {
    const blocked = agents().filter((a) => a.status === "blocked");
    const now = Date.now();
    for (const a of blocked) if (!this.since.has(a.address)) this.since.set(a.address, now);
    for (const k of [...this.since.keys()]) if (!blocked.some((a) => a.address === k)) this.since.delete(k);
    if (!blocked.length) return div();
    const a = blocked[0];
    const n = blocked.length;
    const who = alias([a.space_name, a.pane_name ?? a.program?.name].filter(Boolean).join(" / "), a.address).toUpperCase();
    return div().w(640).rounded(6).bg("#0b0c0ef2").border(1).border_color(C.red)
      .child(h_flex().px(20).py(16).gap(18).items_center()
        .child(div().relative().w(70).h(70).flex_none().flex().items_center().justify_center()
          .child(div().absolute().left(0).top(0).w(70).h(70).rounded_full().bg("#ff3b2f26").loop("opacity", HALO))
          .child(div().relative().w(46).h(46).rounded_full().bg(C.redDim).flex().items_center().justify_center()
            .child(div().w(26).h(26).rounded_full().bg(C.red).loop("opacity", PUPIL))))
        .child(v_flex().flex_1().min_w(0).gap(6)
          .child(div().font_family(LABEL).text_size(9.5).text_color(C.red).loop("opacity", STROBE)
            .child("VOIGHT-KAMPFF · SUBJECT AWAITING RESPONSE"))
          .child(div().truncate().font_family(MARK).font_weight(200).text_size(28).text_color(C.bone).child(who))
          .child(div().font_family(MONO).text_size(12).text_color(C.boneDim)
            .child(n > 1 ? `${n} subjects waiting · ANSWER goes to the first` : "Reaction time is a factor in this, so please pay attention.")))
        .child(v_flex().flex_none().items_end().gap(8)
          .child(div().font_family(LABEL).text_size(9).text_color(C.boneDim).child("REACTION TIME"))
          .child(div().font_family(MONO).font_weight(300).text_size(26).text_color(C.amber).child(waited(this.since.get(a.address) ?? now)))
          .child(div().id("alert-answer").h(28).px(16).flex().items_center().rounded(2).bg(C.bone)
            .font_family(LABEL).text_size(9.5).text_color(C.black).cursor_pointer()
            .hover((s) => s.bg("#ffffff"))
            .on_mouse_down("left", (_e, cx) => cx.stop_propagation())
            .on_click(() => run("pane.focus", { pane: a.pane }))
            .child("ANSWER"))));
  }
}
