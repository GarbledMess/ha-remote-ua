// Universal Remote card: one remote per room, with an in-card edit mode.
import { LitElement, html, nothing, type PropertyValues, type TemplateResult } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import {
  RemoteApi, type ButtonView, type Guess, type Hass, type Layout, type LayoutSection, type Overview,
  type RoomSummary, type RoomView, type Suggestion, type Transmitter,
} from "./api";
import { cardStyles } from "./styles";
import { icon, renderSections, type PressHandlers } from "./remote-view";
import { roleLabel, t } from "./strings";
import "./dialogs";
import "./setup-panel";
import "./panel";
import { PressTracker } from "./press";

const VERSION = "0.2.11";
const REPEAT_DELAY = 1000;
const REPEAT_EVERY = 300;
/** How long (ms) a button that needs a second tap waits for it. */
const CONFIRM_FOR = 4000;
const PIN_KEY = "remote_ua.pinned_room";

function readPin(): string | null {
  try {
    return window.localStorage.getItem(PIN_KEY);
  } catch {
    return null;
  }
}

function writePin(areaId: string | null): void {
  try {
    if (areaId) window.localStorage.setItem(PIN_KEY, areaId);
    else window.localStorage.removeItem(PIN_KEY);
  } catch {
    /* storage blocked: pinning is a convenience */
  }
}

const FIRETV_LATER_KEY = "remote_ua.firetv_later";

function readLater(): string[] {
  try {
    return JSON.parse(window.localStorage.getItem(FIRETV_LATER_KEY) ?? "[]") as string[];
  } catch {
    return [];
  }
}

function writeLater(ids: string[]): void {
  try {
    window.localStorage.setItem(FIRETV_LATER_KEY, JSON.stringify(ids));
  } catch {
    /* storage blocked: the banner just comes back */
  }
}

interface CardConfig { type: string; room?: string; title?: string }

type Dialog =
  | { kind: "add"; suggestions: Suggestion[] }
  | { kind: "learn"; deviceId: string; commands: string[] }
  | { kind: "paste"; deviceId: string; command: string }
  | { kind: "library"; deviceId: string }
  | { kind: "train"; deviceId: string };

@customElement("remote-ua-card")
export class RemoteUaCard extends LitElement {
  static styles = cardStyles;

  @property({ attribute: false }) hass?: Hass;
  @state() private config: CardConfig = { type: "custom:remote-ua-card" };
  @state() private overview?: Overview;
  @state() private room?: RoomView;
  @state() private areaId?: string;
  @state() private tab = "room";
  @state() private editing = false;
  @state() private editTab = "layout";
  @state() private learnMode = false;
  @state() private dialog: Dialog | null = null;
  @state() private transmitters: Transmitter[] = [];
  @state() private heard: { area_id: string; room: string; protocol: string } | null = null;
  @state() private toast = "";
  @state() private flash: string | null = null;
  /** A target that has been tapped once and needs a second tap. */
  @state() private confirming: string | null = null;
  @state() private draft: Layout | null = null;
  @state() private templateName = "";
  @state() private templateShared = false;
  @state() private guess?: Guess;
  @state() private pinned: string | null = readPin();
  @state() private denied = false;
  @state() private found: Suggestion[] | null = null;
  /** Fire TV pairing offered on the remote itself. */
  @state() private ftPair: { device: string; pin: string; shown: boolean; busy?: boolean; message?: string } | null = null;
  @state() private ftLater: string[] = readLater();

  private api?: RemoteApi;
  private unsubEvents?: () => Promise<void>;
  private repeatTimer?: number;
  /** Bumped whenever a hold ends, so a send still in flight doesn't restart it. */
  private repeatRun = 0;
  private toastTimer?: number;
  private confirmTimer?: number;
  private onVisible = () => {
    if (document.visibilityState === "visible") void this.refresh();
  };

  static getStubConfig(): Partial<CardConfig> {
    return {};
  }

  setConfig(config: CardConfig): void {
    this.config = { ...config };
  }

  getCardSize(): number {
    return 10;
  }

  getGridOptions(): Record<string, number> {
    return { columns: 12, min_columns: 6, rows: 10 };
  }

