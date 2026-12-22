// Edit mode: devices and codes, room setup, permissions, migration import.
import { LitElement, html, nothing, type TemplateResult } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import type { CommandEntry, DeviceSetup, Hass, MigrationPreview, RemoteApi, RoomAction, RoomView, TemplateInfo, Transmitter } from "./api";
import { cardStyles } from "./styles";
import { commandLabel, roleLabel, t, typeLabel } from "./strings";
import { icon } from "./remote-view";

function fire(el: HTMLElement, type: string, detail: unknown = {}): void {
  el.dispatchEvent(new CustomEvent(type, { detail, bubbles: true, composed: true }));
}

const ROLES = ["power", "input", "navigation", "volume", "channels", "playback", "menu", "numbers", "apps"];

@customElement("ua-devices-panel")
export class UaDevicesPanel extends LitElement {
  static styles = cardStyles;
  @property({ attribute: false }) api!: RemoteApi;
  @property({ attribute: false }) room!: RoomView;
  @property({ attribute: false }) transmitters: Transmitter[] = [];
  @property({ attribute: false }) deviceCommands: Record<string, string[]> = {};
  @state() private open: string | null = null;
  @state() private editing: { device: string; command: string; value: string } | null = null;
  /** Fire TV pairing: the device, whether the PIN is showing, what was typed. */
  @state() private pairing: { device: string; pin: string; shown: boolean; message?: string } | null = null;
  /** Learning fast keys: which device, which key, and how each went. */
  @state() private fast: { device: string; index: number; results: Record<string, boolean>; stopped: boolean; error?: string } | null = null;

  private allCommands(d: DeviceSetup): string[] {
    const base = this.deviceCommands[d.type] ?? [];
    const out = [...base];
    for (const c of [...d.extra_commands, ...Object.keys(d.commands)]) if (!out.includes(c)) out.push(c);
    // Apps last, in the order they were picked.
    return [...out.filter((c) => !c.startsWith("app_")), ...out.filter((c) => c.startsWith("app_"))];
  }

  private sourceLabel(source: string): string {
    return ({ broadlink_named: "Broadlink", migrated: "imported", library: "library", captured: "captured", pasted: "pasted", trained: "trained", network: "network" } as Record<string, string>)[source] ?? source;
  }

  private entryDetail(e: CommandEntry): string {
    const a = e.action;
    if (!a) return e.label ?? "";
    if (a.kind === "remote" || a.kind === "adb") return a.command ?? "";
    if (a.kind === "service") return `${a.service}${a.data?.source ? ` · ${a.data.source}` : ""}`;
    if (a.kind === "remote_on") return "remote.turn_on";
    if (a.kind === "remote_off") return "remote.turn_off";
    return a.kind;
  }

  private async saveNetwork(d: DeviceSetup): Promise<void> {
    const ed = this.editing;
    if (!ed) return;
    const value = ed.value.trim();
    const action = d.remote_entity && !value.startsWith("media_player.")
      ? { kind: "remote", command: value }
      : { kind: "service", service: value };
    await this.api.setNetworkCommand(d.id, ed.command, action);
    this.editing = null;
    fire(this, "ua-changed");
  }

