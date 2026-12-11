// Voight-Kampff deck for the `VoightKampff` layout: the top of the machine, kept bare: the
// maker's plate on a vent grille on the left, the clock and "LOS ANGELES · date 2019" on the right.
//   [ VOIGHT-KAMPFF | MODEL 6 / L.A.P.D. PROPERTY ]|||||||||||||||||   21:43
//                                                     LOS ANGELES · 29 NOV 2019
// Right of the clock is the power switch, unlabelled: a toggle that is up under a glowing lamp, the
// olive green of the eye's iris (vk-eye/iris.svg), while Herdr runs. It is guarded: one press throws
// it down (the lamp strobes red), a second within 4 s quits Herdr (terminals keep running in the
// core); else it springs back up.
// Left of it is the frame switch (maximize the window, or back), the same toggle, unguarded: up with a
// lit amber square while the window is maximized, down with a hollow square when it is not.
// Fonts for the whole layout live in ./fonts: Josefin Sans (the wordmark, hairline), Michroma
// (engraved labels), IBM Plex Mono (readouts), DSEG14 Classic (LED figures), all SIL OFL 1.1.
// Shared art lives here too: ./art (the room, the fan), ./tex (housing textures).

import { View, div, image } from "gpui-kit";
import { h_flex, v_flex } from "gpui-base";
import { run, shared, window, layoutOptions } from "herdr";

const C = { bone: "#e8e2d4", boneDim: "#a59f92", amber: "#ffa63d", green: "#8a9a44", red: "#ff3b2f" };
const TEX = "mods/vk-crown/tex/";
// A toggle switch drawn in the round (tex/toggle-*.svg): hex nut, collar, bat lever up or down.
const lever = (up) => image(`${TEX}toggle-${up ? "up" : "down"}.svg`).w(33).h(44);
// An indicator lamp in its bezel with its glow (tex/lamp-*.svg).
const lamp = (name) => image(`${TEX}lamp-${name}.svg`).w(22).h(22);
const screw = () => image(`${TEX}screw.svg`).w(8).h(8);
const MARK = "Josefin Sans";
const LABEL = "Michroma";
const MONO = "IBM Plex Mono";
const NBSP = " ";
const spread = (s) => [...String(s)].map((ch) => (ch === " " ? NBSP + NBSP : ch)).join(NBSP);
const two = (n) => String(n).padStart(2, "0");
const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

export default class VkCrown extends View {
  init(_props, cx) {
    this.minute = -1;
    cx.timer.every(5000, (cx) => {
      if (window()?.visible === false) return;
      const m = new Date().getMinutes();
      if (m !== this.minute) { this.minute = m; cx.notify(); }
    });
  }

  // Power: the console's toggle switch, larger. Up and green while running; armed, down and red.
  power() {
    const armed = this.armed === true;
    return v_flex().id("power").flex_none().ml(20).h_full().items_center().justify_center().gap(0).cursor_pointer()
      .on_mouse_down("left", (_e, cx) => cx.stop_propagation())
      .on_click((_e, cx) => {
        if (this.armed) {
          this.armed = false;
          // macOS keeps running without a window; elsewhere closing the window quits.
          run(window()?.platform === "macos" ? "app.quit" : "window.close");
          return;
        }
        this.armed = true;
        const turn = (this.turn = (this.turn ?? 0) + 1);
        cx.timer.after(4000, (cx) => {
          if (this.turn !== turn || !this.armed) return;
          this.armed = false;
          cx.notify();
        });
        cx.notify();
      })
      .child(div().w(22).h(22).when(armed, (e) => e.loop("opacity", { from: 0.25, to: 1, period: 500 }))
        .child(lamp(armed ? "red" : "green")))
      .child(lever(!armed));
  }

  // Frame: maximize the window, or back. The lamp is a square (a window): filled when maximized.
  frame() {
    const max = window()?.maximized === true;
    return v_flex().id("frame").flex_none().ml(20).h_full().items_center().justify_center().gap(0).cursor_pointer()
      .on_mouse_down("left", (_e, cx) => cx.stop_propagation())
      .on_click((_e, cx) => { run("window.maximize"); cx.notify(); })
      .child(lamp(max ? "sq-amber" : "sq-off"))
      .child(lever(max));
  }

  render() {
    const now = new Date();
    return h_flex().size_full().px(22).items_center()
      // The maker's plate (it used to sit small on the console's grille): a vent grille across the deck,
      // and screwed onto it a dark plate engraved with the wordmark, the model and the owner.
      .child(div().relative().flex_1().min_w(0).h(54).mr(22).overflow_hidden().rounded(4).border(1).border_color("#0b0c0d")
        .child(image(`${TEX}vents.svg`).absolute().top(0).left(0).w(1600).h(700))
        .child(image(`${TEX}vents.svg`).absolute().top(0).left(1600).w(1600).h(700))
        .child(div().absolute().top(4).right(4).child(screw()))
        .child(div().absolute().bottom(4).right(4).child(screw()))
        .child(h_flex().absolute().top(0).left(0).h_full().items_center().gap(14).pl(22).pr(24)
          .bg("#0c0d0e").border_r(1).border_color("#33383d")
          .child(div().absolute().top(4).left(4).child(screw()))
          .child(div().absolute().bottom(4).left(4).child(screw()))
          // Hidden button: a click on the wordmark opens the command palette (no cursor or hover cue).
          .child(div().id("wordmark-palette")
            .on_mouse_down("left", (_e, cx) => { cx.stop_propagation(); this.paletteWasOpen = Date.now() - (shared("palette-nav.alive")?.at ?? 0) < 700; })
            // A press while the palette is open dismisses it (the press outside it may already have): don't open it again.
            .on_click(() => (layoutOptions().palette !== "palette-nav" ? run("app.palette")
              : this.paletteWasOpen ? run("overlay.close", { id: shared("palette-nav.alive")?.overlay }) : run("mod.open", { name: "palette-nav" }))).flex_none().mt(-3).font_family(LABEL).text_size(22).line_height(1).whitespace_nowrap().text_color(C.bone).child(spread("VOIGHT-KAMPFF")))
          .child(div().flex_none().w(1).h(30).bg("#33383d"))
          .child(v_flex().flex_none().gap(5)
            .child(div().font_family(LABEL).text_size(9.5).whitespace_nowrap().text_color(C.amber).child(spread("MODEL 6")))
            .child(div().font_family(LABEL).text_size(8.5).whitespace_nowrap().text_color(C.boneDim).child(spread("L.A.P.D. PROPERTY"))))))
      .child(v_flex().flex_none().items_end().gap(3)
        .child(div().font_family(MONO).font_weight(300).text_size(28).line_height(1).text_color(C.amber)
          .child(`${two(now.getHours())}:${two(now.getMinutes())}`))
        .child(div().font_family(LABEL).text_size(9).text_color(C.boneDim)
          .child(spread(`LOS ANGELES · ${two(now.getDate())} ${MONTHS[now.getMonth()]} 2019`))))
      .child(this.frame())
      .child(this.power().ml(14));
  }
}
