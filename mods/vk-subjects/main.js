// Voight-Kampff subjects for the left column of the Voight-Kampff layout: the TWO SMALL MONOCHROME
// MONITORS beside the main eye monitor, stacked on the dark gunmetal housing.
//   ┌ S U B J E C T S ─────────────┐   phosphor-on-black CRT, one row per space; the shown one is
//   │ ███ SUBJ 01 HERDR-CONFIG ▪ 3 │   INVERTED like an old monochrome terminal (pale bar, dark text)
//   │ SUBJ 02 SPECS            ▪ 1 │   the lamp is the status: amber working, red blocked (strobes),
//   │ SUBJ 03 SCRATCH          ▪ 2 │   phosphor done, dim idle
//   │ + NEW SUBJECT                │
//   │ S U B J E C T S          03  │
//   └──────────────────────────────┘
//   ┌ pale grey screen ────────────┐   the inky dancing black blob: seven overlapping black circles,
//   │      ●●●●   (ink blob)       │   each drifting and swelling on its own loop; agents working make
//   │  ───────────────── red line  │   it thrash faster, a blocked agent adds a flickering red line
//   │ ▏▎▍▌▋▊▉▊▋▌▍▎▏ (spectrograph) │   40 thin bars at the foot: live while agents work, flat when not
//   │ R E S P I R A T I O N  2 ACTIVE
//   └──────────────────────────────┘
// Over each screen: an even glass shade, two sets of scan lines and one slow, shallow brightness
// flicker. Between the monitors: a TRANSCRIPT screen typing the test's questions.
// Click: show the space. Double-click: rename it. Right-click: the space menu.
// Drag any row to move it: it lifts out and follows the pointer, the others shift aside (they jump:
// transitions do not animate in this build) and an outlined slot shows where it lands. Near the
// list's top or bottom edge the list scrolls. A space stays among its own machine's spaces.
// (The drag code is offworld-spaces' own; change both together.)

import { View, div, image } from "gpui-kit";
import { h_flex, v_flex, ScrollHandle } from "gpui-base";
import { spaces, agents, run, openOverlay, settings, shared } from "herdr";

