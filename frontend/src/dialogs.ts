// Dialogs: add-device wizard, guided learning, paste, library search, auto-train.
import { LitElement, html, nothing, type TemplateResult } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import type {
  DeviceSetup, IRCodeData, RemoteApi, RoomView, SetSummary, Suggestion, Transmitter,
} from "./api";
import { cardStyles } from "./styles";
import { commandLabel, t, typeLabel } from "./strings";
import { icon } from "./remote-view";

function fire(el: HTMLElement, type: string, detail: unknown = {}): void {
  el.dispatchEvent(new CustomEvent(type, { detail, bubbles: true, composed: true }));
}

function errText(err: unknown): string {
  const e = err as { code?: string; message?: string };
  if (e?.code === "unauthorized") return t("error.not_allowed");
  return t("error.generic", { msg: e?.message ?? String(err) });
}

abstract class UaDialog extends LitElement {
  static styles = cardStyles;
  @property({ attribute: false }) api!: RemoteApi;
  @property({ attribute: false }) room!: RoomView;
  @property({ attribute: false }) transmitters: Transmitter[] = [];
  @state() protected error = "";

  protected close(changed = false): void {
    fire(this, "ua-dialog-closed", { changed });
  }

  protected receivers(): string[] {
    return this.room.setup?.receivers ?? [];
  }

  protected frame(title: string, body: TemplateResult): TemplateResult {
    return html`<div class="scrim" @click=${(e: Event) => e.target === e.currentTarget && this.close()}>
      <div class="dialog" role="dialog" aria-label=${title}>
        <h2>${title}</h2>
        ${this.error ? html`<div class="banner" style="background:rgba(219,68,55,.12)">${this.error}</div>` : nothing}
        ${body}
      </div>
    </div>`;
  }

  protected async guard(fn: () => Promise<void>): Promise<void> {
    this.error = "";
    try {
      await fn();
    } catch (err) {
      this.error = errText(err);
    }
  }
}

// ---------------------------------------------------------------- wizard

@customElement("ua-add-device")
export class UaAddDevice extends UaDialog {
  @property({ attribute: false }) suggestions: Suggestion[] = [];
  @state() private step: "basics" | "identify" | "results" | "done" = "basics";
  @state() private name = "";
  @state() private type = "tv";
  @state() private transmitter = "";
  @state() private entityId: string | null = null;
  @state() private deviceId = "";
  @state() private captured: IRCodeData[] = [];
  @state() private candidates: SetSummary[] = [];
  @state() private matchIndex = 0;
  @state() private tested: { heard: boolean | null } | null = null;
  @state() private query = "";
  @state() private busy = false;
  @state() private result = "";
  @state() private network = false;
  @state() private broadlinkDevice: string | null = null;
  private unsub?: () => Promise<void>;

  connectedCallback(): void {
    super.connectedCallback();
    const emitters = this.emitters();
    this.transmitter = this.room.setup?.transmitters[0] ?? emitters[0]?.entity_id ?? "";
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    void this.unsub?.();
  }

  private emitters(): Transmitter[] {
    return this.transmitters.filter((x) => x.role === "emitter");
  }

  private async createDevice(): Promise<void> {
    await this.guard(async () => {
      const name = this.name || typeLabel(this.type);
      if (this.entityId) {
        // Network device (Fire TV and other integrations): its buttons come
        // from the integration, nothing to identify or learn.
        const res = await this.api.createDevice(this.room.area_id, {
          name, device_type: this.type, backend: "network", entity_id: this.entityId,
        });
        this.deviceId = res.device_id;
        this.result = t("net.added", { count: res.commands, name });
        this.network = true;
        this.step = "done";
        fire(this, "ua-changed");
        return;
      }
      if (this.broadlinkDevice) {
        // Already learned on a Broadlink: bind those buttons, sent by name.
        const res = await this.api.createDevice(this.room.area_id, {
          name, device_type: this.type, backend: "broadlink", transmitter: this.transmitter,
          broadlink_device: this.broadlinkDevice, import_learned: true,
        });
        this.deviceId = res.device_id;
        this.result = t("found.added", { name, count: res.commands });
        this.step = "done";
        fire(this, "ua-changed");
        return;
      }
      const backend = this.transmitter.startsWith("infrared.") ? "infrared" : "broadlink";
      const res = await this.api.createDevice(this.room.area_id, {
        name,
        device_type: this.type,
        backend,
        transmitter: this.transmitter || null,
      });
      this.deviceId = res.device_id;
      this.step = "identify";
      fire(this, "ua-changed");
      await this.listen();
    });
  }