  private renderNetwork(d: DeviceSetup, commands: string[]): TemplateResult {
    const perms = this.room.permissions;
    const target = d.remote_entity ?? d.media_entity ?? d.entity_id ?? "";
    const apps = new Set(d.apps ?? []);
    return html`
      ${perms.edit
        ? html`<div class="actions-row">
            <button class="action" @click=${() => this.updateDevice(d, { refresh: true })}>${icon("mdi:refresh")} ${t("net.refresh")}</button>
          </div>
          ${d.app_sources?.length
            ? html`<div class="note">${t("net.apps")}</div>
              <div class="actions-row" data-apps>
                ${d.app_sources.map((a) => html`<button class="chip ${apps.has(a) ? "on" : ""}" @click=${() => {
                  const next = d.app_sources!.filter((x) => (x === a ? !apps.has(a) : apps.has(x)));
                  void this.updateDevice(d, { apps: next });
                }}>${d.app_icons?.[a] ? icon(d.app_icons[a]) : nothing}${d.app_names?.[a] ?? a}</button>`)}
              </div>`
            : nothing}`
        : nothing}
      ${d.firetv?.available ? this.renderFireTv(d) : nothing}
      ${d.fast_commands?.length && !d.firetv?.paired ? this.renderFastKeys(d) : nothing}
      <div>
        ${commands.map((c) => {
          const e = d.commands[c];
          const editing = this.editing?.device === d.id && this.editing.command === c;
          return html`<div class="row" data-command=${c}>
            <div class="grow">${e?.label ?? commandLabel(c)}<div class="sub">${e ? `${this.sourceLabel(e.source)}${e.custom ? " (set by hand)" : ""} · ${this.entryDetail(e)}` : t("net.not_mapped")}</div></div>
            ${perms.learn && !editing
              ? html`<button class="action" @click=${() => (this.editing = { device: d.id, command: c, value: e?.action?.command ?? e?.action?.service ?? "" })}>${t("net.set")}</button>
                ${e ? html`<button class="action danger" @click=${() => this.clear(d, c)}>${t("codes.clear")}</button>` : nothing}`
              : nothing}
          </div>
          ${editing
            ? html`<div class="row">
                <label class="field grow" style="margin:0">${t("net.command", { entity: target })}
                  <input .value=${this.editing!.value} placeholder=${d.remote_entity ? "input keyevent 3" : "media_player.toggle"}
                    @input=${(ev: InputEvent) => (this.editing = { ...this.editing!, value: (ev.target as HTMLInputElement).value })} /></label>
                <button class="action" @click=${() => (this.editing = null)}>${t("cancel")}</button>
                <button class="action primary" ?disabled=${!this.editing!.value.trim()} @click=${() => this.saveNetwork(d)}>${t("save")}</button>
              </div>`
            : nothing}`;
        })}
      </div>
      ${perms.edit ? html`<div class="actions-row"><button class="action danger" @click=${() => this.removeDevice(d)}>${t("device.delete")}</button></div>` : nothing}`;
  }

  private renderFireTv(d: DeviceSetup): TemplateResult {
    const ft = d.firetv!;
    const p = this.pairing?.device === d.id ? this.pairing : null;
    const canPair = this.room.permissions.learn;
    const pair = async () => {
      try {
        await this.api.firetvPair(d.id, p!.pin);
        this.pairing = { ...p!, shown: false, message: t("firetv.paired") };
        fire(this, "ua-changed");
      } catch (err) {
        this.pairing = { ...p!, message: (err as Error).message };
      }
    };
    return html`<div class="fast-keys" data-firetv>
      <div class="note"><b>${t("firetv.title")}</b> · ${ft.paired && !ft.refused ? t("firetv.on") : ft.refused ? t("firetv.refused") : t("firetv.off")}</div>
      ${p?.shown
        ? html`<div class="actions-row">
            <label class="field" style="margin:0">${t("firetv.pin")}
              <input inputmode="numeric" autocomplete="one-time-code" .value=${p.pin}
                @input=${(e: InputEvent) => (this.pairing = { ...p, pin: (e.target as HTMLInputElement).value })}
                @keydown=${(e: KeyboardEvent) => { if (e.key === "Enter" && p.pin.trim()) void pair(); }} /></label>
            <button class="action primary" ?disabled=${!p.pin.trim()} @click=${pair}>${t("firetv.pair")}</button>
            <button class="action" @click=${() => (this.pairing = null)}>${t("cancel")}</button>
          </div>`
        : canPair
          ? html`<div class="actions-row">
              ${!ft.paired || ft.refused
                ? html`<button class="action primary" @click=${async () => {
                    try {
                      await this.api.firetvPin(d.id);
                      this.pairing = { device: d.id, pin: "", shown: true };
                    } catch (err) {
                      this.pairing = { device: d.id, pin: "", shown: false, message: (err as Error).message };
                    }
                  }}>${icon("mdi:television-play")} ${t("firetv.show_pin")}</button>`
                : html`<button class="action" @click=${async () => { await this.api.firetvUnpair(d.id); this.pairing = null; fire(this, "ua-changed"); }}>${t("firetv.unpair")}</button>`}
            </div>`
          : nothing}
      ${p?.message ? html`<div class="note">${p.message}</div>` : nothing}
    </div>`;
  }