  connectedCallback(): void {
    super.connectedCallback();
    document.addEventListener("visibilitychange", this.onVisible);
    this.presses.attach();
    if (this.api) void this.subscribe();
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    document.removeEventListener("visibilitychange", this.onVisible);
    void this.unsubEvents?.();
    this.unsubEvents = undefined;
    this.presses.detach();
  }

  protected willUpdate(changed: PropertyValues): void {
    if (changed.has("hass") && this.hass) {
      if (!this.api) {
        this.api = new RemoteApi(this.hass);
        void this.refresh();
        void this.subscribe();
      } else {
        this.api.setHass(this.hass);
      }
    }
  }

  private async subscribe(): Promise<void> {
    if (!this.api || this.unsubEvents) return;
    try {
      this.unsubEvents = await this.api.subscribe((ev) => {
        if (ev.type === "changed" && (!ev.area_id || ev.area_id === this.areaId)) void this.loadRoom();
        if (ev.type === "remote_heard") this.heard = ev as unknown as { area_id: string; room: string; protocol: string };
      });
    } catch {
      /* the integration may not be loaded yet */
    }
  }

  private async refresh(): Promise<void> {
    if (!this.api) return;
    try {
      this.overview = await this.api.overview();
      this.denied = false;
    } catch (err) {
      // The integration refuses every call from users not allowed to use
      // the remote (integration options); say so instead of a spinner.
      if ((err as { code?: string }).code === "unauthorized") {
        this.denied = true;
        return;
      }
      this.showToast((err as Error).message);
      return;
    }
    const rooms = this.overview.rooms;
    const pinned = this.config.room ?? this.pinned ?? undefined;
    this.guess = undefined;
    if (!pinned) {
      try {
        // Re-guessed on every open and every return to the app; the user's
        // hold setting decides whether the guess replaces their pick.
        this.guess = await this.api.guess();
      } catch {
        /* detection is optional */
      }
    }
    const wanted = pinned ?? this.guess?.area_id ?? this.areaId ?? this.overview.user.last_room ?? rooms.find((r) => r.configured)?.area_id ?? rooms[0]?.area_id;
    this.areaId = rooms.some((r) => r.area_id === wanted) ? wanted : rooms[0]?.area_id;
    await this.loadRoom();
  }

  private async loadRoom(): Promise<void> {
    if (!this.api || !this.areaId) return;
    const room = await this.api.room(this.areaId);
    this.room = room;
    if (this.tab !== "room" && !room.devices.some((d) => d.id === this.tab)) this.tab = "room";
    if ((room.permissions.edit || room.permissions.learn) && !this.transmitters.length) {
      this.transmitters = await this.api.transmitters();
    }
    if (!room.permissions.edit && !room.permissions.learn) this.learnMode = false;
    this.found = null;
    if (room.permissions.edit) {
      try {
        this.found = await this.api.suggestions(room.area_id);
      } catch {
        /* optional */
      }
    }
  }

  private async addFound(s: Suggestion): Promise<void> {
    if (!this.api || !this.room) return;
    try {
      const res = s.kind === "broadlink"
        ? await this.api.createDevice(this.room.area_id, {
            name: s.name, device_type: s.type, backend: "broadlink",
            transmitter: s.remote_entity, broadlink_device: s.broadlink_device, import_learned: true,
          })
        : await this.api.createDevice(this.room.area_id, {
            name: s.name, device_type: s.type, backend: "network", entity_id: s.entity_id,
          });
      this.showToast(t("found.added", { name: s.name, count: res.commands }));
      await this.refresh();
    } catch (err) {
      this.showToast((err as Error).message);
    }
  }

  private renderFound(): TemplateResult {
    const found = this.found ?? [];
    return html`<div class="found">
      <h3>${t("found.title")}</h3>
      <div class="note">${t("found.note")}</div>
      <div class="list">
        ${found.map((s) => html`<div class="row" data-found=${s.kind === "broadlink" ? `${s.remote_entity}:${s.broadlink_device}` : s.entity_id}>
          ${icon(s.kind === "broadlink" ? "mdi:remote" : "mdi:lan")}
          <div class="grow">${s.name}
            <div class="note">${s.kind === "broadlink" ? t("found.learned", { count: s.learned ?? 0, remote: s.remote_entity ?? "" }) : t("found.network")}${s.here || !s.area_name ? "" : ` · ${t("found.in", { room: s.area_name })}`}</div>
          </div>
          <button class="action primary" @click=${() => this.addFound(s)}>${t("found.add")}</button>
        </div>`)}
      </div>
      <div class="actions-row"><button class="action" @click=${() => { this.editing = true; this.editTab = "devices"; void this.openAdd(); }}>${t("found.other")}</button></div>
    </div>`;
  }

