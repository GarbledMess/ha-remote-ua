// Renders resolved remote sections: d-pad, rockers, number pad, button grids.
import { html, nothing, type TemplateResult } from "lit";
import type { ButtonView, Hass, SectionView } from "./api";
import { commandLabel, roleLabel, stateLabel, t } from "./strings";
import { SLOP } from "./press";

export interface PressHandlers {
  /** Pointer went down on a button. Touch presses wait to see if it's a tap or a scroll. */
  down(button: ButtonView, ev: PointerEvent): void;
  move(ev: PointerEvent): void;
  /** Pointer lifted: a touch that hasn't moved counts as a tap. */
  up(ev: PointerEvent): void;
  /** The browser took the touch for scrolling, or the pointer left: never fire. */
  cancel(ev: PointerEvent): void;
  /** Keyboard activation (Enter/Space), which has no pointer events. */
  activate(button: ButtonView): void;
  learnMode: boolean;
  flash?: string | null;
  /** The target waiting for its second tap, if any. */
  confirming?: string | null;
  /** Live entity states, for the lights, plugs and entity controls. */
  states?: Hass["states"];
  /** Set the brightness (percent) of the room's lights or one light. */
  dim?(target: string, value: number): void;
}

export function icon(name: string): TemplateResult {
  return html`<ha-icon .icon=${name}></ha-icon>`;
}

function key(b: ButtonView): string {
  if (b.target) return `e:${b.target}`;
  return b.action_id ? `a:${b.action_id}` : `${b.device_id}:${b.command}`;
}

function btn(b: ButtonView, h: PressHandlers, extra = "", content?: TemplateResult): TemplateResult {
  const missing = !b.action_id && !b.target && !b.available;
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
    @pointerdown=${(e: PointerEvent) => h.down(b, e)}
    @pointermove=${(e: PointerEvent) => h.move(e)}
    @pointerup=${(e: PointerEvent) => h.up(e)}
    @pointerleave=${(e: PointerEvent) => h.cancel(e)}
    @pointercancel=${(e: PointerEvent) => h.cancel(e)}
    @click=${(e: MouseEvent) => { if (e.detail === 0) h.activate(b); }}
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
  return html`<div class="rockers ${others.length ? "with-side" : ""}">
    ${rocker(s, h, up, down, label)}
    ${others.length ? html`<div class="grid side">${others.map((b) => btn(b, h))}</div>` : nothing}
  </div>`;
}

/** Volume and channels side by side, extra buttons between them. */
function renderVolumeChannels(vol: SectionView, ch: SectionView, h: PressHandlers): TemplateResult {
  const middle = [...rest(vol), ...rest(ch)];
  return html`<div class="section" data-section=${vol.id}>
    <div class="rockers pair ${middle.length ? "" : "bare"}">
      ${rocker(vol, h, ...ROCKERS.volume)}
      ${middle.length ? html`<div class="grid ${middle.length === 1 ? "one" : "two"}">${middle.map((b) => btn(b, h))}</div>` : nothing}
      ${rocker(ch, h, ...ROCKERS.channels)}
    </div>
  </div>`;
}

const COMPACT = new Set(["power", "input", "actions"]);

/** Sections that belong together: the room's roles, or one device's own remote. */
function group(s: SectionView): string {
  return s.kind === "device" ? `device:${s.id.split(":")[0]}` : "room";
}

function roleOf(s: SectionView): string {
  return s.kind === "actions" ? "actions" : s.role ?? "";
}

/**
 * Render sections, merging small leading ones (power, input, actions) into one
 * row and putting volume and channels side by side, within the same remote.
 */