  private renderFastKeys(d: DeviceSetup): TemplateResult {
    const learned = d.fast_keys ?? [];
    const f = this.fast?.device === d.id ? this.fast : null;
    const keys = d.fast_commands!;
    const current = f && f.index < keys.length && !f.stopped ? keys[f.index] : null;
    return html`<div class="fast-keys" data-fast-keys>
      <div class="note"><b>${t("fast.title")}</b> · ${learned.length
        ? t("fast.some", { keys: learned.map((c) => commandLabel(c)).join(", ") })
        : d.firetv?.available ? t("fast.or") : t("fast.none")}</div>
      ${f
        ? html`<div class="actions-row fast-progress">
            ${keys.map((c, i) => html`<span class="chip ${f.results[c] === true ? "on" : f.results[c] === false ? "missed" : i === f.index && current ? "current" : ""}"
              title=${f.results[c] === true ? t("fast.got") : f.results[c] === false ? t("fast.missed") : ""}>${commandLabel(c)}</span>`)}
          </div>
          ${current
            ? html`<div class="fast-prompt">${icon("mdi:remote")}<div><b>${t("fast.press", { key: commandLabel(current) })}</b>
                <div class="sub">${t("fast.wait", { seconds: 6 })}</div></div></div>
                <div class="actions-row"><button class="action" @click=${() => (this.fast = { ...f, stopped: true })}>${t("fast.stop")}</button></div>`
            : html`<div class="note">${f.error ?? t("fast.done", { count: Object.values(f.results).filter(Boolean).length })}</div>
                <div class="actions-row"><button class="action" @click=${() => (this.fast = null)}>${t("close")}</button></div>`}`
        : this.room.permissions.learn
          ? html`<div class="actions-row">
              <button class="action ${d.firetv?.available ? "" : "primary"}" @click=${() => this.learnFast(d)}>${icon("mdi:flash")} ${t("fast.learn")}</button>
              ${learned.length ? html`<button class="action danger" @click=${async () => { await this.api.forgetFastKeys(d.id); fire(this, "ua-changed"); }}>${t("fast.forget")}</button>` : nothing}
            </div>`
          : nothing}
    </div>`;
  }

  /** Ask for each key in turn; the backend listens for one press each time. */
  private async learnFast(d: DeviceSetup): Promise<void> {
    const keys = d.fast_commands ?? [];
    this.fast = { device: d.id, index: 0, results: {}, stopped: false };
    for (let i = 0; i < keys.length; i++) {
      if (!this.fast || this.fast.stopped) break;
      this.fast = { ...this.fast, index: i };
      let ok = false;
      try {
        ok = (await this.api.learnFastKey(d.id, keys[i])).learned;
      } catch (err) {
        this.fast = { ...this.fast, stopped: true, error: (err as Error).message };
        return;
      }
      if (!this.fast) return;
      this.fast = { ...this.fast, results: { ...this.fast.results, [keys[i]]: ok } };
    }
    if (this.fast) this.fast = { ...this.fast, index: keys.length };
    fire(this, "ua-changed");
  }

