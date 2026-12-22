// Types and websocket calls for the Universal Remote integration.

export interface HassConnection {
  subscribeMessage<T>(cb: (msg: T) => void, msg: Record<string, unknown>): Promise<() => Promise<void>>;
}

export interface Hass {
  callWS<T>(msg: Record<string, unknown>): Promise<T>;
  connection: HassConnection;
  user?: { id: string; name: string; is_admin: boolean };
  language?: string;
  themes?: { darkMode?: boolean };
  states?: Record<string, { state: string; attributes: Record<string, unknown> }>;
}

export interface Perms { learn: boolean; edit: boolean; admin: boolean }

export interface RoomSummary {
  area_id: string;
  name: string;
  icon: string | null;
  configured: boolean;
  candidates?: boolean;
  permissions: Perms;
}

export interface TemplateInfo {
  id: string;
  name: string;
  kind: "role" | "room";
  owner: string | null;
  area_id?: string | null;
  builtin?: boolean;
  layout?: Layout;
}

export interface Overview {
  rooms: RoomSummary[];
  user: {
    id: string; last_room: string | null; hold: string; hold_minutes: number;
    default_template: string | null; area_entity?: string | null;
  };
  templates: TemplateInfo[];
  global_permissions: Perms;
  device_types: Record<string, { icon: string; commands: string[]; roles: string[] }>;
}

export interface ButtonView {
  /** A Home Assistant entity (or "lights", the room's lights) instead of a device command. */
  target?: string;
  /** What to do to the target; a press toggles it. */
  action?: "turn_on" | "turn_off";
  /** Needs a second tap, because an accidental one would cut the power. */
  confirm?: boolean;
  device_id?: string;
  command?: string;
  action_id?: string;
  label?: string | null;
  icon: string;
  wide?: boolean;
  available?: boolean;
  source?: string | null;
}

export interface ControlView {
  entity_id: string;
  name: string;
  domain: string;
  icon: string;
  actionable: boolean;
}

/** A plug in the room's area. Suggested: its name says it powers media equipment. */
export interface PlugView extends ControlView { suggested: boolean; shown: boolean }

export interface SectionView {
  id: string;
  kind: "role" | "device" | "actions" | "lights" | "plugs" | "entities";
  entity_ids?: string[];
  controls?: ControlView[];
  role?: string;
  device_id?: string;
  title?: string | null;
  buttons: ButtonView[];
}

export interface LayoutSection {
  id: string;
  role?: string;
  device_id?: string;
  actions?: boolean;
  lights?: boolean;
  plugs?: boolean;
  entities?: boolean;
  hidden?: boolean;
  title?: string;
  buttons?: (string | { command: string; label?: string; icon?: string; wide?: boolean })[] | null;
}

export interface Layout { sections: LayoutSection[] }

export interface DeviceView {
  id: string;
  name: string;
  type: string;
  backend: string;
  icon: string;
  remote: SectionView[];
  missing: string[];
  /** An unpaired Fire TV this person may pair for fast control. */
  firetv_pair?: boolean;
}

export interface NetworkAction { kind: string; command?: string; service?: string; data?: Record<string, unknown> }

export interface CommandEntry {
  source: string;
  named_on?: string;
  label?: string;
  action?: NetworkAction;
  custom?: boolean;
  library?: { set_id: string; button: string; licence: string };
}

export interface DeviceSetup {
  id: string;
  name: string;
  type: string;
  backend: string;
  transmitter: string | null;
  fallback_transmitter: string | null;
  broadlink_device: string;
  code_set: { id: string; name: string; source: string; licence: string } | null;
  extra_commands: string[];
  commands: Record<string, CommandEntry>;
  entity_id?: string | null;
  remote_entity?: string | null;
  media_entity?: string | null;
  platform?: string | null;
  apps?: string[];
  app_sources?: string[];
  app_names?: Record<string, string>;
  app_icons?: Record<string, string>;
  fast_keys?: string[];
  fast_commands?: string[];
  firetv?: { available: boolean; paired: boolean; refused: boolean };
}