  private async listen(): Promise<void> {
    const receivers = this.receivers();
    if (!receivers.length) return;
    this.unsub = await this.api.capture(this.room.area_id, receivers, (ev) => {
      const last = this.captured[this.captured.length - 1];
      if (last && JSON.stringify(last.identity) === JSON.stringify(ev.code.identity) && ev.code.identity) return;
      this.captured = [...this.captured, ev.code];
    });
  }

  private async identify(): Promise<void> {
    this.busy = true;
    await this.guard(async () => {
      this.candidates = await this.api.identify(this.room.area_id, this.captured, this.query || null, this.type);
      this.matchIndex = 0;
      this.tested = null;
      this.step = "results";
    });
    this.busy = false;
  }

  private async search(): Promise<void> {
    this.busy = true;
    await this.guard(async () => {
      this.candidates = await this.api.search(this.query, this.type);
      this.matchIndex = 0;
      this.tested = null;
      this.step = "results";
    });
    this.busy = false;
  }

  private async test(): Promise<void> {
    const m = this.candidates[this.matchIndex];
    await this.guard(async () => {
      this.tested = await this.api.sendCandidate(this.deviceId, m.id, "power");
    });
  }

  private async bind(): Promise<void> {
    const m = this.candidates[this.matchIndex];
    await this.guard(async () => {
      const res = await this.api.bind(this.deviceId, m.id);
      this.result = t("wizard.bound", { count: res.bound.length, name: m.name, missing: res.missing.length });
      this.step = "done";
      fire(this, "ua-changed");
    });
  }

  private renderBasics(): TemplateResult {
    return html`
      ${this.suggestions.length
        ? html`<div class="note">${t("found.title")}</div>
            <div class="actions-row">
              ${this.suggestions.map((s) => {
                const on = s.kind === "broadlink"
                  ? this.broadlinkDevice === s.broadlink_device && this.transmitter === s.remote_entity
                  : this.entityId === s.entity_id;
                return html`<button class="chip ${on ? "on" : ""}"
                  @click=${() => {
                    if (on) { this.entityId = null; this.broadlinkDevice = null; return; }
                    this.name = s.name; this.type = s.type;
                    if (s.kind === "broadlink") {
                      this.entityId = null; this.broadlinkDevice = s.broadlink_device ?? null; this.transmitter = s.remote_entity ?? this.transmitter;
                    } else {
                      this.broadlinkDevice = null; this.entityId = s.entity_id;
                    }
                  }}>${s.name}${s.here || !s.area_name ? "" : ` (${s.area_name})`}</button>`;
              })}
            </div>`
        : nothing}
      <label class="field">${t("device.name")}
        <input .value=${this.name} placeholder=${typeLabel(this.type)} @input=${(e: InputEvent) => (this.name = (e.target as HTMLInputElement).value)} />
      </label>
      <label class="field">${t("device.type")}
        <select @change=${(e: Event) => (this.type = (e.target as HTMLSelectElement).value)}>
          ${["tv", "soundbar", "av_receiver", "streamer", "projector", "fan", "generic"].map(
            (k) => html`<option value=${k} ?selected=${k === this.type}>${typeLabel(k)}</option>`,
          )}
        </select>
      </label>
      ${this.entityId
        ? html`<div class="note">${icon("mdi:lan")} ${t("wizard.no_transmitter_needed")}</div>`
        : html`<label class="field">${t("device.transmitter")}
            <select @change=${(e: Event) => (this.transmitter = (e.target as HTMLSelectElement).value)}>
              ${this.emitters().map(
                (x) => html`<option value=${x.entity_id} ?selected=${x.entity_id === this.transmitter}>
                  ${x.name}${x.area_name ? ` (${x.area_name})` : ""}</option>`,
              )}
            </select>
          </label>`}
      <div class="actions-row">
        <button class="action" @click=${() => this.close()}>${t("wizard.cancel")}</button>
        <button class="action primary" ?disabled=${!this.transmitter && !this.entityId} @click=${this.createDevice}>${t("wizard.next")}</button>
      </div>`;
  }

