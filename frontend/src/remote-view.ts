// Renders resolved remote sections: d-pad, rockers, number pad, button grids.
import { html, nothing, type TemplateResult } from "lit";
import type { ButtonView, SectionView } from "./api";
import { commandLabel, roleLabel } from "./strings";

export interface PressHandlers {
  press(button: ButtonView, ev: PointerEvent): void;
  release(button: ButtonView): void;
  learnMode: boolean;
  flash?: string | null;
}

export function icon(name: string): TemplateResult {
  return html`<ha-icon .icon=${name}></ha-icon>`;
}

function key(b: ButtonView): string {
  return b.action_id ? `a:${b.action_id}` : `${b.device_id}:${b.command}`;
}

function btn(b: ButtonView, h: PressHandlers, extra = "", content?: TemplateResult): TemplateResult {
  const missing = !b.action_id && !b.available;
  const cls = [
    "btn",
    extra,
    b.wide ? "wide" : "",
    missing ? (h.learnMode ? "learnable" : "missing") : "",
    b.command === "power" ? "power" : "",
    h.flash === key(b) ? "flash" : "",
  ].join(" ");
  const label = b.label || (b.command ? commandLabel(b.command) : "");
  const num = b.command && /^num_\d$/.test(b.command);
  return html`<button
    class=${cls}
    title=${label}
    aria-label=${label}
    aria-disabled=${missing && !h.learnMode ? "true" : "false"}
    @pointerdown=${(e: PointerEvent) => h.press(b, e)}
    @pointerup=${() => h.release(b)}
    @pointerleave=${() => h.release(b)}
    @pointercancel=${() => h.release(b)}
    @contextmenu=${(e: Event) => e.preventDefault()}
  >
    ${content ?? (num ? html`<span class="num">${label}</span>` : html`${icon(b.icon)}<span>${label}</span>`)}
  </button>`;
}

function find(buttons: ButtonView[], command: string): ButtonView | undefined {
  return buttons.find((b) => b.command === command);
}

function renderNavigation(s: SectionView, h: PressHandlers): TemplateResult {
  const cell = (c: string, cls = "") => {
    const b = find(s.buttons, c);
    return b ? btn(b, h, cls, icon(b.icon)) : html`<span></span>`;
  };
  const extras = s.buttons.filter((b) => !["up", "down", "left", "right", "ok"].includes(b.command ?? ""));
  return html`<div class="dpad">
      <span></span>${cell("up")}<span></span>
      ${cell("left")}${cell("ok", "ok")}${cell("right")}
      <span></span>${cell("down")}<span></span>
    </div>
    ${extras.length ? html`<div class="dpad-extra">${extras.map((b) => btn(b, h))}</div>` : nothing}`;
}

function rocker(s: SectionView, h: PressHandlers, upCmd: string, downCmd: string, label: string): TemplateResult | typeof nothing {
  const up = find(s.buttons, upCmd);
  const down = find(s.buttons, downCmd);
  if (!up && !down) return nothing;
  return html`<div class="rocker">
    ${up ? btn(up, h, "", icon(up.icon)) : nothing}
    <div class="label">${label}</div>
    ${down ? btn(down, h, "", icon(down.icon)) : nothing}
  </div>`;
}

const ROCKERS: Record<string, [string, string, string]> = {
  volume: ["volume_up", "volume_down", "VOL"],
  channels: ["channel_up", "channel_down", "CH"],
};

function rest(s: SectionView): ButtonView[] {
  const [up, down] = ROCKERS[s.role ?? ""] ?? ["", ""];
  return s.buttons.filter((b) => b.command !== up && b.command !== down);
}

function renderRocker(s: SectionView, h: PressHandlers): TemplateResult {
  const [up, down, label] = ROCKERS[s.role!];
  const others = rest(s);
  return html`<div class="rockers">
    ${rocker(s, h, up, down, label)}
    ${others.length ? html`<div class="grid two">${others.map((b) => btn(b, h))}</div>` : nothing}
  </div>`;
}

/** Volume and channels side by side, extra buttons between them. */
function renderVolumeChannels(vol: SectionView, ch: SectionView, h: PressHandlers): TemplateResult {
  const middle = [...rest(vol), ...rest(ch)];
  return html`<div class="section" data-section="volume">
    <div class="rockers">
      ${rocker(vol, h, ...ROCKERS.volume)}
      <div class="grid two">${middle.map((b) => btn(b, h))}</div>
      ${rocker(ch, h, ...ROCKERS.channels)}
    </div>
  </div>`;
}

const COMPACT = new Set(["power", "input", "actions"]);

/** Render sections, merging small leading ones (power, input, actions) into one row. */
export function renderSections(sections: SectionView[], h: PressHandlers): TemplateResult[] {
  const out: TemplateResult[] = [];
  let compact: ButtonView[] = [];
  const flush = () => {
    if (compact.length) out.push(html`<div class="section" data-section="quick"><div class="grid">${compact.map((b) => btn(b, h))}</div></div>`);
    compact = [];
  };
  const used = new Set<string>();
  for (const s of sections) {
    if (used.has(s.id)) continue;
    const role = s.kind === "actions" ? "actions" : s.role ?? "";
    if (s.kind !== "device" && COMPACT.has(role)) {
      compact.push(...s.buttons);
      continue;
    }
    flush();
    if (role === "volume" && s.kind !== "device") {
      const ch = sections.find((x) => x.role === "channels" && x.kind !== "device");
      if (ch && rocker(s, h, ...ROCKERS.volume) !== nothing && rocker(ch, h, ...ROCKERS.channels) !== nothing) {
        used.add(ch.id);
        out.push(renderVolumeChannels(s, ch, h));
        continue;
      }
    }
    out.push(renderSection(s, h));
  }
  flush();
  return out;
}

function renderNumbers(s: SectionView, h: PressHandlers): TemplateResult {
  const order = ["num_1", "num_2", "num_3", "num_4", "num_5", "num_6", "num_7", "num_8", "num_9", "", "num_0", ""];
  return html`<div class="grid">
    ${order.map((c) => {
      const b = c ? find(s.buttons, c) : undefined;
      return b ? btn(b, h) : html`<span></span>`;
    })}
  </div>`;
}

export function renderSection(s: SectionView, h: PressHandlers, showTitle = true): TemplateResult {
  const role = s.kind === "actions" ? "actions" : s.role;
  const title = s.title || (role ? roleLabel(role) : "");
  let body: TemplateResult;
  if (role === "navigation" && find(s.buttons, "up")) body = renderNavigation(s, h);
  else if ((role === "volume" && (find(s.buttons, "volume_up") || find(s.buttons, "volume_down"))) || role === "channels")
    body = renderRocker(s, h);
  else if (role === "numbers") body = renderNumbers(s, h);
  else body = html`<div class="grid">${s.buttons.map((b) => btn(b, h))}</div>`;
  return html`<div class="section" data-section=${s.id}>
    ${showTitle && title && role !== "power" ? html`<div class="section-title">${title}</div>` : nothing}
    ${body}
  </div>`;
}