  private renderDevice(d: DeviceSetup): TemplateResult {
    const perms = this.room.permissions;
    const commands = this.allCommands(d);
    const learned = commands.filter((c) => d.commands[c]).length;
    const missing = commands.filter((c) => !d.commands[c]);
    const isOpen = this.open === d.id;
    return html`<div class="list">
      <div class="row" @click=${() => (this.open = isOpen ? null : d.id)} style="cursor:pointer">
        <ha-icon .icon=${"mdi:" + ({ tv: "television", soundbar: "soundbar", av_receiver: "audio-video", streamer: "cast", projector: "projector", fan: "fan" } as Record<string, string>)[d.type] || "mdi:remote"}></ha-icon>
        <div class="grow">${d.name}<div class="sub">${typeLabel(d.type)} · ${d.backend === "network" ? t("net.from", { entity: d.remote_entity ?? d.entity_id ?? "" }) : d.transmitter ?? t("device.none")}</div></div>
        <span class="pill ${missing.length ? "warn" : "ok"}">${learned}/${commands.length}</span>
      </div>
      ${isOpen && d.backend === "network" ? this.renderNetwork(d, commands) : nothing}
      ${isOpen && d.backend !== "network"
        ? html`
          ${perms.edit
            ? html`<label class="field">${t("device.transmitter")}
                <select @change=${(e: Event) => this.updateDevice(d, { transmitter: (e.target as HTMLSelectElement).value })}>
                  ${this.transmitters.filter((x) => x.role === "emitter").map((x) => html`<option value=${x.entity_id} ?selected=${x.entity_id === d.transmitter}>${x.name}</option>`)}
                </select></label>
              <label class="field">${t("device.fallback")}
                <select @change=${(e: Event) => this.updateDevice(d, { fallback_transmitter: (e.target as HTMLSelectElement).value || null })}>
                  <option value="">${t("device.none")}</option>
                  ${this.transmitters.filter((x) => x.role === "emitter").map((x) => html`<option value=${x.entity_id} ?selected=${x.entity_id === d.fallback_transmitter}>${x.name}</option>`)}
                </select></label>`
            : nothing}
          ${d.code_set ? html`<div class="note">${t("device.bound_to")}: ${d.code_set.name} (${d.code_set.licence})</div>` : nothing}
          ${perms.learn
            ? html`<div class="actions-row">
                <button class="action primary" ?disabled=${!missing.length} @click=${() => fire(this, "ua-open-learn", { deviceId: d.id, commands: missing })}>${t("codes.guided")} (${missing.length})</button>
                <button class="action" @click=${() => fire(this, "ua-open-library", { deviceId: d.id })}>${t("codes.library")}</button>
                <button class="action" @click=${() => fire(this, "ua-open-train", { deviceId: d.id })}>${t("codes.train")}</button>
                <button class="action" @click=${() => fire(this, "ua-open-paste", { deviceId: d.id, command: "" })}>+ ${t("codes.paste")}</button>
              </div>`
            : nothing}
          <div>
            ${commands.map((c) => {
              const e = d.commands[c];
              return html`<div class="row">
                <div class="grow">${commandLabel(c)}<div class="sub">${e ? `${this.sourceLabel(e.source)}${e.label ? ` · ${e.label}` : ""}` : t("device.missing")}</div></div>
                ${perms.learn
                  ? html`${d.transmitter?.startsWith("remote.") ? html`<button class="action" @click=${() => fire(this, "ua-open-learn", { deviceId: d.id, commands: [c] })}>${t("codes.learn")}</button>` : nothing}
                    <button class="action" @click=${() => fire(this, "ua-open-paste", { deviceId: d.id, command: c })}>${t("codes.paste")}</button>
                    ${e ? html`<button class="action danger" @click=${() => this.clear(d, c)}>${t("codes.clear")}</button>` : nothing}`
                  : nothing}
              </div>`;
            })}
          </div>
          ${perms.edit ? html`<div class="actions-row"><button class="action danger" @click=${() => this.removeDevice(d)}>${t("device.delete")}</button></div>` : nothing}`
        : nothing}
    </div>`;
  }

  private async updateDevice(d: DeviceSetup, data: Record<string, unknown>): Promise<void> {
    await this.api.updateDevice(d.id, data);
    fire(this, "ua-changed");
  }

  private async clear(d: DeviceSetup, command: string): Promise<void> {
    await this.api.clearCode(d.id, command);
    fire(this, "ua-changed");
  }