  private renderIdentify(): TemplateResult {
    const receivers = this.receivers();
    const receiverName = this.transmitters.find((x) => x.entity_id === receivers[0])?.name ?? receivers[0];
    return html`
      ${receivers.length
        ? html`<div class="big-prompt">
            <div class="pulse">${icon("mdi:remote")}</div>
            ${this.captured.length
              ? t("wizard.press_more", { count: this.captured.length })
              : t("wizard.press_power", { receiver: receiverName })}
          </div>
          ${this.captured.map((c) => html`<div class="row"><span class="pill ok">${c.label ?? "raw"}</span></div>`)}`
        : html`<div class="note">${t("wizard.no_receiver")}</div>`}
      <label class="field">${t("wizard.brand")}
        <input .value=${this.query} @input=${(e: InputEvent) => (this.query = (e.target as HTMLInputElement).value)} />
      </label>
      <div class="actions-row">
        <button class="action" @click=${() => fire(this, "ua-open-learn", { deviceId: this.deviceId })}>${t("wizard.skip_learn")}</button>
        ${this.captured.length
          ? html`<button class="action primary" ?disabled=${this.busy} @click=${this.identify}>${t("wizard.next")}</button>`
          : html`<button class="action primary" ?disabled=${this.busy || !this.query} @click=${this.search}>${t("wizard.search")}</button>`}
      </div>`;
  }

  private renderResults(): TemplateResult {
    const m = this.candidates[this.matchIndex];
    if (!m) {
      return html`<div class="note">No matching code sets.</div>
        <div class="actions-row">
          <button class="action" @click=${() => (this.step = "identify")}>${t("wizard.back")}</button>
          <button class="action primary" @click=${() => fire(this, "ua-open-learn", { deviceId: this.deviceId })}>${t("codes.guided")}</button>
        </div>`;
    }
    return html`
      <div class="match best">
        <div><b>${m.matched !== undefined ? t("wizard.looks_like", { name: m.name, matched: m.matched, of: m.of ?? 0 }) : m.name}</b></div>
        <div class="sub note">${m.source} · ${m.licence}${m.buttons ? ` · ${m.buttons.length} buttons` : ""}</div>
      </div>
      ${this.tested
        ? html`<div class="note">${this.tested.heard === true ? t("wizard.heard") : this.tested.heard === false ? t("wizard.not_heard") : ""}</div>
            <div class="big-prompt">${t("wizard.did_it_work")}</div>
            <div class="actions-row">
              <button class="action" @click=${() => { this.matchIndex++; this.tested = null; }}>${t("wizard.no_next")}</button>
              <button class="action primary" @click=${this.bind}>${t("wizard.yes_bind")}</button>
            </div>`
        : html`<div class="actions-row">
            <button class="action" @click=${() => (this.step = "identify")}>${t("wizard.back")}</button>
            <button class="action" @click=${this.bind}>${t("wizard.yes_bind")}</button>
            <button class="action primary" @click=${this.test}>${t("wizard.test")}</button>
          </div>`}
      ${this.candidates.length > 1 ? html`<div class="note">${this.matchIndex + 1} / ${this.candidates.length}</div>` : nothing}`;
  }

  render(): TemplateResult {
    const body =
      this.step === "basics" ? this.renderBasics()
      : this.step === "identify" ? this.renderIdentify()
      : this.step === "results" ? this.renderResults()
      : html`<div class="big-prompt">${this.result}</div>
          <div class="actions-row">
            ${this.network
              ? html`<button class="action primary" @click=${() => this.close(true)}>${t("close")}</button>`
              : html`<button class="action" @click=${() => this.close(true)}>${t("close")}</button>
                <button class="action primary" @click=${() => fire(this, "ua-open-learn", { deviceId: this.deviceId })}>${t("codes.guided")}</button>`}
          </div>`;
    return this.frame(t("wizard.title"), body);
  }
}

// -------------------------------------------------------- guided learning

@customElement("ua-learn")
export class UaLearn extends UaDialog {
  @property({ attribute: false }) device!: DeviceSetup;
  @property({ attribute: false }) commands: string[] = [];
  @state() private index = 0;
  @state() private status: "waiting" | "captured" | "failed" = "waiting";
  @state() private lastLabel = "";
  private unsub?: () => Promise<void>;
  private learning = false;

  connectedCallback(): void {
    super.connectedCallback();
    void this.start();
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    void this.unsub?.();
  }

  private get usesBroadlink(): boolean {
    return (this.device.transmitter ?? "").startsWith("remote.") && !this.receivers().length;
  }

  private get current(): string | undefined {
    return this.commands[this.index];
  }

