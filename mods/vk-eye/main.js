// Voight-Kampff eye monitor for the `VoightKampff` layout: the machine's main screen, a
// magnified eye filling a rounded CRT, the row of amber lamps that follows the subject's voice,
// and the subjects (agents) below.
//   S U B J E C T                    02 / 04
//   ╭──────────────────────────╮
//   │       ░▒▓ iris ▓▒░        │
//   │      ▓  ● pupil   ▓      │
//   │       ░▒▓▓▓▓▓▓▒░         │
//   ╰──────────────────────────╯
//   VOICE ▮▮▮▯▮▮▯▯▮▮▮▯▮▯▯▮     PUPIL 4.1 · BLUSH .31 · RESP 14
//   ▌● HERDR / CLAUDE CODE            PUPIL FLUCTUATION
//    ● NOTES / ZSH                    AT REST
// The eye on screen is the subject: a pinned one (a click on a row), else the most urgent
// (blocked, then the focused agent, then working, done, idle). Its pupil tells its state, after
// Deckard's "capillary dilation of the so-called blush response, fluctuation of the pupil,
// involuntary dilation of the iris": working, the pupil fluctuates; blocked, it dilates wide and
// fast; done, it is small and still; at rest, it is still. It moves only for the agent in focus (alive).
// Sorting, setAgentOrder and the RETIRE tag (idle agents on an outdated Claude Code) as in the
// other agent lists. The iris, glint and scanlines are full-colour SVGs in this folder. The iris
// stretches with the pupil (see irisDiscs).

import { View, div, image } from "gpui-kit";
import { h_flex, v_flex } from "gpui-base";
import { agents, focused, run, setAgentOrder, shared, settings } from "herdr";

const C = { black: "#050505", housing: "#111315", face: "#181b1e", faceHi: "#24282c", edge: "#33383d", rib: "#0b0c0d",
  bone: "#e8e2d4", boneDim: "#a59f92", screen: "#0a1418", phos: "#cfe3ea", phosDim: "#5b7882",
  amber: "#ffa63d", amberDim: "#5c3a12", red: "#ff3b2f", redDim: "#4a0f0b" };