export function renderSections(sections: SectionView[], h: PressHandlers): TemplateResult[] {
  const out: TemplateResult[] = [];
  let compact: ButtonView[] = [];
  let compactGroup = "";
  const flush = () => {
    if (compact.length) out.push(html`<div class="section" data-section="quick"><div class="grid">${compact.map((b) => btn(b, h))}</div></div>`);
    compact = [];
  };
  const used = new Set<string>();
  for (const s of sections) {
    if (used.has(s.id)) continue;
    const role = roleOf(s);
    if (COMPACT.has(role)) {
      if (compactGroup !== group(s)) flush();
      compactGroup = group(s);
      compact.push(...s.buttons);
      continue;
    }
    flush();
    if (role === "volume") {
      const ch = sections.find((x) => x.role === "channels" && group(x) === group(s) && !used.has(x.id));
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

const ON_STATES = new Set(["on", "open", "opening", "unlocked", "playing", "heat", "cool", "heat_cool", "auto", "dry", "fan_only"]);

function brightnessPct(attrs: Record<string, unknown> | undefined): number | null {
  const b = attrs?.brightness;
  return typeof b === "number" ? Math.max(1, Math.round(b / 2.55)) : null;
}

interface Drag { id: number; x: number; y: number; from: number; value: number; active: boolean }
const drags = new WeakMap<HTMLElement, Drag>();

function levelAt(el: HTMLElement, clientX: number): number {
  const r = el.querySelector(".track")!.getBoundingClientRect();
  return Math.min(100, Math.max(1, Math.round(((clientX - r.left) / r.width) * 100)));
}

function showLevel(el: HTMLElement, value: number | null): void {
  el.style.setProperty("--level", `${value ?? 0}%`);
  el.querySelector(".pct")!.textContent = value === null ? "–" : `${value}%`;
  el.setAttribute("aria-valuenow", String(value ?? 0));
}

/**
 * A brightness slider that can't be set by a scroll. A mouse sets it straight
 * away. A finger only takes it once it has moved sideways further than SLOP
 * and more sideways than up or down; up and down is left to the page
 * (touch-action: pan-y), and the value is only sent when the finger lifts.
 */
function dimmer(target: string, value: number | null, h: PressHandlers, label: string): TemplateResult {
  const commit = (el: HTMLElement, v: number) => {
    showLevel(el, v);
    h.dim?.(target, v);
  };
  return html`<div class="dimmer" role="slider" tabindex="0" aria-label=${label} aria-valuemin="1" aria-valuemax="100"
    aria-valuenow=${value ?? 0} title=${label} style="--level:${value ?? 0}%"
    @pointerdown=${(e: PointerEvent) => {
      const el = e.currentTarget as HTMLElement;
      const d: Drag = { id: e.pointerId, x: e.clientX, y: e.clientY, from: value ?? 0, value: value ?? 0, active: e.pointerType === "mouse" };
      drags.set(el, d);
      if (d.active) {
        el.setPointerCapture?.(e.pointerId);
        d.value = levelAt(el, e.clientX);
        showLevel(el, d.value);
      }
    }}
    @pointermove=${(e: PointerEvent) => {
      const el = e.currentTarget as HTMLElement;
      const d = drags.get(el);
      if (!d || d.id !== e.pointerId) return;
      if (!d.active) {
        const dx = Math.abs(e.clientX - d.x);
        const dy = Math.abs(e.clientY - d.y);
        if (dy > SLOP && dy >= dx) { drags.delete(el); return; }
        if (dx <= SLOP || dx <= dy) return;
        d.active = true;
        el.setPointerCapture?.(e.pointerId);
      }
      d.value = levelAt(el, e.clientX);
      showLevel(el, d.value);
    }}
    @pointerup=${(e: PointerEvent) => {
      const el = e.currentTarget as HTMLElement;
      const d = drags.get(el);
      drags.delete(el);
      if (d?.active && d.id === e.pointerId) commit(el, d.value);
    }}
    @pointercancel=${(e: PointerEvent) => {
      const el = e.currentTarget as HTMLElement;
      const d = drags.get(el);
      drags.delete(el);
      if (d) showLevel(el, value);
    }}
    @keydown=${(e: KeyboardEvent) => {
      const step = { ArrowRight: 10, ArrowUp: 10, ArrowLeft: -10, ArrowDown: -10 }[e.key];
      if (!step) return;
      e.preventDefault();
      commit(e.currentTarget as HTMLElement, Math.min(100, Math.max(1, (value ?? 0) + step)));
    }}>
    ${icon("mdi:brightness-6")}
    <div class="track"><div class="fill"></div><div class="thumb"></div></div>
    <span class="pct">${value === null ? "–" : `${value}%`}</span>
  </div>`;
}

/** The room's lights, found from the Home Assistant area, as one switch and dimmer. */
function renderLights(s: SectionView, h: PressHandlers): TemplateResult {
  const ids = s.entity_ids ?? [];
  const states = ids.map((id) => h.states?.[id]);
  const on = states.filter((st) => st?.state === "on");
  const levels = on.map((st) => brightnessPct(st?.attributes)).filter((v): v is number => v !== null);
  const level = levels.length ? Math.round(levels.reduce((a, b) => a + b, 0) / levels.length) : null;
  const group: ButtonView = { target: "lights", icon: on.length ? "mdi:lightbulb-group" : "mdi:lightbulb-group-off-outline", label: t("lights.title") };
  const status = ids.length === 1
    ? (on.length ? t("lights.on") : t("lights.off"))
    : t("lights.count", { on: on.length, all: ids.length });
  return html`<div class="section lights" data-section=${s.id}>
    <div class="lights-row">
      ${btn(group, h, `lights-btn ${on.length ? "on" : ""}`, html`${icon(group.icon)}<span>${t("lights.title")}</span><span class="state">${status}</span>`)}
      ${dimmer("lights", level, h, t("lights.brightness"))}
    </div>
    ${ids.length > 1
      ? html`<div class="light-list">${ids.map((id, i) => {
          const st = states[i];
          const name = String(st?.attributes?.friendly_name ?? id);
          const lit = st?.state === "on";
          const b: ButtonView = { target: id, icon: lit ? "mdi:lightbulb-on" : "mdi:lightbulb-outline", label: name };
          return btn(b, h, `light-chip ${lit ? "on" : ""} ${st && st.state !== "unavailable" ? "" : "gone"}`, html`${icon(b.icon)}<span>${name}</span>`);
        })}</div>`
      : nothing}
  </div>`;
}

/**
 * The room's plugs. Turning one on takes a tap; turning one off cuts the power
 * to the TV or whatever is on it, so that takes a second tap.
 */
function renderPlugs(s: SectionView, h: PressHandlers): TemplateResult {
  return html`<div class="section" data-section=${s.id}>
    <div class="section-title">${s.title || t("plugs.title")}</div>
    <div class="grid">
      ${(s.controls ?? []).map((c) => {
        const st = h.states?.[c.entity_id];
        const name = String(st?.attributes?.friendly_name ?? c.name);
        const lit = st?.state === "on";
        const asking = lit && h.confirming === c.entity_id;
        const b: ButtonView = {
          target: c.entity_id, action: lit ? "turn_off" : "turn_on", confirm: lit, label: name,
          icon: String(st?.attributes?.icon ?? c.icon), available: !!st && st.state !== "unavailable",
        };
        const value = asking ? t("plugs.confirm") : st ? stateLabel(c.domain, st.state, st.attributes) : t("controls.missing");
        return btn(b, h, `control ${lit ? "on" : ""} ${asking ? "confirming" : ""} ${b.available ? "" : "gone"}`,
          html`${icon(b.icon)}<span>${name}</span>${value ? html`<span class="state">${value}</span>` : nothing}`);
      })}
    </div>
  </div>`;
}

/** Entities added to the room in the room setup. */
function renderEntities(s: SectionView, h: PressHandlers): TemplateResult {
  const controls = s.controls ?? [];
  return html`<div class="section" data-section=${s.id}>
    <div class="section-title">${s.title || t("controls.title")}</div>
    <div class="grid">
      ${controls.map((c) => {
        const st = h.states?.[c.entity_id];
        const value = st ? stateLabel(c.domain, st.state, st.attributes) : t("controls.missing");
        const name = String(st?.attributes?.friendly_name ?? c.name);
        const b: ButtonView = { target: c.entity_id, icon: String(st?.attributes?.icon ?? c.icon), label: name, available: c.actionable };
        const lit = st && ON_STATES.has(st.state);
        return btn(b, h, `control ${lit ? "on" : ""} ${c.actionable ? "" : "readonly"}`,
          html`${icon(b.icon)}<span>${name}</span>${value ? html`<span class="state">${value}</span>` : nothing}`);
      })}
    </div>
  </div>`;
}

export function renderSection(s: SectionView, h: PressHandlers, showTitle = true): TemplateResult {
  if (s.kind === "lights") return renderLights(s, h);
  if (s.kind === "plugs") return renderPlugs(s, h);
  if (s.kind === "entities") return renderEntities(s, h);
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