export interface RoomAction {
  id: string;
  name: string;
  icon?: string;
  steps: { type: string; device_id?: string; command?: string; service?: string; data?: Record<string, unknown>; ms?: number }[];
}

export interface RoomView {
  area_id: string;
  name: string | null;
  template: { id: string; name: string; kind: string; owner: string | null; shared: boolean };
  layout: Layout;
  sections: SectionView[];
  devices: DeviceView[];
  actions: RoomAction[];
  roles: Record<string, string | null>;
  focus?: { device_id: string | null; options: string[] };
  permissions: Perms;
  setup?: {
    role_overrides: Record<string, string>;
    transmitters: string[];
    receivers: string[];
    default_template: string | null;
    room_permissions: Record<string, { mode: string; users: string[] }>;
    devices: DeviceSetup[];
    lights: { enabled: boolean; found: ControlView[]; exclude: string[] };
    plugs: { enabled: boolean; found: PlugView[]; show: string[]; hide: string[] };
    entities: string[];
  };
}

export interface Transmitter {
  entity_id: string;
  kind: "infrared" | "broadlink";
  role: "emitter" | "receiver";
  area_id: string | null;
  area_name: string | null;
  name: string;
}

export interface IRCodeData {
  timings: number[];
  frequency: number;
  identity?: { protocol: string; address: number; command: number; bits: number };
  label?: string | null;
}

export interface SetSummary {
  id: string;
  source: string;
  name: string;
  brand: string;
  model: string;
  category: string;
  licence: string;
  buttons?: string[];
  matched?: number;
  of?: number;
  matched_buttons?: string[];
}

export interface Suggestion {
  kind?: "network" | "broadlink";
  entity_id: string | null;
  remote_entity?: string;
  broadlink_device?: string;
  learned?: number;
  name: string;
  type: string;
  platform: string;
  keymap: boolean;
  area_id?: string | null;
  area_name?: string | null;
  here?: boolean;
}

export interface Guess {
  area_id: string | null;
  applied: boolean;
  prominent: boolean;
  room: string | null;
  guess: { area_id: string | null; confidence: number; level: "high" | "medium" | "low"; reasons: string[] };
  signals: { bermuda_entity: string | null; bermuda: string | null; unifi: string | null; occupied: string[]; trackers: string[] };
  area_sensors: string[];
}

export interface MigrationPreview {
  state_found: boolean;
  devices: {
    remote_entity: string;
    device: string;
    type: string;
    commands: { command: string; char: string; learned: boolean; extra: boolean }[];
  }[];
}

const D = "remote_ua";

export class RemoteApi {
  constructor(private hass: Hass) {}

  setHass(hass: Hass): void {
    this.hass = hass;
  }

  private ws<T>(type: string, data: Record<string, unknown> = {}): Promise<T> {
    return this.hass.callWS<T>({ type: `${D}/${type}`, ...data });
  }