  private async removeDevice(d: DeviceSetup): Promise<void> {
    await this.api.deleteDevice(d.id);
    this.open = null;
    fire(this, "ua-changed");
  }

  render(): TemplateResult {
    const devices = this.room.setup?.devices ?? [];
    return html`
      ${devices.map((d) => this.renderDevice(d))}
      ${this.room.permissions.edit
        ? html`<div class="actions-row"><button class="action primary" @click=${() => fire(this, "ua-open-add")}>+ ${t("device.add")}</button></div>`
        : nothing}`;
  }
}

@customElement("ua-room-panel")
export class UaRoomPanel extends LitElement {
  static styles = cardStyles;
  @property({ attribute: false }) api!: RemoteApi;
  @property({ attribute: false }) room!: RoomView;
  @property({ attribute: false }) transmitters: Transmitter[] = [];
  @property({ attribute: false }) templates: TemplateInfo[] = [];
  @property({ attribute: false }) hass?: Hass;
  @state() private actions: RoomAction[] = [];
  @state() private newEntity = "";
  @state() private dirtyActions = false;

  willUpdate(changed: Map<string, unknown>): void {
    if (changed.has("room") && !this.dirtyActions) this.actions = structuredClone(this.room.actions ?? []);
  }

  private async save(data: Record<string, unknown>): Promise<void> {
    await this.api.updateRoom(this.room.area_id, data);
    fire(this, "ua-changed");
  }

  private renderRoles(): TemplateResult {
    const setup = this.room.setup!;
    const devices = setup.devices;
    return html`<h3>${t("roles.title")}</h3>
      <div class="note">${t("roles.note")}</div>
      <div class="list">
        ${ROLES.map((role) => html`<div class="row">
          <div class="grow">${roleLabel(role)}</div>
          <select style="max-width:55%" @change=${(e: Event) => this.save({ roles: { ...setup.role_overrides, [role]: (e.target as HTMLSelectElement).value || null } })}>
            <option value="" ?selected=${!setup.role_overrides[role]}>${t("roles.auto")}${this.room.roles[role] ? ` (${devices.find((d) => d.id === this.room.roles[role])?.name ?? "action"})` : ""}</option>
            ${devices.map((d) => html`<option value=${d.id} ?selected=${setup.role_overrides[role] === d.id}>${d.name}</option>`)}
            <option value="off" ?selected=${setup.role_overrides[role] === "off"}>${t("roles.off")}</option>
            ${role === "power" ? this.room.actions.map((a) => html`<option value=${"action:" + a.id} ?selected=${setup.role_overrides[role] === "action:" + a.id}>${a.name}</option>`) : nothing}
          </select>
        </div>`)}
      </div>`;
  }

  private renderLights(): TemplateResult {
    const lights = this.room.setup!.lights;
    const exclude = new Set(lights.exclude);
    const save = (enabled: boolean, excluded: Set<string>) => this.save({ lights: { enabled, exclude: [...excluded] } });
    return html`<h3>${t("lights.setup")}</h3>
      <div class="note">${t("lights.setup_note")}</div>
      <div class="list" data-setup="lights">
        <label class="row"><div class="grow">${t("lights.show")}</div>
          <input type="checkbox" style="width:auto" .checked=${lights.enabled} @change=${(e: Event) => save((e.target as HTMLInputElement).checked, exclude)} /></label>
        ${lights.found.length
          ? lights.found.map((l) => html`<label class="row" style=${lights.enabled ? "" : "opacity:.45"}>
              ${icon(l.icon)}<div class="grow">${l.name}<div class="sub">${l.entity_id}</div></div>
              <input type="checkbox" style="width:auto" ?disabled=${!lights.enabled} .checked=${!exclude.has(l.entity_id)} @change=${(e: Event) => {
                const next = new Set(exclude);
                if ((e.target as HTMLInputElement).checked) next.delete(l.entity_id);
                else next.add(l.entity_id);
                void save(lights.enabled, next);
              }} /></label>`)
          : html`<div class="row"><div class="grow note">${t("lights.none")}</div></div>`}
      </div>`;
  }