// The video signal: one slow, shallow pulse (PULSE_MS for light to dark and back; a loop's period is
// the whole there-and-back) in both the scan lines and the screen's brightness.
const PULSE_MS = 10000;
// Slowed: the fields swap gently and the brightness drifts rather than strobes.
// The second field fades in and out slowly over the first, so the scan lines shimmer gently.
// Kept faint so the text under them stays easy to read.
const FIELD_A = 0.3;
const FIELD_FADE = { from: 0.08, to: 0.18, period: PULSE_MS, easing: "ease-in-out" };
const DIM = { from: 0, to: 0.025, period: PULSE_MS, easing: "ease-in-out" };
// The test's questions, typed two characters a step, held, then cleared.
const QUESTIONS = [
  "You're in a desert, walking along in the sand, when all of a sudden you look down...",
  "Reaction time is a factor in this, so please pay attention.",
  "Describe in single words only the good things that come into your mind about... your mother.",
  "Capillary dilation of the so-called blush response. Fluctuation of the pupil.",
  "You are given a calfskin wallet for your birthday. What do you do?",
  "A child shows you a jar of live moths and the lid has no holes. Your response?",
  "You are reading a magazine and find a full-page photograph of a bear rug. How do you react?",
  "A wasp lands on your arm while you are watching television. What happens next?",
  "Your neighbour's dog is left out in the rain all night. You can hear it. Go on.",
  "You find a bird's nest fallen on the pavement. One egg is still whole.",
  "A stranger at a banquet praises the raw oysters. Then the next course arrives: boiled dog.",
  "You are served a lobster and told it was alive a minute ago. Describe your first thought.",
  "Your little boy shows you his butterfly collection, and the killing jar.",
  "An old horse stands in a field in winter, without a blanket. You are driving past.",
  "You rent a cabin in the mountains. Above the fireplace hangs a deer's head.",
  "In a film, two people share a meal. One of them realises what the meat is.",
  "You are walking by a river and see a sack moving in the current.",
  "A colleague tells you they have never owned an animal, real or otherwise. What do you say?",
  "You are asked to hold a spider in your open hand. How long do you last?",
  "Somebody gives you an ivory comb that belonged to their grandmother.",
  "You wake in the night and a moth is beating against the lamp. Do you get up?",
  "A man on the street is selling a snake and swears it is genuine. You look closer.",
  "Tell me the first thing you remember. Not the earliest: the first.",
  "You are shown a photograph of yourself as a child. Who took it?",
  "Whose voice do you hear when you read these questions?",
  "You have a drawer of old photographs. How many of the faces can you name?",
  "When did you last cry, and what was the reason you gave?",
  "You dream of a white horse in a forest. Had you seen one before?",
  "Describe your childhood home. Begin with the smell of the kitchen.",
  "Someone you trust tells you your memories belong to another person.",
  "A friend asks you to keep a secret that will hurt a third person. Do you?",
  "You see an injured cat at the roadside. You are late for work.",
  "Your sister tells you she has stopped believing you. About anything.",
  "A man collapses in a crowded street and nobody stops. You are in the crowd.",
  "You are told you have four years. How do you spend the first morning?",
  "A doll in a shop window has your face. Do you go in?",
  "You are playing chess and see mate in two. Your opponent is dying. Play on?",
  "Rain on the window. A piano in the next room, a tune you half remember.",
  "You owe your life to someone you were sent to retire.",
  "An owl crosses the room. Do you ask whether it is artificial?",
  "Is this testing whether I'm a subject, or how long you can ask?",
  "Do you like our owl?",
  "Please keep your eye on the lens. The left one. Thank you.",
  "Don't move. Blinking is permitted. Answer as quickly as you can.",
  "This is a hypothetical. There is no tortoise. Why does it matter to you?",
  "Subject hesitated. Repeat the question with altered wording.",
  "Respiration elevated. Iris contraction delayed 0.4 seconds. Continue.",
  "Twenty questions is usual. With this one it may take more than a hundred.",
  "Cross-referenced. One more question, please. Just one more.",
  "Calibrating. Look directly ahead and think of nothing in particular.",
];
const TYPED = QUESTIONS.flatMap((q) => [
  ...Array.from({ length: Math.ceil(q.length / 2) }, (_, k) => q.slice(0, (k + 1) * 2)),
  ...Array(96).fill(q), ...Array(8).fill(""), // held about 5.3 s (96 steps of 55 ms), then cleared
]);
const C = { black: "#050505", housing: "#111315", face: "#181b1e", faceHi: "#24282c", edge: "#33383d", rib: "#0b0c0d",
  bone: "#e8e2d4", boneDim: "#a59f92", screen: "#0a1418", phos: "#cfe3ea", phosDim: "#5b7882", phosFaint: "#22363d",
  amber: "#ffa63d", amberDim: "#5c3a12", red: "#ff3b2f", redDim: "#4a0f0b", ink: "#b9c7c9" };
const LABEL = "Michroma";
const MONO = "IBM Plex Mono";
const INK = "#0a0a0a";
const STROBE = { from: 0.15, to: 1, period: 500 };

const rint = (a, b) => Math.round(a + Math.random() * (b - a));
// Each element draws its numbers once per key and keeps them (a loop whose numbers changed on
// every redraw would restart).
const drawn = new Map();
const draw = (key, make) => {
  if (!drawn.has(key)) { if (drawn.size > 800) drawn.clear(); drawn.set(key, make()); }
  return drawn.get(key);
};
const two = (n) => String(n).padStart(2, "0");
// Engraved, letter-spaced label: non-breaking spaces between letters.
const NB = " ";
const spaced = (s) => s.split(" ").map((w) => [...w].join(NB)).join(NB + NB + NB);
const lamp = (status) => (status === "working" ? C.amber : status === "blocked" ? C.red : status === "done" ? C.phos : C.phosDim);