  overview = () => this.ws<Overview>("overview");
  room = (area_id: string) => this.ws<RoomView>("room", { area_id });
  suggestions = (area_id: string) => this.ws<Suggestion[]>("suggestions", { area_id });
  transmitters = () => this.ws<Transmitter[]>("transmitters");
  setFocus = (area_id: string, device_id: string | null) => this.ws<void>("room/focus", { area_id, device_id });
  updateUser = (data: Record<string, unknown>) => this.ws<void>("user/update", data);
  chooseTemplate = (area_id: string, template_id: string | null) =>
    this.ws<void>("layout/choose", { area_id, template_id });
  saveLayout = (area_id: string, layout: Layout) =>
    this.ws<{ template_id: string }>("layout/save", { area_id, layout });
  saveDefaultLayout = (area_id: string, layout: Layout) =>
    this.ws<{ template_id: string }>("layout/save_default", { area_id, layout });
  saveTemplate = (data: { name: string; kind: string; shared: boolean; area_id?: string | null; layout: Layout; template_id?: string }) =>
    this.ws<TemplateInfo>("template/save", data);
  deleteTemplate = (template_id: string) => this.ws<void>("template/delete", { template_id });
  updateRoom = (area_id: string, data: Record<string, unknown>) => this.ws<void>("room/update", { area_id, ...data });
  createDevice = (area_id: string, data: Record<string, unknown>) =>
    this.ws<{ device_id: string; commands: number }>("device/create", { area_id, ...data });
  guess = () => this.ws<Guess>("guess");
  setNetworkCommand = (device_id: string, command: string, action: NetworkAction) =>
    this.ws<void>("code/network", { device_id, command, action });
  updateDevice = (device_id: string, data: Record<string, unknown>) => this.ws<void>("device/update", { device_id, ...data });
  deleteDevice = (device_id: string) => this.ws<void>("device/delete", { device_id });
  send = (device_id: string, command: string, confirm = false) =>
    this.ws<{ transmitter: string | null; heard: boolean | null }>("send", { device_id, command, confirm });
  control = (area_id: string, target: string, action: "press" | "brightness" | "turn_on" | "turn_off" = "press", value?: number) =>
    this.ws<void>("control", { area_id, target, action, ...(value === undefined ? {} : { value }) });
  runAction = (area_id: string, action_id: string) => this.ws<void>("action/run", { area_id, action_id });
  pasteCode = (device_id: string, command: string, code: string, format = "auto") =>
    this.ws<IRCodeData>("code/paste", { device_id, command, code, format });
  storeCode = (device_id: string, command: string, code: IRCodeData) =>
    this.ws<void>("code/store", { device_id, command, code });
  clearCode = (device_id: string, command: string) => this.ws<void>("code/clear", { device_id, command });
  learnFastKey = (device_id: string, command: string) =>
    this.ws<{ learned: boolean; device?: string | null }>("fast_keys/learn", { device_id, command });
  firetvPin = (device_id: string) => this.ws<void>("firetv/pin", { device_id });
  firetvPair = (device_id: string, pin: string) => this.ws<void>("firetv/pair", { device_id, pin });
  firetvUnpair = (device_id: string) => this.ws<void>("firetv/unpair", { device_id });
  forgetFastKeys = (device_id: string) => this.ws<void>("fast_keys/forget", { device_id });
  learnBroadlink = (device_id: string, command: string) => this.ws<{ source: string }>("learn/broadlink", { device_id, command });
  search = (query: string, category?: string | null) => this.ws<SetSummary[]>("library/search", { query, category });
  importLibrary = (data: { text: string; name?: string; brand?: string; category?: string }) =>
    this.ws<SetSummary>("library/import", data);
  identify = (area_id: string, codes: IRCodeData[], brand?: string | null, category?: string | null) =>
    this.ws<SetSummary[]>("identify", { area_id, codes, brand, category });
  bind = (device_id: string, set_id: string, overwrite = false) =>
    this.ws<{ bound: string[]; kept: string[]; missing: string[] }>("bind", { device_id, set_id, overwrite });
  sendCandidate = (device_id: string, set_id: string, command = "power") =>
    this.ws<{ sent: boolean; heard: boolean | null }>("candidate/send", { device_id, set_id, command });
  migratePreview = (data: Record<string, unknown>) => this.ws<MigrationPreview>("migrate/preview", data);
  migrateRun = (data: Record<string, unknown>) => this.ws<{ devices: string[] }>("migrate/run", data);

  capture(area_id: string, receivers: string[], cb: (ev: { receiver: string; code: IRCodeData }) => void) {
    return this.hass.connection.subscribeMessage(cb, { type: `${D}/capture`, area_id, receivers });
  }

  train(
    data: { device_id: string; commands: string[]; source: string; target: string },
    cb: (ev: Record<string, unknown>) => void,
  ) {
    return this.hass.connection.subscribeMessage(cb, { type: `${D}/train`, ...data });
  }

  subscribe(cb: (ev: Record<string, unknown>) => void) {
    return this.hass.connection.subscribeMessage(cb, { type: `${D}/subscribe` });
  }
}