  private renderPlugs(): TemplateResult {
    const { enabled, found, show, hide } = this.room.setup!.plugs;
    // Only a choice that differs from the default is kept, so a plug that is
    // renamed later still follows its name.
    const pick = (id: string, suggested: boolean, on: boolean) => {
      const others = (ids: string[]) => ids.filter((x) => x !== id);
      return this.save({ plugs: {
        enabled,
        show: on && !suggested ? [...others(show), id] : others(show),
        hide: !on && suggested ? [...others(hide), id] : others(hide),
      } });
    };
    return html`<h3>${t("plugs.setup")}</h3>
      <div class="note">${t("plugs.setup_note")}</div>
      <div class="list" data-setup="plugs">
        <label class="row"><div class="grow">${t("plugs.show")}</div>
          <input type="checkbox" style="width:auto" .checked=${enabled} @change=${(e: Event) => this.save({ plugs: { enabled: (e.target as HTMLInputElement).checked, show, hide } })} /></label>
        ${found.length
          ? found.map((p) => html`<label class="row" style=${enabled ? "" : "opacity:.45"}>
              ${icon(p.icon)}<div class="grow">${p.name}<div class="sub">${p.entity_id}</div></div>
              <input type="checkbox" style="width:auto" ?disabled=${!enabled} .checked=${p.shown}
                @change=${(e: Event) => pick(p.entity_id, p.suggested, (e.target as HTMLInputElement).checked)} /></label>`)
          : html`<div class="row"><div class="grow note">${t("plugs.none")}</div></div>`}
      </div>`;
  }

  private renderControls(): TemplateResult {
    const current = this.room.setup!.entities;
    const states = this.hass?.states ?? {};
    const name = (id: string) => String(states[id]?.attributes?.friendly_name ?? id);
    const add = () => {
      const id = this.newEntity.trim();
      if (!/^[a-z0-9_]+\.[a-z0-9_]+$/.test(id) || current.includes(id)) return;
      this.newEntity = "";
      void this.save({ entities: [...current, id] });
    };
    const options = Object.keys(states).filter((id) => !current.includes(id)).sort();
    return html`<h3>${t("controls.setup")}</h3>
      <div class="note">${t("controls.setup_note")}</div>
      <div class="list" data-setup="controls">
        ${current.map((id, i) => html`<div class="row">
          <div class="grow">${name(id)}<div class="sub">${id}</div></div>
          <button class="icon-btn" title=${t("layout.up")} ?disabled=${i === 0} @click=${() => { const n = [...current]; n.splice(i - 1, 0, ...n.splice(i, 1)); void this.save({ entities: n }); }}>${icon("mdi:arrow-up")}</button>
          <button class="icon-btn" title=${t("delete")} @click=${() => this.save({ entities: current.filter((x) => x !== id) })}>${icon("mdi:close")}</button>
        </div>`)}
        <div class="row">
          <input list="ua-entities" placeholder="switch.kettle" aria-label=${t("controls.pick")} .value=${this.newEntity}
            @input=${(e: InputEvent) => (this.newEntity = (e.target as HTMLInputElement).value)}
            @keydown=${(e: KeyboardEvent) => { if (e.key === "Enter") add(); }} />
          <datalist id="ua-entities">${options.map((id) => html`<option value=${id}>${name(id)}</option>`)}</datalist>
          <button class="action primary" ?disabled=${!this.newEntity.trim()} @click=${add}>${t("controls.add")}</button>
        </div>
      </div>`;
  }