// Dragging. Event positions and measured sizes are window px; dividing by the zoom gives the px
// this script writes, which is what the scroll handle reports.
const ROW_H = 30;
const GAP = 2; // the list's gap
const SLOP = 4;
const EDGE = 24;
const SCROLL_EVERY = 140;
const zoom = () => Number(settings()?.zoom) || 1;
const machineOf = (s) => s?.machine ?? null;
const SCREEN_H = 150;
const BLOBS = 7;
const BARS = 40;

export default class VkSubjects extends View {
  init() {
    this.scroll = ScrollHandle.new();
    // While a row is pressed: { id, grab, startY, y0, live, localY, to, ghostTop }.
    this.drag = null;
    // After a drop, until Herdr's order shows it: { id, to }.
    this.pending = null;
    this.scrollTask = null;
    this.blobW = 200;
  }

  tops(order) {
    const out = new Map();
    let y = 0;
    for (const s of order) { out.set(s.id, y); y += ROW_H + GAP; }
    return out;
  }

  landed(list, d) {
    const rest = list.filter((s) => s.id !== d.id);
    const me = list.find((s) => s.id === d.id);
    if (me) rest.splice(d.to, 0, me);
    return rest;
  }

  // Where the dragged row lands, kept inside its machine's block (space.move can't leave it).
  target(list, d) {
    const me = list.find((s) => s.id === d.id);
    const others = list.filter((s) => s.id !== d.id);
    const from = list.indexOf(me);
    const tops = this.tops(list);
    let to = 0;
    list.forEach((s, k) => {
      const middle = tops.get(s.id) + ROW_H / 2;
      if (k < from ? d.ghostTop >= middle : k > from && d.ghostTop + ROW_H > middle) to++;
    });
    const mine = others.map((s, k) => (machineOf(s) === machineOf(me) ? k : -1)).filter((k) => k >= 0);
    if (mine.length === 0) return list.indexOf(me);
    return Math.min(Math.max(to, mine[0]), mine[mine.length - 1] + 1);
  }

  follow(d) {
    const list = spaces();
    if (!list.some((s) => s.id === d.id)) return false;
    const end = list.reduce((sum) => sum + ROW_H + GAP, -GAP) - ROW_H;
    d.ghostTop = Math.min(Math.max(d.localY + this.scroll.offset().y - d.grab, 0), Math.max(end, 0));
    d.to = this.target(list, d);
    return true;
  }

  press(w, e, cx) {
    cx.stop_propagation();
    if (e.click_count === 2) { run("space.rename", { id: w.id }); return; }
    const grab = (e.local_position?.y ?? 0) / zoom();
    const top = this.tops(spaces()).get(w.id) ?? 0;
    this.drag = { id: w.id, grab, startY: e.position.y, y0: top - this.scroll.offset().y + grab, live: false, localY: 0, to: 0, ghostTop: 0 };
  }

  move(e, cx) {
    const d = this.drag;
    if (!d) return;
    if (e.pressed_button !== "left") return this.cancel(cx);
    d.localY = d.y0 + (e.position.y - d.startY) / zoom();
    if (!d.live) {
      if (Math.abs(e.position.y - d.startY) / zoom() < SLOP) return undefined;
      d.live = true;
      this.scrollTask = cx.timer.every(SCROLL_EVERY, (later) => this.edgeScroll(later));
    }
    if (!this.follow(d)) return this.cancel(cx);
    cx.notify();
    return undefined;
  }

