// Voight-Kampff wake-up: a full-window dialog the console opens once per app run. Three stages, 8 s:
//   1 ROOM   0.0–1.6 s  a dark interview room, blind-light through smoke, the ceiling fan turning;
//                       the eyepiece warms up, red
//   2 EYE    1.6–5.6 s  the eye fills the screen, the pupil fluctuating; the examiner's light
//                       snaps on and the pupil tightens; the test's opening line types out
//   3 MARK   5.6–8.0 s  VOIGHT-KAMPFF, hairline, over the room; how many subjects are under test
// Then it closes itself. A click or Esc skips it. Replay: `herdr-app do mod.open --name vk-boot`.
// Stage changes and typing are timers (the app's .frames run on a shared clock and can't sequence
// a one-off); the pupil, fan and glows are native animations.

import { View, div, svg, image } from "gpui-kit";
import { h_flex, v_flex } from "gpui-base";
import { props, closeOverlay, agents, settings } from "herdr";

const C = { black: "#050505", bone: "#e8e2d4", boneDim: "#a59f92", amber: "#ffa63d", red: "#ff3b2f" };
const MARK = "Josefin Sans";
const LABEL = "Michroma";
const MONO = "IBM Plex Mono";
const NBSP = " ";
const spread = (s) => [...String(s)].map((ch) => (ch === " " ? NBSP + NBSP : ch)).join(NBSP);
const STAGES = [1600, 5600, 8000];
const LIGHT_AT = 3000;
const LINES = ["It's a test, designed to provoke an emotional response.", "Shall we continue?"];
const TYPE_MS = 38;

export default class VkBoot extends View {
  init(_props, cx) {
    this.stage = 0; this.light = false; this.typed = 0;
    STAGES.forEach((ms, i) => cx.timer.after(ms, (cx) => {
      if (i === STAGES.length - 1) return this.close();
      this.stage = i + 1; cx.notify();
    }));
    cx.timer.after(LIGHT_AT, (cx) => { this.light = true; cx.notify(); });
    const total = LINES.join("\n").length;
    cx.timer.every(TYPE_MS, (cx) => {
      if (this.stage !== 1 || this.typed >= total) return;
      this.typed += 1; cx.notify();
    });
    this.handle = cx.focus_handle();
    cx.timer.after(30, () => this.handle.focus());
  }

  close() {
    if (this.closed) return;
    this.closed = true;
    closeOverlay(props().overlay);
  }

  room() {
    return div().absolute().top(0).left(0).size_full()
      // The room, oversized in a centred clipped box so it covers any window (image() keeps aspect).
      .child(h_flex().absolute().top(0).left(0).size_full().items_center().justify_center().overflow_hidden()
        .child(image("mods/vk-crown/art/room.png").flex_none().w(2880).h(1800)))
      // The ceiling fan turns over the room, except while the eye is up: a spinning svg paints above
      // later siblings, so it would cut across the eye.
      .when(this.stage !== 1, (el) => el.child(h_flex().absolute().top(0).left(0).size_full().items_center().justify_center()
        .child(svg("mods/vk-crown/art/fan.svg").w(1100).h(1100).text_color("#7d8f9914").spin(6000))));
  }

  eye() {
    const D = 600, zoom = settings().zoom ?? 1;
    const k = this.light ? 0.7 : 1;
    const loop = { from: D * 0.11 * k * zoom, to: D * 0.2 * k * zoom, period: this.light ? 1700 : 1100, easing: "ease-in-out" };
    const layer = (p) => image(p).absolute().top(0).left(0).w(D).h(D);
    const text = LINES.join("\n").slice(0, this.typed).split("\n");
    return v_flex().size_full().items_center().justify_center().gap(34)
      .child(div().relative().w(D).h(D).flex_none().rounded(60).overflow_hidden().border(10).border_color("#181b1e").bg("#030202")
        .child(layer("mods/vk-eye/iris.svg"))
        // The light washes the iris, under the pupil, which stays black.
        .when(this.light, (el) => el.child(layer("mods/vk-eye/light.svg")))
        .child(h_flex().absolute().top(0).left(0).w(D).h(D).items_center().justify_center()
          .child(div().w(D * 0.12).h(D * 0.12).rounded(D).bg("#070403").loop("width", loop).loop("height", loop)))
        .child(layer("mods/vk-eye/glint.svg"))
        // The video signal: interlace fields swapping every 33 ms, a heavy flicker, a sliding tear.
        .children(["fieldA", "fieldB"].map((f, i) => h_flex().absolute().top(0).bottom(0).left(0).overflow_hidden()
          .child(div().h_full().whitespace_nowrap().text_size(10).text_color("#00000000").frames(i ? ["", "0".repeat(200)] : ["0".repeat(200), ""], 33))
          .child(layer(`mods/vk-eye/${f}.svg`))))
        .child(div().absolute().top(0).left(0).w(D).h(D).bg("#000000").loop("opacity", { from: 0.02, to: 0.26, period: 103, easing: "linear" }))
        .child(div().absolute().top(0).left(0).w(D).h(D).bg("#e9dcc8").loop("opacity", { from: 0, to: 0.05, period: 151, easing: "linear" }))
        .child(div().absolute().left(0).w(D).h(5).bg("#ffffff26").loop("top", { from: -6 * zoom, to: D * zoom, period: 1700, easing: "linear" })))
      .child(v_flex().h(56).items_center().gap(6)
        .children(text.map((line, i) => div().font_family(MONO).font_weight(300).text_size(i === 0 ? 20 : 16)
          .text_color(i === 0 ? C.bone : C.amber).child(line))));
  }

  mark() {
    const n = agents().length;
    return v_flex().size_full().items_center().justify_center().gap(16)
      .child(div().font_family(MARK).font_weight(200).text_size(92).line_height(1).text_color(C.bone).child("VOIGHT-KAMPFF"))
      .child(div().font_family(LABEL).text_size(12).text_color(C.boneDim).child(spread("EMPATHY TEST · LOS ANGELES · NOVEMBER 2019")))
      .child(div().font_family(MONO).text_size(14).text_color(C.amber).child(`${n} SUBJECT${n === 1 ? "" : "S"} UNDER TEST`));
  }

  render() {
    return div().id("vk-boot").relative().size_full().bg(C.black).cursor_pointer().overflow_hidden()
      .track_focus(this.handle)
      .on_key_down((e) => { if (e.key === "escape") this.close(); })
      .on_click(() => this.close())
      .child(this.room())
      .when(this.stage === 0, (el) => el.child(h_flex().absolute().top(0).left(0).size_full().items_center().justify_center()
        .child(div().relative().w(0).h(0)
          .child(div().absolute().left(-60).top(-60).w(120).h(120).rounded(60).bg("#ff3b2f1c").loop("opacity", { from: 0.2, to: 1, period: 1400 }))
          .child(div().absolute().left(-9).top(-9).w(18).h(18).rounded(9).bg(C.red).loop("opacity", { from: 0.4, to: 1, period: 900 })))))
      .when(this.stage === 1, (el) => el.child(div().absolute().top(0).left(0).size_full().bg("#050505d9").child(this.eye())))
      .when(this.stage === 2, (el) => el.child(div().absolute().top(0).left(0).size_full().child(this.mark())));
  }
}