  private renderActions(): TemplateResult {
    const devices = this.room.setup!.devices;
    const set = (a: RoomAction[]) => { this.actions = a; this.dirtyActions = true; };
    return html`<h3>${t("actions.title")}</h3>
      ${this.actions.map((a, ai) => html`<div class="list" style="padding:8px 10px">
        <label class="field">${t("actions.name")}<input .value=${a.name} @input=${(e: InputEvent) => { a.name = (e.target as HTMLInputElement).value; set([...this.actions]); }} /></label>
        ${a.steps.map((s, si) => html`<div class="row">
          ${s.type === "command"
            ? html`<select @change=${(e: Event) => { s.device_id = (e.target as HTMLSelectElement).value; set([...this.actions]); }}>
                  ${devices.map((d) => html`<option value=${d.id} ?selected=${d.id === s.device_id}>${d.name}</option>`)}</select>
                <input .value=${s.command ?? ""} placeholder="power" @input=${(e: InputEvent) => { s.command = (e.target as HTMLInputElement).value; set([...this.actions]); }} />`
            : s.type === "service"
              ? html`<input .value=${s.service ?? ""} placeholder="scene.turn_on" @input=${(e: InputEvent) => { s.service = (e.target as HTMLInputElement).value; set([...this.actions]); }} />
                  <input .value=${s.data ? JSON.stringify(s.data) : ""} placeholder='{"entity_id": "scene.movie"}' @change=${(e: Event) => { try { s.data = JSON.parse((e.target as HTMLInputElement).value || "{}"); set([...this.actions]); } catch { /* keep */ } }} />`
              : html`<input type="number" .value=${String(s.ms ?? 500)} @input=${(e: InputEvent) => { s.ms = Number((e.target as HTMLInputElement).value); set([...this.actions]); }} /><span class="sub">ms</span>`}
          <button class="icon-btn" title=${t("delete")} @click=${() => { a.steps.splice(si, 1); set([...this.actions]); }}><ha-icon .icon=${"mdi:close"}></ha-icon></button>
        </div>`)}
        <div class="actions-row">
          <button class="action" @click=${() => { a.steps.push({ type: "command", device_id: devices[0]?.id, command: "power" }); set([...this.actions]); }}>${t("actions.add_command")}</button>
          <button class="action" @click=${() => { a.steps.push({ type: "service", service: "", data: {} }); set([...this.actions]); }}>${t("actions.add_service")}</button>
          <button class="action" @click=${() => { a.steps.push({ type: "delay", ms: 500 }); set([...this.actions]); }}>${t("actions.add_delay")}</button>
          <button class="action danger" @click=${() => { this.actions.splice(ai, 1); set([...this.actions]); }}>${t("delete")}</button>
        </div>
      </div>`)}
      <div class="actions-row">
        <button class="action" @click=${() => set([...this.actions, { id: "", name: "All on", icon: "mdi:power", steps: [] }])}>+ ${t("actions.add")}</button>
        <button class="action primary" ?disabled=${!this.dirtyActions} @click=${async () => {
          await this.save({ actions: this.actions.map((a) => ({ ...a, id: a.id || undefined })) });
          this.dirtyActions = false;
        }}>${t("save")}</button>
      </div>`;
  }

  private renderReceivers(): TemplateResult {
    const current = new Set(this.room.setup!.receivers);
    return html`<h3>${t("receivers.title")}</h3>
      <div class="list">
        ${this.transmitters.filter((x) => x.role === "receiver").map((x) => html`<div class="row">
          <div class="grow">${x.name}<div class="sub">${x.area_name ?? ""}</div></div>
          <input type="checkbox" style="width:auto" .checked=${current.has(x.entity_id)} @change=${(e: Event) => {
            const on = (e.target as HTMLInputElement).checked;
            const next = [...current].filter((r) => r !== x.entity_id);
            if (on) next.push(x.entity_id);
            void this.save({ receivers: next });
          }} />
        </div>`)}
      </div>`;
  }

  private renderPermissions(): TemplateResult {
    const rp = this.room.setup!.room_permissions;
    const row = (perm: "learn" | "edit") => html`<div class="row">
      <div class="grow">${t(`perms.${perm}`)}</div>
      <select style="max-width:55%" @change=${(e: Event) => this.save({ permissions: { ...rp, [perm]: { mode: (e.target as HTMLSelectElement).value, users: rp[perm]?.users ?? [] } } })}>
        ${["inherit", "admins", "everyone", "selected"].map((m) => html`<option value=${m} ?selected=${(rp[perm]?.mode ?? "inherit") === m}>${t(`perms.${m}`)}</option>`)}
      </select></div>`;
    return html`<h3>${t("perms.title")}</h3><div class="list">${row("learn")}${row("edit")}</div>`;
  }