  release(cx) {
    const d = this.drag;
    if (!d) return;
    this.stopScroll();
    this.drag = null;
    const list = spaces();
    const from = list.findIndex((s) => s.id === d.id);
    if (from === -1) return cx.notify();
    if (!d.live) run("space.select", { id: d.id });
    else if (d.to !== from) {
      run("space.move", { id: d.id, index: d.to + 1 });
      const pending = { id: d.id, to: d.to };
      this.pending = pending;
      cx.timer.after(1500, (later) => { if (this.pending === pending) { this.pending = null; later.notify(); } });
    }
    return cx.notify();
  }

  cancel(cx) {
    this.stopScroll();
    this.drag = null;
    cx.notify();
  }

  stopScroll() {
    this.scrollTask?.cancel();
    this.scrollTask = null;
  }

  edgeScroll(cx) {
    const d = this.drag;
    if (!d?.live) return;
    const list = spaces();
    if (!this.follow(d)) return;
    const view = this.scroll.viewport_size().height;
    const offset = this.scroll.offset().y;
    const tops = this.tops(list);
    let reveal = -1;
    if (d.localY < EDGE) list.forEach((s, i) => { if (tops.get(s.id) < offset - 1) reveal = i; });
    else if (d.localY > view - EDGE) reveal = list.findIndex((s) => tops.get(s.id) + ROW_H > offset + view + 1);
    if (reveal >= 0) this.scroll.scroll_to_item(reveal);
    cx.notify();
  }

  // The CRT finish over a screen: an even glass shade, then the video signal: fixed scan lines
  // with a second set fading part-way in and out over them, and a slight dimming, all on one slow pulse.
  glass() {
    return [
      // The glass: one even, faint lift over the whole screen (the old fade's average shade).
      div().absolute().top(0).left(0).size_full().bg("#ffffff09"),
      image("mods/vk-eye/fieldWA.svg").absolute().top(0).left(0).w(2000).h(1200).opacity(FIELD_A),
      image("mods/vk-eye/fieldWB.svg").absolute().top(0).left(0).w(2000).h(1200).loop("opacity", FIELD_FADE),
      div().absolute().top(0).left(0).size_full().bg("#000000").loop("opacity", DIM),
    ];
  }

  // The interview, typing itself out on a small screen, one question after another (a cyclic
  // .frames list, so it can start anywhere).
  transcript() {
    const screen = v_flex().relative().flex_none().h(92).overflow_hidden().rounded(14).bg(C.screen).px(12).py(10).gap(4)
      .child(h_flex().gap(6).items_center()
        .child(div().font_family(MONO).text_size(10.5).text_color(C.phosDim).child("Q."))
        .child(div().w(6).h(10).bg(C.phos).loop("opacity", { from: 0, to: 1, period: 900, easing: "linear" })))
      .child(div().w_full().font_family(MONO).text_size(12).line_height(1.3).text_color(C.phos).frames(TYPED, 55))
      .children(this.glass());
    return this.monitor(screen, "TRANSCRIPT", "V-K");
  }

  // A monitor: bezel, screen (given), engraved label plate with a count on the right.
  monitor(screen, label, count) {
    return v_flex().relative().flex_none().bg(C.face).border(1).border_color(C.edge).rounded(10).p(8).gap(8)
      .child(div().absolute().top(0).left(8).right(8).h(1).bg(C.faceHi))
      .child(screen)
      .child(h_flex().flex_none().items_center().px(4)
        .child(div().flex_1().min_w(0).truncate().font_family(LABEL).text_size(9).text_color(C.boneDim).child(spaced(label)))
        .child(div().flex_none().font_family(MONO).text_size(11).text_color(C.boneDim).child(count)));
  }