  private async pickRoom(areaId: string): Promise<void> {
    this.areaId = areaId;
    this.tab = "room";
    this.draft = null;
    this.guess = undefined;
    await this.api?.updateUser({ last_room: areaId, manual: true });
    await this.loadRoom();
  }

  private showToast(msg: string): void {
    this.toast = msg;
    window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => (this.toast = ""), 3500);
  }

  // ---------------------------------------------------------------- press

  private handlers(): PressHandlers {
    return {
      learnMode: this.learnMode,
      flash: this.flash,
      states: this.hass?.states,
      confirming: this.confirming,
      dim: (target, value) => {
        if (!this.api || !this.room) return;
        void this.api.control(this.room.area_id, target, "brightness", value).catch((err) => this.showToast((err as Error).message));
      },
      down: (b, ev) => this.presses.down(b, ev),
      move: (ev) => this.presses.move(ev),
      up: (ev) => this.presses.up(ev),
      cancel: (ev) => this.presses.cancel(ev),
      activate: (b) => this.fire(b, undefined, false),
    };
  }

  private readonly presses = new PressTracker(this, {
    fire: (b, el, held, fromTouch) => this.fire(b, el, held, !fromTouch),
    stop: (el) => {
      this.stopRepeat();
      el.classList.remove("pressed");
    },
  });

  /** Run a button. With repeat, keep sending until the gesture ends. */
  private fire(b: ButtonView, el: HTMLElement | undefined, repeat: boolean, delayRepeat = true): void {
    if (!this.api || !this.room) return;
    if (b.target) {
      // A Home Assistant entity, or the room's lights: one press, never repeated.
      if (b.available === false) return;
      const confirmed = this.confirming === b.target;
      this.askConfirm(b.confirm && !confirmed ? b.target : null);
      if (b.confirm && !confirmed) return;
      void this.api.control(this.room.area_id, b.target, b.action).catch((err) => this.showToast((err as Error).message));
      navigator.vibrate?.(10);
      this.blink(el);
      return;
    }
    if (b.action_id) {
      void this.api.runAction(this.room.area_id, b.action_id).catch((err) => this.showToast((err as Error).message));
      this.blink(el);
      return;
    }
    if (!b.device_id || !b.command) return;
    if (this.learnMode) {
      this.dialog = { kind: "learn", deviceId: b.device_id, commands: [b.command] };
      return;
    }
    if (!b.available) return;
    const send = () =>
      this.api!.send(b.device_id!, b.command!).catch((err) => {
        this.stopRepeat();
        this.showToast((err as Error).message);
      });
    this.stopRepeat();
    const first = send();
    navigator.vibrate?.(10);
    if (!repeat || !el) {
      this.blink(el);
      return;
    }
    el.classList.add("pressed");
    // Send the next repeat only once the last one is done, so a slow device
    // (a Fire TV over ADB) never builds up a backlog that keeps going after
    // the finger lifts.
    const run = this.repeatRun;
    const after = (sent: Promise<unknown>, started: number, gap: number) =>
      void sent.then(() => {
        if (run !== this.repeatRun) return;
        const wait = Math.max(0, gap - (performance.now() - started));
        this.repeatTimer = window.setTimeout(() => after(send(), performance.now(), REPEAT_EVERY), wait);
      });
    after(first, performance.now(), delayRepeat ? REPEAT_DELAY : REPEAT_EVERY);
  }

  /** Wait a few seconds for the second tap on a target, or stop waiting. */
  private askConfirm(target: string | null): void {
    window.clearTimeout(this.confirmTimer);
    this.confirming = target;
    if (target) this.confirmTimer = window.setTimeout(() => (this.confirming = null), CONFIRM_FOR);
  }

  /** Show a short pressed state for a tap, which has no hold to show. */
  private blink(el: HTMLElement | undefined): void {
    if (!el) return;
    el.classList.add("pressed");
    window.setTimeout(() => {
      el.classList.remove("pressed");
    }, 150);
  }

  private stopRepeat(): void {
    this.repeatRun++;
    if (this.repeatTimer !== undefined) {
      window.clearTimeout(this.repeatTimer);
      this.repeatTimer = undefined;
    }
  }

  // --------------------------------------------------------------- layout

  private get layoutDraft(): Layout {
    return this.draft ?? structuredClone(this.room?.layout ?? { sections: [] });
  }

  private editSection(index: number, change: (s: LayoutSection, all: LayoutSection[]) => void): void {
    const draft = this.layoutDraft;
    change(draft.sections[index], draft.sections);
    this.draft = { sections: [...draft.sections] };
  }

  private sectionName(s: LayoutSection): string {
    if (s.actions) return roleLabel("actions");
    if (s.lights) return t("lights.title");
    if (s.plugs) return t("plugs.title");
    if (s.entities) return t("controls.title");
    if (s.role) return roleLabel(s.role);
    return this.room?.devices.find((d) => d.id === s.device_id)?.name ?? s.title ?? s.id;
  }

  private async saveLayout(): Promise<void> {
    if (!this.api || !this.room || !this.draft) return;
    await this.api.saveLayout(this.room.area_id, this.draft);
    this.draft = null;
    this.showToast(t("layout.saved"));
    await this.refresh();
  }

  private async saveDefaultLayout(): Promise<void> {
    if (!this.api || !this.room) return;
    try {
      await this.api.saveDefaultLayout(this.room.area_id, this.layoutDraft);
      this.draft = null;
      this.showToast(t("layout.saved_default"));
      await this.refresh();
    } catch (err) {
      this.showToast((err as Error).message);
    }
  }

  private async saveTemplate(): Promise<void> {
    if (!this.api || !this.room) return;
    try {
      const tpl = await this.api.saveTemplate({
        name: this.templateName,
        kind: this.room.template.kind === "room" ? "room" : "role",
        shared: this.templateShared,
        area_id: this.room.area_id,
        layout: this.layoutDraft,
      });
      await this.api.chooseTemplate(this.room.area_id, tpl.id);
      this.templateName = "";
      this.draft = null;
      await this.refresh();
    } catch (err) {
      this.showToast((err as Error).message);
    }
  }

  private renderLayoutEditor(): TemplateResult {
    const room = this.room!;
    const draft = this.layoutDraft;
    const templates = (this.overview?.templates ?? []).filter((x) => x.kind !== "room" || x.area_id === room.area_id);
    return html`
      <label class="field">${t("layout.template")}
        <select @change=${async (e: Event) => {
          await this.api!.chooseTemplate(room.area_id, (e.target as HTMLSelectElement).value);
          this.draft = null;
          await this.loadRoom();
        }}>
          ${templates.map((x) => html`<option value=${x.id} ?selected=${x.id === room.template.id}>${x.name}${x.owner === null ? "" : " (mine)"}</option>`)}
        </select>
      </label>
      <div class="note">${room.template.shared ? t("layout.following") : t("layout.mine")}</div>
      <div class="list">
        ${draft.sections.map((s, i) => html`<div class="row" data-layout-row=${s.id}>
          <div class="grow" style=${s.hidden ? "opacity:.45" : ""}>${this.sectionName(s)}${s.hidden ? html` <span class="pill">${t("layout.hidden")}</span>` : nothing}</div>
          <button class="icon-btn" title=${t("layout.up")} ?disabled=${i === 0} @click=${() => this.editSection(i, (_s, all) => all.splice(i - 1, 0, ...all.splice(i, 1)))}>${icon("mdi:arrow-up")}</button>
          <button class="icon-btn" title=${t("layout.down")} ?disabled=${i === draft.sections.length - 1} @click=${() => this.editSection(i, (_s, all) => all.splice(i + 1, 0, ...all.splice(i, 1)))}>${icon("mdi:arrow-down")}</button>
          <button class="icon-btn" title=${s.hidden ? t("layout.show") : t("layout.hide")} @click=${() => this.editSection(i, (sec) => (sec.hidden = !sec.hidden))}>${icon(s.hidden ? "mdi:eye-off" : "mdi:eye")}</button>
        </div>`)}
      </div>
      <div class="actions-row">
        <button class="action primary" ?disabled=${!this.draft} @click=${this.saveLayout}>${t("layout.save")}</button>
        ${room.permissions.edit ? html`<button class="action" @click=${this.saveDefaultLayout}>${t("layout.save_default")}</button>` : nothing}
      </div>
      <h3>${t("layout.save_template")}</h3>
      <label class="field">${t("device.name")}<input .value=${this.templateName} @input=${(e: InputEvent) => (this.templateName = (e.target as HTMLInputElement).value)} /></label>
      ${room.permissions.edit
        ? html`<label class="row"><input type="checkbox" style="width:auto" .checked=${this.templateShared} @change=${(e: Event) => (this.templateShared = (e.target as HTMLInputElement).checked)} />${t("layout.shared")}</label>`
        : nothing}
      <div class="actions-row"><button class="action" ?disabled=${!this.templateName} @click=${this.saveTemplate}>${t("save")}</button></div>
      ${this.renderMe()}`;
  }

  private async updateMe(data: Record<string, unknown>): Promise<void> {
    await this.api?.updateUser(data);
    this.overview = await this.api!.overview();
  }

  private renderMe(): TemplateResult {
    const user = this.overview!.user;
    const room = this.room!;
    const g = this.guess;
    const sensors = g?.area_sensors ?? [];
    return html`<h3>${t("me.title")}</h3>
      ${g?.room ? html`<div class="note">${t("me.now", { room: g.room, level: g.guess.level })}</div>` : nothing}
      <label class="field">${t("me.hold")}
        <select data-field="hold" @change=${(e: Event) => this.updateMe({ hold: (e.target as HTMLSelectElement).value })}>
          ${["guess_on_open", "guess_after", "sticky"].map((h) => html`<option value=${h} ?selected=${h === user.hold}>${t(`hold.${h}`)}</option>`)}
        </select></label>
      ${user.hold === "guess_after"
        ? html`<label class="field">${t("me.minutes")}<input type="number" min="1" .value=${String(user.hold_minutes)}
            @change=${(e: Event) => this.updateMe({ hold_minutes: Number((e.target as HTMLInputElement).value) || 10 })} /></label>`
        : nothing}
      ${sensors.length
        ? html`<label class="field">${t("me.sensor")}
            <select @change=${(e: Event) => this.updateMe({ area_entity: (e.target as HTMLSelectElement).value || null })}>
              <option value="">${t("me.sensor_auto")}</option>
              ${sensors.map((x) => html`<option value=${x} ?selected=${x === user.area_entity}>${x}</option>`)}
            </select></label>`
        : nothing}
      ${this.config.room
        ? nothing
        : html`<label class="row"><input type="checkbox" style="width:auto" .checked=${this.pinned === room.area_id}
              @change=${(e: Event) => {
                this.pinned = (e.target as HTMLInputElement).checked ? room.area_id : null;
                writePin(this.pinned);
              }} />${t("me.pin", { room: room.name ?? "" })}</label>
            <div class="note">${t("me.pin_note")}</div>`}`;
  }

  // ---------------------------------------------------------------- render

  private renderHeader(): TemplateResult {
    const rooms = this.overview?.rooms ?? [];
    const room = this.room;
    // Rooms with a remote, or something one could drive, plus the current
    // one; areas with nothing remote-related wait under "More rooms".
    const isShown = (r: RoomSummary) => r.configured || r.candidates || r.area_id === this.areaId;
    const shown = rooms.filter(isShown);
    const more = rooms.filter((r) => !isShown(r));
    const canSetup = room && (room.permissions.edit || room.permissions.learn);
    return html`<div class="header">
      ${this.config.room || this.pinned
        ? html`<div class="grow" style="flex:1;font-size:16px">${this.config.title ?? room?.name ?? ""}${this.pinned && !this.config.room ? html` ${icon("mdi:pin")}` : nothing}</div>`
        : html`<div class="rooms ${this.guess?.prominent ? "prominent" : ""}" role="tablist" aria-label=${t("room.pick")}>
            ${shown.map((r) => html`<button class="chip ${r.area_id === this.areaId ? "on" : ""} ${r.configured ? "" : "dim"}"
              role="tab" aria-selected=${r.area_id === this.areaId} title=${r.name} @click=${() => this.pickRoom(r.area_id)}>${this.guess?.applied && r.area_id === this.areaId ? icon("mdi:map-marker") : nothing}${r.name}</button>`)}
            ${more.length
              ? html`<select class="chip more" aria-label=${t("rooms.more")} @change=${(e: Event) => {
                  const v = (e.target as HTMLSelectElement).value;
                  if (v) void this.pickRoom(v);
                }}>
                  <option value="" selected>${t("rooms.more")}</option>
                  ${more.map((r) => html`<option value=${r.area_id}>${r.name}</option>`)}
                </select>`
              : nothing}
          </div>`}
      ${canSetup && room?.permissions.learn
        ? html`<button class="icon-btn ${this.learnMode ? "on" : ""}" title="Learn mode" aria-pressed=${this.learnMode}
            @click=${() => (this.learnMode = !this.learnMode)}>${icon("mdi:school")}</button>`
        : nothing}
      <button class="icon-btn ${this.editing ? "on" : ""}" title=${this.editing ? t("edit.done") : t("edit.open")}
        aria-pressed=${this.editing} @click=${() => { this.editing = !this.editing; this.draft = null; }}>${icon(this.editing ? "mdi:check" : "mdi:pencil")}</button>
    </div>`;
  }

  private renderRemote(): TemplateResult {
    const room = this.room!;
    const h = this.handlers();
    if (!room.devices.length && !room.actions.length) {
      // No remote set up yet; the room's lights, plugs and entity controls still work.
      const found = this.found?.length ? this.renderFound() : nothing;
      if (room.sections.length) return html`${renderSections(room.sections, h)}${found}`;
      if (found !== nothing) return found;
      return html`<div class="empty">${room.permissions.edit ? t("room.empty_can_edit") : t("room.empty")}</div>`;
    }
    const tabs = html`<div class="tabs">
      <button class="tab ${this.tab === "room" ? "on" : ""}" @click=${() => (this.tab = "room")}>${icon("mdi:sofa")}${t("tab.room")}</button>
      ${room.devices.map((d) => html`<button class="tab ${this.tab === d.id ? "on" : ""}" @click=${() => (this.tab = d.id)}>${icon(d.icon)}${d.name}</button>`)}
    </div>`;
    const sections = this.tab === "room" ? room.sections : room.devices.find((d) => d.id === this.tab)?.remote ?? [];
    return html`${tabs}${this.tab === "room" ? this.renderFocus() : nothing}${renderSections(sections, h)}`;
  }

  /** Which device the arrows, OK, Back, Menu and play/pause go to (all together). */
  private renderFocus(): TemplateResult | typeof nothing {
    const room = this.room!;
    const focus = room.focus;
    if (!focus || focus.options.length < 2) return nothing;
    return html`<div class="focus" role="radiogroup" aria-label=${t("focus.label")}>
      <span class="focus-label">${t("focus.label")}</span>
      ${focus.options.map((id) => {
        const d = room.devices.find((x) => x.id === id);
        const on = id === focus.device_id;
        return html`<button class="chip ${on ? "on" : ""}" role="radio" aria-checked=${on}
          @click=${async () => {
            if (on || !this.api) return;
            await this.api.setFocus(room.area_id, id);
            await this.loadRoom();
          }}>${icon(d?.icon ?? "mdi:television")}${d?.name ?? id}</button>`;
      })}
    </div>`;
  }

  private renderEdit(): TemplateResult {
    const room = this.room!;
    const tabs: [string, string, boolean][] = [
      ["layout", t("edit.layout"), true],
      ["devices", t("edit.devices"), room.permissions.edit || room.permissions.learn],
      ["room", t("edit.room"), room.permissions.edit],
      ["import", t("edit.import"), room.permissions.admin],
    ];
    const deviceCommands = Object.fromEntries(Object.entries(this.overview?.device_types ?? {}).map(([k, v]) => [k, v.commands]));
    return html`<div class="panel">
      ${this.found?.length && (room.devices.length || room.actions.length) ? this.renderFound() : nothing}
      <div class="tabs">${tabs.filter(([, , ok]) => ok).map(([k, label]) => html`<button class="tab ${this.editTab === k ? "on" : ""}" @click=${() => (this.editTab = k)}>${label}</button>`)}</div>
      ${this.editTab === "layout" ? this.renderLayoutEditor() : nothing}
      ${this.editTab === "devices"
        ? html`<ua-devices-panel .api=${this.api} .room=${room} .transmitters=${this.transmitters} .deviceCommands=${deviceCommands}></ua-devices-panel>`
        : nothing}
      ${this.editTab === "room"
        ? html`<ua-room-panel .api=${this.api} .hass=${this.hass} .room=${room} .transmitters=${this.transmitters} .templates=${this.overview?.templates ?? []}></ua-room-panel>`
        : nothing}
      ${this.editTab === "import" ? html`<ua-import-panel .api=${this.api} .room=${room}></ua-import-panel>` : nothing}
    </div>`;
  }

  private renderDialog(): TemplateResult | typeof nothing {
    const d = this.dialog;
    const room = this.room;
    if (!d || !room) return nothing;
    const device = "deviceId" in d ? room.setup?.devices.find((x) => x.id === d.deviceId) : undefined;
    const common = { api: this.api, room, transmitters: this.transmitters };
    switch (d.kind) {
      case "add":
        return html`<ua-add-device .api=${common.api} .room=${room} .transmitters=${this.transmitters} .suggestions=${d.suggestions}></ua-add-device>`;
      case "learn":
        return device ? html`<ua-learn .api=${common.api} .room=${room} .transmitters=${this.transmitters} .device=${device} .commands=${d.commands}></ua-learn>` : nothing;
      case "paste":
        return device ? html`<ua-paste .api=${common.api} .room=${room} .device=${device} .command=${d.command}></ua-paste>` : nothing;
      case "library":
        return device ? html`<ua-library .api=${common.api} .room=${room} .device=${device}></ua-library>` : nothing;
      case "train":
        return device ? html`<ua-train .api=${common.api} .room=${room} .transmitters=${this.transmitters} .device=${device}></ua-train>` : nothing;
    }
  }

  private async openAdd(): Promise<void> {
    if (!this.api || !this.room) return;
    let suggestions: Suggestion[] = [];
    try {
      suggestions = await this.api.suggestions(this.room.area_id);
    } catch {
      /* optional */
    }
    this.dialog = { kind: "add", suggestions };
  }

  private missingFor(deviceId: string): string[] {
    return this.room?.devices.find((d) => d.id === deviceId)?.missing ?? [];
  }

  /** Offer the Fire TV PIN pairing right on the remote, not only in its setup. */
  private renderFireTvBanner(): TemplateResult | typeof nothing {
    const d = this.room?.devices.find((x) => x.firetv_pair && (!this.ftLater.includes(x.id) || this.ftPair?.device === x.id));
    if (!d || !this.api) return nothing;
    const p = this.ftPair?.device === d.id ? this.ftPair : null;
    const showPin = async () => {
      this.ftPair = { device: d.id, pin: "", shown: false, busy: true };
      try {
        await this.api!.firetvPin(d.id);
        this.ftPair = { device: d.id, pin: "", shown: true };
      } catch (err) {
        this.ftPair = { device: d.id, pin: "", shown: false, message: (err as Error).message };
      }
    };
    const pair = async () => {
      if (!p) return;
      this.ftPair = { ...p, busy: true };
      try {
        await this.api!.firetvPair(d.id, p.pin.trim());
        this.ftPair = null;
        this.showToast(t("firetv.paired"));
        await this.loadRoom();
      } catch (err) {
        this.ftPair = { ...p, busy: false, message: (err as Error).message };
      }
    };
    const later = () => {
      this.ftLater = [...this.ftLater.filter((x) => x !== d.id), d.id];
      writeLater(this.ftLater);
      this.ftPair = null;
    };
    return html`<div class="banner firetv" data-firetv-banner>
      ${icon("mdi:television-play")}
      <div class="grow">
        <div>${t("firetv.banner", { name: d.name })}</div>
        ${p?.shown
          ? html`<div class="actions-row">
              <label class="field" style="margin:0">${t("firetv.pin")}
                <input inputmode="numeric" autocomplete="one-time-code" .value=${p.pin}
                  @input=${(e: InputEvent) => (this.ftPair = { ...p, pin: (e.target as HTMLInputElement).value })}
                  @keydown=${(e: KeyboardEvent) => { if (e.key === "Enter" && p.pin.trim()) void pair(); }} /></label>
              <button class="action primary" ?disabled=${!p.pin.trim() || p.busy} @click=${pair}>${t("firetv.pair")}</button>
              <button class="action" @click=${() => (this.ftPair = null)}>${t("cancel")}</button>
            </div>`
          : html`<div class="actions-row">
              <button class="action primary" ?disabled=${p?.busy} @click=${showPin}>${t("firetv.show_pin")}</button>
              <button class="action" @click=${later}>${t("heard.dismiss")}</button>
            </div>`}
        ${p?.message ? html`<div class="note">${p.message}</div>` : nothing}
      </div>
    </div>`;
  }

  render(): TemplateResult {
    if (this.denied) {
      return html`<ha-card><div class="empty denied">${icon("mdi:lock")}<div>${t("access.denied")}</div></div></ha-card>`;
    }
    if (!this.room) return html`<ha-card><div class="empty">…</div></ha-card>`;
    return html`<ha-card
      @ua-changed=${() => void this.loadRoom()}
      @ua-dialog-closed=${(e: CustomEvent) => { this.dialog = null; if (e.detail?.changed) void this.loadRoom(); }}
      @ua-open-add=${() => void this.openAdd()}
      @ua-open-learn=${(e: CustomEvent) => (this.dialog = { kind: "learn", deviceId: e.detail.deviceId, commands: e.detail.commands ?? this.missingFor(e.detail.deviceId) })}
      @ua-open-paste=${(e: CustomEvent) => (this.dialog = { kind: "paste", deviceId: e.detail.deviceId, command: e.detail.command })}
      @ua-open-library=${(e: CustomEvent) => (this.dialog = { kind: "library", deviceId: e.detail.deviceId })}
      @ua-open-train=${(e: CustomEvent) => (this.dialog = { kind: "train", deviceId: e.detail.deviceId })}
    >
      ${this.guess?.prominent && !this.pinned && !this.config.room
        ? html`<div class="banner unsure">${icon("mdi:map-marker-question")}<span class="grow">${t("guess.unsure")}</span></div>
          ${this.guess.area_sensors.length && !this.guess.signals.bermuda_entity
            ? html`<label class="field phone">${t("guess.phone")}
                <select @change=${async (e: Event) => {
                  const v = (e.target as HTMLSelectElement).value;
                  if (!v) return;
                  await this.updateMe({ area_entity: v });
                  await this.refresh();
                }}>
                  <option value="">${t("guess.phone_none")}</option>
                  ${this.guess.area_sensors.map((x) => html`<option value=${x}>${this.hass?.states?.[x]?.attributes?.friendly_name ?? x}</option>`)}
                </select></label>`
            : nothing}`
        : nothing}
      ${this.renderHeader()}
      ${this.heard
        ? html`<div class="banner"><span class="grow">${t("heard.banner", { room: this.heard.room, protocol: this.heard.protocol })}</span>
            <button class="action primary" @click=${async () => { await this.pickRoom(this.heard!.area_id); this.heard = null; this.editing = true; void this.openAdd(); }}>${t("heard.setup")}</button>
            <button class="action" @click=${() => (this.heard = null)}>${t("heard.dismiss")}</button></div>`
        : nothing}
      ${this.editing ? nothing : this.renderFireTvBanner()}
      ${this.renderRemote()}
      ${this.editing ? this.renderEdit() : nothing}
      ${this.toast ? html`<div class="toast" role="status">${this.toast}</div>` : nothing}
      ${this.renderDialog()}
    </ha-card>`;
  }
}

declare global {
  interface Window {
    customCards?: { type: string; name: string; description: string; preview?: boolean }[];
  }
  interface HTMLElementTagNameMap {
    "remote-ua-card": RemoteUaCard;
  }
}

window.customCards = window.customCards ?? [];
if (!window.customCards.some((c) => c.type === "remote-ua-card")) {
  window.customCards.push({
    type: "remote-ua-card",
    name: "Universal Remote",
    description: "A remote for the room you are in.",
    preview: false,
  });
}
console.info(`%c REMOTE-UA-CARD %c ${VERSION} `, "background:#03a9f4;color:#fff", "");