  private async start(): Promise<void> {
    if (this.usesBroadlink) {
      void this.learnBroadlink();
      return;
    }
    await this.guard(async () => {
      this.unsub = await this.api.capture(this.room.area_id, this.receivers(), (ev) => void this.onCode(ev.code));
    });
  }

  private async onCode(code: IRCodeData): Promise<void> {
    const command = this.current;
    if (!command || this.status === "captured") return;
    await this.guard(async () => {
      await this.api.storeCode(this.device.id, command, code);
      this.lastLabel = code.label ?? "raw code";
      this.status = "captured";
      fire(this, "ua-changed");
      setTimeout(() => this.advance(), 700);
    });
  }

  private async learnBroadlink(): Promise<void> {
    const command = this.current;
    if (!command || this.learning) return;
    this.learning = true;
    this.status = "waiting";
    try {
      await this.api.learnBroadlink(this.device.id, command);
      this.status = "captured";
      this.lastLabel = "Broadlink";
      fire(this, "ua-changed");
      this.learning = false;
      setTimeout(() => this.advance(), 700);
    } catch (err) {
      this.learning = false;
      this.status = "failed";
      this.error = errText(err);
    }
  }

  private advance(): void {
    this.index++;
    this.status = "waiting";
    this.error = "";
    if (this.usesBroadlink && this.current) void this.learnBroadlink();
  }

  render(): TemplateResult {
    const command = this.current;
    const pct = this.commands.length ? Math.round((this.index / this.commands.length) * 100) : 100;
    const body = command
      ? html`<div class="progress"><div style="width:${pct}%"></div></div>
          <div class="big-prompt">
            <div class="pulse">${icon("mdi:remote")}</div>
            ${this.status === "captured"
              ? t("learn.captured", { label: this.lastLabel })
              : this.usesBroadlink
                ? t("learn.broadlink_press", { button: commandLabel(command) })
                : t("learn.press", { button: commandLabel(command) })}
          </div>
          <div class="note" style="text-align:center">${this.index + 1} / ${this.commands.length}</div>
          <div class="actions-row">
            <button class="action" @click=${() => this.close(true)}>${t("close")}</button>
            ${this.status === "failed"
              ? html`<button class="action primary" @click=${() => void this.learnBroadlink()}>${t("learn.retry")}</button>`
              : nothing}
            <button class="action" @click=${() => this.advance()}>${t("learn.skip")}</button>
          </div>`
      : html`<div class="big-prompt">${t("learn.done")}</div>
          <div class="actions-row"><button class="action primary" @click=${() => this.close(true)}>${t("close")}</button></div>`;
    return this.frame(t("learn.title", { device: this.device.name }), body);
  }
}

// ------------------------------------------------------------------ paste

@customElement("ua-paste")
export class UaPaste extends UaDialog {
  @property({ attribute: false }) device!: DeviceSetup;
  @property() command = "";
  @state() private text = "";
  @state() private name = "";

  render(): TemplateResult {
    const needsName = !this.command;
    return this.frame(`${t("codes.paste")} · ${this.command ? commandLabel(this.command) : this.device.name}`, html`
      ${needsName
        ? html`<label class="field">Button name<input .value=${this.name} @input=${(e: InputEvent) => (this.name = (e.target as HTMLInputElement).value)} /></label>`
        : nothing}
      <label class="field">${t("codes.paste_hint")}
        <textarea .value=${this.text} @input=${(e: InputEvent) => (this.text = (e.target as HTMLTextAreaElement).value)}></textarea>
      </label>
      <div class="actions-row">
        <button class="action" @click=${() => this.close()}>${t("cancel")}</button>
        <button class="action primary" ?disabled=${!this.text || (needsName && !this.name)} @click=${() =>
          this.guard(async () => {
            const cmd = this.command || this.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "_");
            await this.api.pasteCode(this.device.id, cmd, this.text);
            this.close(true);
          })}>${t("save")}</button>
      </div>`);
  }
}

// ---------------------------------------------------------------- library

@customElement("ua-library")
export class UaLibrary extends UaDialog {
  @property({ attribute: false }) device!: DeviceSetup;
  @state() private query = "";
  @state() private results: SetSummary[] = [];
  @state() private busy = false;
  @state() private importText = "";