  row(w, i, look = {}) {
    const on = w.active || look.ghost;
    const dragging = this.drag?.live;
    const blocked = w.status === "blocked";
    const tabs = w.tabs?.length ?? 0;
    const dim = on ? C.screen : C.phosDim;
    return h_flex().id(`${look.ghost ? "ghost" : "row"}-${w.id}`).flex_none().h(ROW_H).px(8).gap(8).items_center().rounded(2)
      .border(1).border_color(look.ghost ? C.phos : "#00000000")
      .bg(on ? C.phos : "#00000000")
      .when(!look.ghost, (el) => el
        .on_mouse_down("left", (e, cx) => this.press(w, e, cx))
        .on_mouse_down("right", () => openOverlay({ mod: "menu", kind: "popup", width: 200, height: 260, props: { tab: "space", target: { id: w.id } } })))
      .when(!look.ghost && dragging, (el) => el.relative().top(look.shift ?? 0))
      .when(!look.ghost && !dragging && !on, (el) => el.hover((s) => s.bg(C.phosFaint)))
      .when(look.ghost, (el) => el.cursor_grabbing().opacity(0.95))
      .child(div().flex_none().font_family(MONO).text_size(11).text_color(dim).child(`SUBJ ${two(i + 1)}`))
      .child(div().flex_1().min_w(0).truncate().font_family(MONO).font_weight(400).text_size(13)
        .text_color(blocked && !on ? C.red : on ? C.screen : C.phos).child(w.name.toUpperCase()))
      .child(div().flex_none().w(6).h(6).bg(lamp(w.status)).when(blocked, (el) => el.loop("opacity", STROBE)))
      .child(div().flex_none().font_family(MONO).text_size(11).text_color(dim).child(two(Math.min(tabs, 99))));
  }

  slot(w, shift) {
    return div().id(`slot-${w.id}`).flex_none().h(ROW_H).relative().top(shift).rounded(2).border(1).border_color(C.phosDim);
  }

  subjects(list) {
    const d = this.drag?.live ? this.drag : null;
    let rows;
    if (d) {
      const order = this.landed(list, d);
      const from = this.tops(list), to = this.tops(order);
      const shift = (s) => to.get(s.id) - from.get(s.id);
      const number = (s) => order.findIndex((o) => o.id === s.id) + 1;
      rows = list.map((w) => (w.id === d.id ? this.slot(w, shift(w)) : this.row(w, number(w) - 1, { shift: shift(w) })));
      const me = list.find((s) => s.id === d.id);
      if (me) rows.push(div().absolute().left(0).right(0).top(d.ghostTop).child(this.row(me, d.to, { ghost: true })));
    } else {
      rows = list.map((w, i) => this.row(w, i));
    }
    const screen = v_flex().relative().flex_1().min_h(0).overflow_hidden().rounded(14).bg(C.screen).p(10).gap(6)
      .child(v_flex().id("drawer").relative().flex_1().min_h(0).gap(GAP).overflow_y_scrollbar().track_scroll(this.scroll)
        .on_size_change((_size, cx) => { if (this.activeAt >= 0 && !this.drag?.live) { this.scroll.scroll_to_item(this.activeAt); cx.notify(); } })
        .on_window_mouse_move((e, cx) => this.move(e, cx))
        .on_window_mouse_up("left", (_e, cx) => this.release(cx))
        .children(rows))
      .child(h_flex().id("new-subject").flex_none().h(24).px(8).items_center().rounded(2).cursor_pointer()
        .font_family(MONO).text_size(11).text_color(C.phosDim).hover((s) => s.text_color(C.phos))
        .on_click(() => run("space.new")).child("+ NEW SUBJECT"))
      .children(this.glass());
    return this.monitor(screen, "SUBJECTS", two(list.length)).flex_1().min_h(0);
  }

