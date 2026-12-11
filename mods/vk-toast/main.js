// Notifications for the `VoightKampff` layout (its root "toast": "vk-toast"): Herdr's own `toast`
// mod, unchanged but for one thing: Claude Code is named Nexus 6, as everywhere in this layout.
// Click to run its action (e.g. go to the agent) and dismiss it.

import { View, div, image } from "gpui-kit";
import { v_flex, h_flex } from "gpui-base";
import { props, closeOverlay, run, shared, theme } from "herdr";

// In this layout Claude Code goes by the replicant model the machine was built to find.
// Claude Code is a Nexus, numbered by its model: Fable 7, Opus 6, Sonnet 5, Haiku 4 (6 until the
// model is known). claude-restart publishes each terminal's model as shared "claude.models".
const NEXUS = [[/fable/i, 7], [/opus/i, 6], [/sonnet/i, 5], [/haiku/i, 4]];
const nexus = (terminal) => `Nexus ${NEXUS.find(([re]) => re.test((shared("claude.models") ?? {})[terminal] ?? ""))?.[1] ?? 6}`;
const alias = (s, terminal) => (typeof s === "string" ? s.replace(/claude code/gi, nexus(terminal)) : s);

const DOT = { error: "blocked", warning: "working", success: "done", info: "accent" };

export default class Toast extends View {
  render(cx) {
    const t = theme();
    const p = props() ?? {};
    const login = /^([a-z0-9][a-z0-9_.-]{0,31}) needs login; run hc machine login \1$/.exec(p.body ?? "");
    const command = login ? `hc machine login ${login[1]}` : null;
    const text = (value) => p.fitHeight
      ? div().child(value)
      : div().truncate().child(typeof value === "string" ? value.split("\n", 1)[0] : value);
    return h_flex()
      .id("toast")
      .when(p.fitHeight, (el) => el.w_full().min_h(70).flex_none().py(12))
      .when(!p.fitHeight, (el) => el.size_full())
      .px(18)
      .gap(12)
      .items_center()
      .bg(t.popover)
      .cursor_pointer()
      .hover((s) => s.bg(t.hover))
      .on_click(() => {
        if (p.action?.name) run(p.action.name, p.action.args ?? {});
        closeOverlay(p.overlay);
      })
      .child(p.icon ? image(p.icon).w(18).h(18).flex_none() : div().size(8).rounded(4).flex_none().bg(t[DOT[p.level] ?? "accent"]))
      .child(
        v_flex()
          .flex_1()
          .overflow_hidden()
          .child(text(login ? `${login[1]} needs a login: run` : alias(p.title, p.action?.args?.terminal) ?? "").font_semibold().text_size(13).text_color(t.foreground))
          .when(!login && Boolean(p.body), (el) => el.child(text(alias(p.body, p.action?.args?.terminal)).text_size(12).text_color(t.muted)))
          .when(Boolean(login), (el) => el.child(h_flex().gap(8).items_center()
            .child(div().flex_1().min_w(0).truncate().tooltip(command).text_size(12).text_color(t.muted).child(command))
            .child(div().id("toast-login-copy").flex_none().px(6).py(3).rounded(4).bg(t.raised)
              .text_size(12).text_color(t.foreground).cursor_pointer().hover(s => s.bg(t.hover))
              .on_click((_e, cx) => { cx.stop_propagation(); cx.write_to_clipboard(command); this.copied = true; cx.notify(); })
              .child(this.copied ? "Copied" : "Copy")))),
      );
  }
}