  render(): TemplateResult {
    return this.frame(`${t("codes.library")} · ${this.device.name}`, html`
      <label class="field">${t("wizard.brand")}
        <input .value=${this.query} @input=${(e: InputEvent) => (this.query = (e.target as HTMLInputElement).value)}
          @keydown=${(e: KeyboardEvent) => e.key === "Enter" && this.search()} />
      </label>
      <div class="actions-row">
        <button class="action primary" ?disabled=${this.busy} @click=${this.search}>${t("wizard.search")}</button>
      </div>
      <div class="list">
        ${this.results.map(
          (r) => html`<div class="row">
            <div class="grow">${r.name}<div class="sub">${r.source} · ${typeLabel(r.category)} · ${r.licence}</div></div>
            <button class="action" @click=${() => this.guard(async () => { await this.api.sendCandidate(this.device.id, r.id, "power"); })}>${t("wizard.test")}</button>
            <button class="action primary" @click=${() => this.guard(async () => { await this.api.bind(this.device.id, r.id); this.close(true); })}>${t("wizard.yes_bind")}</button>
          </div>`,
        )}
      </div>
      <details>
        <summary class="note">Import a Flipper .ir or HAIR wig file</summary>
        <textarea .value=${this.importText} @input=${(e: InputEvent) => (this.importText = (e.target as HTMLTextAreaElement).value)}></textarea>
        <div class="actions-row">
          <button class="action" ?disabled=${!this.importText} @click=${() => this.guard(async () => {
            const s = await this.api.importLibrary({ text: this.importText, name: this.device.name, category: this.device.type });
            this.results = [s, ...this.results];
            this.importText = "";
          })}>Import</button>
        </div>
      </details>
      <div class="actions-row"><button class="action" @click=${() => this.close()}>${t("close")}</button></div>`);
  }

  private async search(): Promise<void> {
    this.busy = true;
    await this.guard(async () => {
      this.results = await this.api.search(this.query, this.device.type);
    });
    this.busy = false;
  }
}

// ------------------------------------------------------------ auto-train

@customElement("ua-train")
export class UaTrain extends UaDialog {
  @property({ attribute: false }) device!: DeviceSetup;
  @state() private source = "";
  @state() private target = "";
  @state() private steps: { command: string; status: string }[] = [];
  @state() private running = false;
  private unsub?: () => Promise<void>;

  connectedCallback(): void {
    super.connectedCallback();
    this.source = this.device.transmitter ?? "";
    const receivers = this.transmitters.filter((x) => x.role === "receiver");
    this.target = receivers[0]?.entity_id ?? "";
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    void this.unsub?.();
  }

  private async start(): Promise<void> {
    const commands = Object.keys(this.device.commands);
    this.steps = commands.map((command) => ({ command, status: "waiting" }));
    this.running = true;
    await this.guard(async () => {
      this.unsub = await this.api.train(
        { device_id: this.device.id, commands, source: this.source, target: this.target },
        (ev) => {
          if (ev.type === "step") {
            this.steps = this.steps.map((s, i) => (i === ev.index ? { ...s, status: String(ev.status) } : s));
          } else if (ev.type === "done") {
            this.running = false;
            fire(this, "ua-changed");
          }
        },
      );
    });
  }

  render(): TemplateResult {
    const opts = (filter: (x: Transmitter) => boolean, value: string, set: (v: string) => void) => html`<select
      @change=${(e: Event) => set((e.target as HTMLSelectElement).value)}>
      ${this.transmitters.filter(filter).map((x) => html`<option value=${x.entity_id} ?selected=${x.entity_id === value}>${x.name}</option>`)}
    </select>`;
    return this.frame(`${t("train.title")} · ${this.device.name}`, html`
      <div class="note">Both devices must be in range of each other. Anything not heard is reported, never marked learned.</div>
      <label class="field">${t("train.from")}${opts((x) => x.role === "emitter", this.source, (v) => (this.source = v))}</label>
      <label class="field">${t("train.to")}${opts((x) => x.role === "receiver" || x.kind === "broadlink", this.target, (v) => (this.target = v))}</label>
      <div class="list">
        ${this.steps.map((s) => html`<div class="row"><div class="grow">${commandLabel(s.command)}</div>
          <span class="pill ${s.status === "learned" ? "ok" : s.status === "waiting" || s.status === "running" ? "" : "warn"}">${t(`train.${s.status}`) === `train.${s.status}` ? s.status : t(`train.${s.status}`)}</span></div>`)}
      </div>
      <div class="actions-row">
        <button class="action" @click=${() => this.close(true)}>${t("close")}</button>
        <button class="action primary" ?disabled=${this.running || !this.source || !this.target} @click=${this.start}>${t("train.start")}</button>
      </div>`);
  }
}