  // The inky dancing blob and the spectrograph under it.
  respiration(working, blocked) {
    const mode = working > 0 ? "busy" : "calm";
    const fast = working > 0;
    const W = Math.max(60, Math.round(this.blobW / 10) * 10);
    const cx0 = W / 2, cy0 = (SCREEN_H - 18) / 2;
    const blobs = Array.from({ length: BLOBS }, (_, i) => {
      // Per-circle base numbers (drawn once); each mode derives its own loops from them.
      const b = draw(`blob-base:${i}`, () => ({
        s1: rint(30, 50), s2: rint(50, 70), s3: rint(30, 50), s4: rint(50, 70),
        dx: rint(10, 20), dy: rint(10, 20), ox: rint(-12, 12), oy: rint(-8, 8),
        pw: rint(1400, 3600), ph: rint(1400, 3600), pl: rint(1400, 3600), pt: rint(1400, 3600),
      }));
      const p = draw(`blob:${mode}:${W}:${i}`, () => {
        const k = fast ? 1 / 2.2 : 1, g = fast ? 1.6 : 1;
        const per = (v) => Math.max(300, Math.round(v * k));
        const dx = Math.round(b.dx * g), dy = Math.round(b.dy * g);
        const cx = cx0 + b.ox, cy = cy0 + b.oy;
        return {
          left: { from: Math.round(cx - dx - b.s1 / 2), to: Math.round(cx + dx - b.s2 / 2), period: per(b.pl), easing: "ease-in-out" },
          top: { from: Math.round(cy - dy - b.s3 / 2), to: Math.round(cy + dy - b.s4 / 2), period: per(b.pt), easing: "ease-in-out" },
          width: { from: b.s1, to: b.s2, period: per(b.pw), easing: "ease-in-out" },
          height: { from: b.s3, to: b.s4, period: per(b.ph), easing: "ease-in-out" },
        };
      });
      const max = Math.max(b.s2, b.s4);
      return div().absolute().left(p.left.from).top(p.top.from).w(b.s1).h(b.s3).bg(INK).rounded(max / 2)
        .loop("left", p.left).loop("top", p.top).loop("width", p.width).loop("height", p.height);
    });
    const bars = Array.from({ length: BARS }, (_, i) => {
      const b = draw(`bar:${i}`, () => ({ to: rint(4, 16), period: rint(300, 900) }));
      return div().flex_none().w(2).h(2).bg(INK).when(fast, (el) => el.loop("height", { from: 2, to: b.to, period: b.period, easing: "ease-in-out" }));
    });
    const screen = div().id("blob-screen").relative().flex_none().h(SCREEN_H).overflow_hidden().rounded(14).bg(C.ink)
      .on_size_change((size, cx) => { if (Math.abs(size.width - this.blobW) > 1) { this.blobW = size.width; cx.notify(); } })
      .children(blobs)
      .when(blocked > 0, (el) => el.child(div().absolute().left(0).top(Math.round(SCREEN_H * 0.6)).w_full().h(1).bg(C.red)
        .loop("opacity", { from: 0.1, to: 1, period: 260 })))
      .child(h_flex().absolute().left(0).bottom(0).w_full().h(18).items_end().justify_center().gap(1).children(bars))
      .children(this.glass());
    return this.monitor(screen, "RESPIRATION", `${working} ACTIVE`);
  }

  render() {
    let list = spaces();
    const p = this.pending;
    if (p) {
      const at = list.findIndex((s) => s.id === p.id);
      if (at === -1 || at === p.to) this.pending = null;
      else list = this.landed(list, p);
    }
    this.activeAt = list.findIndex((w) => w.active);
    const active = list[this.activeAt]?.id;
    if (!this.drag?.live && (active !== this.revealed || this.activeAt !== this.revealedAt)) {
      this.revealed = active;
      this.revealedAt = this.activeAt;
      if (this.activeAt >= 0) this.scroll.scroll_to_item(this.activeAt);
    }
    const all = agents();
    const working = all.filter((a) => a.status === "working").length;
    const blocked = all.filter((a) => a.status === "blocked").length;
    return v_flex().size_full().min_h(0).p(10).gap(10)
      .child(this.subjects(list))
      // VITALS (the console's key, ctrl-shift-i) shows or hides the transcript and respiration screens.
      .when(shared("vk.vitals") !== false, (el) => el.child(this.transcript()).child(this.respiration(working, blocked)));
  }
}