const LABEL = "Michroma";
// In this layout Claude Code goes by the replicant model the machine was built to find.
// Claude Code is a Nexus, numbered by its model: Fable 7, Opus 6, Sonnet 5, Haiku 4 (6 until the
// model is known). claude-restart publishes each terminal's model as shared "claude.models".
const NEXUS = [[/fable/i, 7], [/opus/i, 6], [/sonnet/i, 5], [/haiku/i, 4]];
const nexus = (terminal) => `Nexus ${NEXUS.find(([re]) => re.test((shared("claude.models") ?? {})[terminal] ?? ""))?.[1] ?? 6}`;
const alias = (s, terminal) => String(s).replace(/claude code/gi, nexus(terminal));
const MONO = "IBM Plex Mono";
const MARK = "Josefin Sans";
const NBSP = " ";
const spread = (s) => [...String(s)].map((ch) => (ch === " " ? NBSP + NBSP : ch)).join(NBSP);
const two = (n) => String(n).padStart(2, "0");
const RANK = { blocked: 0, working: 1, done: 2, idle: 3 };
const PHRASE = { working: "PUPIL FLUCTUATION", blocked: "INVOLUNTARY DILATION", done: "BLUSH RESPONSE", idle: "AT REST" };
const tone = (st) => (st === "blocked" ? C.red : st === "working" ? C.amber : st === "done" ? C.phos : C.phosDim);
// The pupil, as a fraction of the screen: [smallest, largest, period ms] by state.
// The second field fades in and out slowly over the first, so the scan lines shimmer gently.
const FIELD_FADE = { from: 0, to: 1, period: 1800, easing: "ease-in-out" };
// PULSE_SLOW stretches every pupil period (and the blocked throb, which keeps time with the main beat): 2 = half speed.
const PULSE_SLOW = 2;
const PUPIL = { working: [0.1, 0.19, 1300 * PULSE_SLOW], blocked: [0.15, 0.36, 720 * PULSE_SLOW], done: [0.085, 0.095, 5000 * PULSE_SLOW], idle: [0.115, 0.13, 4200 * PULSE_SLOW] };
// The iris moves with the pupil. As the pupil opens, the iris tissue is pushed outward and bunches
// toward its rim (the rim itself stays put): a point at radius r goes to r + (p - p0)(RIM - r)/(RIM - p0),
// p the pupil's radius and p0 its smallest. Drawn as discs cut from the iris picture (./iris/discN.png,
// soft-edged bitmaps so scaling them is cheap; DISCS are their radii), one over the next from the
// widest in. Each grows about the centre so that its edge follows that rule; the iris's fibres are
// radial, so they stay lined up from disc to disc. Every size is a native loop on the pupil's own
// period, so they move as one. Fractions of the screen's side. To recut the discs after changing
// iris.svg: render it to a bitmap, crop a square of side 2r about the centre, fade the corners out.
const RIM = 137 / 320;
const DISCS = [0.10, 0.14, 0.19, 0.24, 0.29, 0.34, 0.39];
const irisDiscs = (lo, hi) => {
  const p0 = lo / 2, p1 = hi / 2;
  const at = (r) => r + (p1 - p0) * (RIM - r) / (RIM - p0);
  return DISCS.map((r, k) => ({ path: `mods/vk-eye/iris/disc${k}.png`, from: 2 * r, to: 2 * at(r) })).reverse();
};
// An uneven pulse. A native loop only swings evenly between two sizes, so the pupil (and each iris
// disc with it) is the sum of three swings out of step with each other: BEATS, as [share of the
// travel, period as a multiple of the state's]. The main swing is a loop on a box; the other two are
// loops on gaps inside that box, on every side of the thing drawn, which takes what room is left.
// Every pulsing thing uses the same three clocks, so they still move as one.
const BEATS = [[0.5, 1], [0.22, 0.38], [0.28, 2.6]];
const beats = (S, zoom, from, to, period) => {
  const travel = to - from;
  const loop = (a, b, k) => ({ from: S * a * zoom, to: S * b * zoom, period: Math.round(period * BEATS[k][1]), easing: "ease-in-out" });
  return { size: to - travel * BEATS[0][0], box: loop(to - travel * BEATS[0][0], to, 0),
    gaps: [1, 2].map((k) => ({ size: travel * BEATS[k][0] / 2, loop: loop(travel * BEATS[k][0] / 2, 0, k) })) };
};
const pulsing = (S, b, thing) => v_flex().flex_none().w(S * b.size).h(S * b.size).loop("width", b.box).loop("height", b.box)
  .children(b.gaps.map((g) => div().flex_none().w_full().h(S * g.size).loop("height", g.loop)))
  .child(h_flex().flex_1().min_h(0).w_full()
    .children(b.gaps.map((g) => div().flex_none().h_full().w(S * g.size).loop("width", g.loop)))
    .child(div().flex_1().min_w(0).h_full().child(thing))
    .children(b.gaps.map((g) => div().flex_none().h_full().w(S * g.size).loop("width", g.loop))))
  .children(b.gaps.map((g) => div().flex_none().w_full().h(S * g.size).loop("height", g.loop)));
