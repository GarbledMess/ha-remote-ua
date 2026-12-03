// UI strings. English only for now; every visible string goes through t().

const en: Record<string, string> = {
  "room.pick": "Room",
  "room.empty": "Nothing is set up in this room yet.",
  "room.empty_can_edit": "Nothing is set up in this room yet. Tap the pencil to add a device.",
  "tab.room": "Room",
  "edit.open": "Edit",
  "edit.done": "Done",
  "edit.layout": "Layout",
  "edit.devices": "Devices",
  "edit.room": "Room setup",
  "edit.import": "Import",
  "layout.template": "Layout",
  "layout.following": "Following shared layout",
  "layout.mine": "Your own layout",
  "layout.hide": "Hide",
  "layout.show": "Show",
  "layout.up": "Move up",
  "layout.down": "Move down",
  "layout.save": "Save my layout",
  "layout.save_template": "Save as template",
  "layout.shared": "Share with everyone",
  "layout.saved": "Saved. Only your remote changed.",
  "layout.hidden": "hidden",
  "device.add": "Add device",
  "device.name": "Name",
  "device.type": "Type",
  "device.transmitter": "Sends through",
  "device.fallback": "Fallback transmitter",
  "device.none": "None",
  "device.delete": "Remove device",
  "device.codes": "Buttons",
  "device.learned": "learned",
  "device.missing": "missing",
  "device.suggested": "Found in this room",
  "device.bound_to": "Code set",
  "codes.learn": "Learn",
  "codes.paste": "Paste",
  "codes.clear": "Clear",
  "codes.guided": "Learn missing buttons",
  "codes.library": "Find codes",
  "codes.train": "Auto-train",
  "codes.paste_hint": "Raw timings, Pronto hex or Broadlink base64",
  "wizard.title": "Add a device",
  "wizard.next": "Next",
  "wizard.back": "Back",
  "wizard.cancel": "Cancel",
  "wizard.finish": "Finish",
  "wizard.press_power": "Point your remote at {receiver} and press Power.",
  "wizard.press_more": "Got {count}. Press one or two more buttons (volume, channel) for a surer match, or continue.",
  "wizard.no_receiver": "This room has no receiver we can listen on, so search the library by brand instead.",
  "wizard.brand": "Brand or model",
  "wizard.search": "Search",
  "wizard.looks_like": "Looks like {name}, matched {matched} of {of}.",
  "wizard.test": "Test power",
  "wizard.did_it_work": "Did the device react?",
  "wizard.yes_bind": "Yes, use these codes",
  "wizard.no_next": "No, try the next one",
  "wizard.skip_learn": "Skip and learn buttons myself",
  "wizard.bound": "{count} buttons set from {name}. {missing} still need learning.",
  "wizard.heard": "Heard by the room's receiver.",
  "wizard.not_heard": "The room's receiver did not hear it.",
  "learn.title": "Learn {device}",
  "learn.press": "Press {button} on your remote.",
  "learn.broadlink_press": "The Broadlink is listening. Press {button} on your remote now.",
  "learn.captured": "Captured {label}",
  "learn.skip": "Skip",
  "learn.done": "All buttons are set.",
  "learn.retry": "Try again",
  "train.title": "Auto-train",
  "train.from": "Send with",
  "train.to": "Teach",
  "train.start": "Start",
  "train.learned": "learned",
  "train.not_heard": "not heard",
  "train.failed": "failed",
  "roles.title": "Who does what",
  "roles.auto": "Automatic",
  "actions.title": "Room actions",
  "actions.add": "Add action",
  "actions.name": "Action name",
  "actions.steps": "Steps",
  "actions.add_command": "Press a button",
  "actions.add_service": "Call an action",
  "actions.add_delay": "Wait",
  "perms.title": "Permissions in this room",
  "perms.learn": "Learn codes",
  "perms.edit": "Edit setup",
  "perms.inherit": "Same as everywhere",
  "perms.admins": "Admins only",
  "perms.everyone": "Everyone",
  "perms.selected": "Selected users",
  "receivers.title": "Receivers",
  "migrate.title": "Import the old remote",
  "migrate.path": "Dashboard file (inside config)",
  "migrate.state": "State helper",
  "migrate.preview": "Preview",
  "migrate.run": "Import into this room",
  "migrate.learned": "{learned} of {total} buttons learned",
  "migrate.done": "Imported. The old dashboard and helpers were not changed.",
  "heard.banner": "New remote heard in {room} ({protocol}). Set it up?",
  "heard.setup": "Set up",
  "heard.dismiss": "Not now",
  "error.generic": "Something went wrong: {msg}",
  "error.not_allowed": "You don't have permission for that.",
  "save": "Save",
  "cancel": "Cancel",
  "close": "Close",
  "delete": "Delete",
};

export function t(key: string, vars: Record<string, string | number> = {}): string {
  let s = en[key] ?? key;
  for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, String(v));
  return s;
}

const COMMAND_LABELS: Record<string, string> = {
  power: "Power", input: "Input", home: "Home", menu: "Menu", up: "Up", down: "Down",
  left: "Left", right: "Right", ok: "OK", back: "Back", exit: "Exit", info: "Info",
  guide: "Guide", settings: "Settings", volume_up: "Vol +", volume_down: "Vol −", mute: "Mute",
  channel_up: "Ch +", channel_down: "Ch −", play_pause: "Play/Pause", stop: "Stop",
  rewind: "Rewind", fast_forward: "Forward", record: "Record", sound_mode: "Sound mode",
  bass_up: "Bass +", bass_down: "Bass −", speed_up: "Faster", speed_down: "Slower",
  oscillate: "Oscillate", timer: "Timer", mode: "Mode", light: "Light", focus_in: "Focus +",
  focus_out: "Focus −", keystone_up: "Keystone +", keystone_down: "Keystone −", blank: "Blank",
};

export function commandLabel(command: string): string {
  if (COMMAND_LABELS[command]) return COMMAND_LABELS[command];
  const m = /^num_(\d)$/.exec(command);
  if (m) return m[1];
  return command.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase());
}

const ROLE_LABELS: Record<string, string> = {
  power: "Power", input: "Input", navigation: "Navigation", volume: "Volume", channels: "Channels",
  playback: "Playback", menu: "Menu", numbers: "Numbers", apps: "Apps", more: "More", actions: "Actions",
};

export const roleLabel = (role: string): string => ROLE_LABELS[role] ?? role;

const TYPE_LABELS: Record<string, string> = {
  tv: "TV", soundbar: "Soundbar", av_receiver: "AV receiver", streamer: "Streamer",
  projector: "Projector", fan: "Fan", generic: "Other",
};

export const typeLabel = (type: string): string => TYPE_LABELS[type] ?? type;