  render(): TemplateResult {
    if (!this.room.setup || !this.room.permissions.edit) return html``;
    return html`${this.renderRoles()}${this.renderLights()}${this.renderPlugs()}${this.renderControls()}${this.renderActions()}${this.renderReceivers()}
      <h3>${t("layout.template")}</h3>
      <div class="list"><div class="row"><div class="grow">Room default</div>
        <select style="max-width:55%" @change=${(e: Event) => this.save({ default_template: (e.target as HTMLSelectElement).value || null })}>
          ${this.templates.filter((x) => x.owner === null).map((x) => html`<option value=${x.id} ?selected=${x.id === (this.room.setup!.default_template ?? "builtin:full")}>${x.name}</option>`)}
        </select></div></div>
      ${this.room.permissions.admin ? this.renderPermissions() : nothing}`;
  }
}

@customElement("ua-import-panel")
export class UaImportPanel extends LitElement {
  static styles = cardStyles;
  @property({ attribute: false }) api!: RemoteApi;
  @property({ attribute: false }) room!: RoomView;
  @state() private path = "www/tv_soundbar_remote_dashboard.yaml";
  @state() private stateEntity = "input_text.ir_remote_state";
  @state() private yaml = "";
  @state() private preview: MigrationPreview | null = null;
  @state() private message = "";

  private data(): Record<string, unknown> {
    return this.yaml ? { dashboard_yaml: this.yaml, state_entity: this.stateEntity } : { dashboard_path: this.path, state_entity: this.stateEntity };
  }

  render(): TemplateResult {
    return html`<h3>${t("migrate.title")}</h3>
      <div class="note">Reads the old button-card dashboard and its learned-state helper. Nothing old is changed; codes stay in the Broadlink and are sent by name.</div>
      <label class="field">${t("migrate.path")}<input .value=${this.path} @input=${(e: InputEvent) => (this.path = (e.target as HTMLInputElement).value)} /></label>
      <details><summary class="note">…or paste the dashboard YAML</summary>
        <textarea .value=${this.yaml} @input=${(e: InputEvent) => (this.yaml = (e.target as HTMLTextAreaElement).value)}></textarea>
      </details>
      <label class="field">${t("migrate.state")}<input .value=${this.stateEntity} @input=${(e: InputEvent) => (this.stateEntity = (e.target as HTMLInputElement).value)} /></label>
      <div class="actions-row">
        <button class="action" @click=${async () => {
          this.message = "";
          try { this.preview = await this.api.migratePreview(this.data()); } catch (err) { this.message = (err as Error).message; }
        }}>${t("migrate.preview")}</button>
        <button class="action primary" ?disabled=${!this.preview} @click=${async () => {
          try { await this.api.migrateRun({ ...this.data(), area_id: this.room.area_id }); this.message = t("migrate.done"); fire(this, "ua-changed"); } catch (err) { this.message = (err as Error).message; }
        }}>${t("migrate.run")}</button>
      </div>
      ${this.message ? html`<div class="note">${this.message}</div>` : nothing}
      ${this.preview?.devices.map((d) => html`<div class="list">
        <div class="row"><div class="grow"><b>${d.device}</b> · ${typeLabel(d.type)}<div class="sub">${d.remote_entity} · ${t("migrate.learned", { learned: d.commands.filter((c) => c.learned).length, total: d.commands.length })}</div></div></div>
        <div class="row" style="flex-wrap:wrap;gap:4px">${d.commands.map((c) => html`<span class="pill ${c.learned ? "ok" : "warn"}">${commandLabel(c.command)}</span>`)}</div>
      </div>`)}`;
  }
}