// The eye moves only while the subject on screen is the agent in focus and is in a turn (working, or
// blocked on you). Otherwise the whole screen is still: pupil, iris, red cast, scan-line shimmer,
// brightness drift, and the voice lamps (lit, not flickering).
// In focus: its terminal is the one with the keyboard (not `a.focused`, which stays on the last agent picked).
const alive = (a) => Boolean(a) && focused()?.terminal === a.address && (a.status === "working" || a.status === "blocked");
const rnd = (a, b) => a + Math.random() * (b - a);
const rint = (a, b) => Math.round(rnd(a, b));
const drawn = new Map();
const draw = (key, make) => {
  if (!drawn.has(key)) { if (drawn.size > 400) drawn.clear(); drawn.set(key, make()); }
  return drawn.get(key);
};
const hash = (s) => { let h = 2166136261; for (const ch of String(s)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; };
const nameOf = (a) => alias([a.space_name, a.pane_name ?? a.program?.name ?? a.tab_name].filter(Boolean).join(" / "), a.address).toUpperCase();

export default class VkEye extends View {
  init() {
    this.side = 240;     // the screen's side, measured
    this.pin = null;     // a subject chosen by hand
  }

  // Who is on screen: a subject picked by hand, else one that is blocked, else the agent whose terminal
  // has the keyboard (`a.focused` only says which agent was picked last, and stays on it when the
  // keyboard goes to another agent's terminal), else that last one picked.
  subject(list) {
    const here = list.find((a) => a.address === focused()?.terminal);
    // A hand pick lasts until the keyboard is in another agent's terminal.
    if (this.pin && here && here.address !== this.pin) this.pin = null;
    if (this.pin && list.some((a) => a.address === this.pin)) return list.find((a) => a.address === this.pin);
    return list.find((a) => a.status === "blocked") ?? here ?? list.find((a) => a.focused) ?? list[0] ?? null;
  }

  // The magnified eye. The pupil sits in a centred flex box so its loops grow it from the middle.
  screen(a) {
    const S = this.side, zoom = settings().zoom ?? 1;
    const st = a?.status ?? "idle";
    const live = alive(a);
    const [lo, hi, period] = PUPIL[st] ?? PUPIL.idle;
    const pupil = draw(`pupil:${S}:${st}:${zoom}`, () => beats(S, zoom, lo, hi, period));
    const layer = (path) => image(path).absolute().top(0).left(0).w(S).h(S);
    const discs = draw(`iris:${S}:${st}:${zoom}`, () => irisDiscs(lo, hi).map((d) => ({ path: d.path, beats: beats(S, zoom, d.from, d.to, period) })));
    const centred = () => h_flex().absolute().top(0).left(0).w(S).h(S).items_center().justify_center();
    return div().id("eye-screen").relative().w_full().h(S).flex_none().rounded(22).overflow_hidden().bg("#030202")
      .on_size_change((size, cx) => {
        const side = Math.round(size.width / zoom);
        if (side > 40 && Math.abs(side - this.side) > 1) { this.side = side; cx.notify(); }
      })
      .child(div().absolute().top(0).left(0).w(S).h(S)
      .when(Boolean(a), (el) => el
        .child(layer("mods/vk-eye/iris.svg"))
        // Still (see alive): the pupil at its smallest for the state, the iris as drawn.
        .when(live, (el) => el
          .children(discs.map((d) => centred().child(pulsing(S, d.beats, image(d.path).size_full()))))
          .child(centred().child(pulsing(S, pupil, div().size_full().rounded(S).bg("#070403")))))
        .when(!live, (el) => el.child(centred().child(div().w(S * lo).h(S * lo).flex_none().rounded(S).bg("#070403"))))
        .child(layer("mods/vk-eye/glint.svg"))
        // Blocked: a red cast over the whole eye, throbbing (steady when still).
        .when(st === "blocked", (el) => el.child(div().absolute().top(0).left(0).w(S).h(S).bg("#ff1a0a")
          .when(live, (e) => e.loop("opacity", { from: 0, to: 0.14, period: 720 * PULSE_SLOW }))
          .when(!live, (e) => e.opacity(0.08)))))
      .when(!a, (el) => el.child(h_flex().absolute().top(0).left(0).w(S).h(S).items_center().justify_center()
        .child(div().font_family(MONO).text_size(11).text_color(C.phosDim).child("NO SUBJECT")))))
      // Interlace: fixed scan lines, with the other field fading slowly in and out over them.
      .child(layer("mods/vk-eye/fieldA.svg"))
      .when(live, (el) => el
        .child(layer("mods/vk-eye/fieldB.svg").loop("opacity", FIELD_FADE))
        // A slow brightness drift (dark and bright beats out of step).
        .child(div().absolute().top(0).left(0).w(S).h(S).bg("#000000").loop("opacity", { from: 0, to: 0.07, period: 1600, easing: "ease-in-out" }))
        .child(div().absolute().top(0).left(0).w(S).h(S).bg("#e9dcc8").loop("opacity", { from: 0, to: 0.02, period: 2600, easing: "ease-in-out" })));
  }

  // The voice lamps: sixteen amber cells, flickering while the subject speaks (works).
  voice(a) {
    const st = a?.status ?? "idle";
    const lit = st === "working" || st === "blocked", live = alive(a);
    return h_flex().flex_none().items_center().gap(8)
      .child(div().font_family(LABEL).text_size(8.5).text_color(C.boneDim).child("VOICE"))
      .child(h_flex().gap(2).children(Array.from({ length: 16 }, (_, k) => div().w(9).h(6).rounded(1)
        .bg(st === "blocked" ? C.red : lit ? C.amber : C.amberDim)
        .when(live, (el) => el.loop("opacity", draw(`voice:${a.address}:${st}:${k}`, () => ({ from: 0.08, to: 1, period: st === "blocked" ? 500 : rint(160, 560), easing: "linear" })))))));
  }

  // The readouts: steady figures drawn per subject and state (the machine's numbers, not data).
  readouts(a) {
    if (!a) return div();
    const h = hash(`${a.address}:${a.status}`);
    const pupil = { working: 4 + (h % 20) / 10, blocked: 7 + (h % 15) / 10, done: 2.4 + (h % 5) / 10, idle: 3.2 + (h % 6) / 10 }[a.status] ?? 3.3;
    const blush = ((h >>> 5) % 60) / 100 + (a.status === "blocked" ? 0.4 : 0);
    const resp = { working: 18, blocked: 52, done: 12, idle: 9 }[a.status] ?? 9;
    const fig = (k, v) => h_flex().gap(4).items_end()
      .child(div().font_family(LABEL).text_size(8.5).text_color(C.boneDim).child(k))
      .child(div().font_family(MONO).text_size(11).line_height(1).text_color(tone(a.status)).child(v));
    return h_flex().flex_none().gap(14).items_end()
      .child(fig("PUPIL", `${pupil.toFixed(1)}mm`)).child(fig("BLUSH", blush.toFixed(2).replace(/^0/, ""))).child(fig("RESP", two(resp)));
  }

  row(a, subject) {
    const st = a.status;
    const on = subject?.address === a.address;
    const retire = st === "idle" && Boolean(this.outdated?.has(a.address));
    return h_flex().id(`subject-${a.address}`).flex_none().relative().h(38).pl(12).pr(10).gap(10).items_center().rounded(3)
      .cursor_pointer().when(on, (el) => el.bg(C.faceHi)).hover((s) => s.bg(C.faceHi))
      .on_click((_e, cx) => { this.pin = a.address; run("pane.focus", { pane: a.pane }); cx.notify(); })
      .when(on, (el) => el.child(div().absolute().left(0).top(8).w(2).h(22).bg(C.amber)))
      .child(div().w(8).h(8).flex_none().rounded(1).bg(tone(st))
        .when(st === "blocked", (el) => el.loop("opacity", draw(`lamp:${a.address}`, () => ({ from: 0.2, to: 1, period: rint(450, 600) })))))
      .child(v_flex().flex_1().min_w(0).gap(2)
        .child(div().truncate().font_family(MONO).text_size(13).line_height(1).text_color(st === "blocked" ? C.red : on || a.focused ? C.bone : C.boneDim).child(nameOf(a)))
        .child(div().font_family(MONO).text_size(10.5).text_color(C.phosDim).child(`SUBJ N${nexus(a.address).slice(-1)}-${two(hash(a.address) % 97)}`)))
      .child(retire
        ? div().flex_none().h(16).px(7).rounded(1).bg(C.bone).flex().items_center().font_family(LABEL).text_size(9).text_color(C.black).child("RETIRE")
        : div().flex_none().font_family(LABEL).text_size(8.5).text_color(tone(st))
          .when(st === "blocked", (el) => el.loop("opacity", { from: 0.3, to: 1, period: 500 })).child(PHRASE[st] ?? ""));
  }

  // A polygraph strip under the eye: pulse (phosphor) and blush (amber) traces scrolling over a
  // graticule, faster while the subject works, with the same interlace and flicker.
  trace(a) {
    const zoom = settings().zoom ?? 1, st = a?.status ?? "idle";
    const per = st === "blocked" ? 900 : st === "working" ? 1800 : 4200;
    const run = (path, k) => image(path).absolute().top(0).w(960).h(48)
      .loop("left", { from: 0, to: -240 * zoom, period: per * k, easing: "linear" });
    return v_flex().flex_none().gap(5)
      .child(div().relative().h(48).overflow_hidden().rounded(8).bg(C.screen).border(1).border_color(C.edge)
        .child(image("mods/vk-eye/grat.svg").absolute().top(0).left(0).w(960).h(48))
        .child(run("mods/vk-eye/blush.svg", 1.7))
        .when(Boolean(a), (el) => el.child(run("mods/vk-eye/pulse.svg", 1)))
        .child(image("mods/vk-eye/fieldWA.svg").absolute().top(0).left(0).w(2000).h(1200))
        .child(image("mods/vk-eye/fieldWB.svg").absolute().top(0).left(0).w(2000).h(1200).loop("opacity", FIELD_FADE))
        .child(div().absolute().top(0).left(0).size_full().bg("#000000").loop("opacity", { from: 0, to: 0.06, period: 1500, easing: "ease-in-out" })))
      .child(h_flex().gap(10)
        .child(div().font_family(LABEL).text_size(8.5).text_color(C.phosDim).child(spread("PULSE")))
        .child(div().font_family(LABEL).text_size(8.5).text_color(C.amberDim).child(spread("BLUSH")))
        .child(div().flex_1())
        .child(div().font_family(MONO).text_size(10.5).text_color(C.boneDim).child(st === "blocked" ? "×4" : st === "working" ? "×2" : "×1")));
  }

  render() {
    const list = [...agents()].sort((x, y) => (RANK[x.status] ?? 9) - (RANK[y.status] ?? 9));
    setAgentOrder(list.map((a) => a.address));
    this.outdated = new Set(shared("claude-restart.outdated") ?? []);
    const subject = this.subject(list);
    const index = subject ? list.indexOf(subject) + 1 : 0;
    const count = (s) => list.filter((a) => a.status === s).length;
    const stacked = shared("vk.dock") === "stacked";
    return v_flex().size_full().min_h(0).px(14).pt(12).pb(10).gap(10)
      .child(h_flex().flex_none().items_center()
        .child(div().flex_1().font_family(LABEL).text_size(9).text_color(C.boneDim).child(spread("SUBJECT")))
        .child(div().font_family(MONO).text_size(11).text_color(C.boneDim).child(`${two(index)} / ${two(list.length)}`)))
      .child(div().flex_none().font_family(MARK).font_weight(200).text_size(22).line_height(1).truncate()
        .text_color(subject?.status === "blocked" ? C.red : C.bone).child(subject ? nameOf(subject) : "—"))
      // The monitor. Stacked under the spaces (vk-console's STACK key) there is no room for it: the
      // eye is left out there, and the voice, pupil, blush and resp readouts stay.
      .when(!stacked, (el) => el.child(div().flex_none().p(9).rounded(14).bg(C.face).border(1).border_color(C.edge).border_t(1)
        .child(this.screen(subject))))
      .child(h_flex().flex_none().justify_between().items_center().flex_wrap().gap(8)
        .child(this.voice(subject)).child(this.readouts(subject)))
      // VITALS (the console's key, ctrl-shift-i) shows or hides the pulse trace.
      .when(shared("vk.vitals") !== false, (el) => el.child(this.trace(subject)))
      .child(div().flex_none().h(0).border_t(1).border_color(C.edge))
      .child(v_flex().id("subjects").flex_1().min_h(0).gap(2).overflow_y_scrollbar()
        .when(!list.length, (el) => el.child(div().pt(8).font_family(MONO).text_size(11).text_color(C.phosDim).child("NO SUBJECTS UNDER TEST")))
        .children(list.map((a) => this.row(a, subject))))
      .child(div().flex_none().whitespace_nowrap().overflow_hidden().font_family(LABEL).text_size(7).text_color(C.boneDim)
        .child(spread(`${two(list.length)} SUBJECTS · ${two(count("working"))} RESPONDING · ${two(count("blocked"))} AWAITING`)));
  }
}
