# Universal Remote for Home Assistant

A phone remote for **the room you are in**. Each room (a Home Assistant area)
gets one combined remote built from its devices: the TV does navigation, the
soundbar does volume, a room action does "everything on". Every device keeps
its own full remote too.

The remote has its own **Remote** entry in the Home Assistant sidebar, so
there is nothing to add to a dashboard. Setup happens in the remote itself, in
an edit mode shown only to people allowed to make changes. Nobody's learn mode, room choice or layout changes anyone
else's remote.

## What it does

- **Rooms are areas.** The card guesses which room you are in and opens it;
  you can always pick another, and your pick is remembered for you.
- **Room detection** combines, with a confidence:
  1. the area of your phone from [Bermuda](https://github.com/agittins/bermuda),
     found from your person's trackers with no setup: a Bermuda or Private
     BLE Device tracker on the same device as the Area sensor, or the
     companion app's BLE Transmitter (iBeacon) that Bermuda tracks, or a
     Bermuda device named like your phone. If none of those link it, the
     remote asks once which Bermuda sensor is your phone;
  2. occupancy, presence and motion sensors in each area (they say a room is
     occupied, not by whom);
  3. the UniFi access point your phone is connected to, mapped to that access
     point's area (a coarse fallback).

  Recent remote use is deliberately not a signal. When the guess is unsure the
  card keeps your last room and shows the room picker up front. Per user you
  choose when a guess may replace your pick: every time you open the remote
  (including returning to the app), after N minutes, or never. A wall tablet
  can be pinned to its room from the card (saved in that browser) or with
  `room:` in the card config.
- **Sets up what you already have**: devices already in Home Assistant are
  added to their room automatically, with their buttons: commands you
  learned on a Broadlink with `remote.learn_command` (still sent by name,
  exactly as before) and network devices such as a Fire TV. Each is added
  once, so one you delete stays deleted. Ones with no room in Home Assistant
  are listed in the remote so you can add them where they belong.
- **Device types** (TV, soundbar, AV receiver, streamer, projector, fan, other)
  start as full remotes with sensible buttons and roles.
- **The Room remote is yours to arrange.** Each part of it (power, input,
  navigation, volume, channels, playback, menu, numbers, apps) comes from one
  device. It starts on a default: power and volume from the TV, arrows,
  menus, playback and apps from a streamer such as a Fire TV. Change any part,
  or turn it off, in edit mode under Room setup, "Who does what". Arrows,
  menus, playback and apps left on the default always go to the same device, so
  they never jump between the TV and the streamer; people can switch that
  device for themselves with the "Arrows and menus control" buttons.
- **The room's lights** are found from the Home Assistant area (the light's
  own area, or its device's) and sit on the Room remote as one switch, a
  dimmer and a chip per light. Untick any you don't want, or turn them off, in
  Room setup.
- **The room's plugs**: smart plugs in the room's area whose name mentions
  media equipment (TV, Fire Stick, DVD, video, soundbar, console and so on)
  show on the Room remote. Tick any other plug to add it, or untick one to hide
  it, in Room setup. Turning a plug off takes two taps, so a stray tap can't
  cut the power to the TV.
- **Entity controls**: add any Home Assistant entity to a room in Room setup.
  Switches, fans and lights toggle, scenes and scripts run, buttons press,
  covers and locks open and close, and anything else shows its state. Only
  entities on a room's remote can be pressed through it.
- **Layouts per person, with a room default.** Anyone can hide or reorder
  sections for themselves (edit mode, Layout, "Save my layout"). Someone who
  can edit the room can use "Set default" to make it the room's default.
  It applies to everyone who hasn't saved their own layout.
- **Sends through** Broadlink `remote` entities (named commands, exactly as
  before, or raw codes) and native Home Assistant `infrared` emitters (ESPHome
  IR proxies, and Broadlinks on releases that give them one). Each device has a
  transmitter and an optional fallback.
- **Network devices**: a `media_player`/`remote` entity from another
  integration, no IR involved. Fire TV and other Android devices through the
  Android Debug Bridge integration get every button as a key event, plus their
  apps; Google TV (Android TV Remote), Roku and Apple TV use their own
  integration's remote key names. Anything else gets the media controls its
  entity supports, and any button can be set by hand to a remote command or a
  `media_player` action.
  A Fire TV has to be added to Home Assistant's Android Debug Bridge
  integration first (with ADB debugging on, accept the "Allow USB debugging"
  prompt the TV shows). Keys go through its media player, which reconnects by
  itself; if Home Assistant can't reach it, a press says so instead of doing
  nothing.
- **Finding codes**, stopping at the first thing that works:
  1. press a couple of buttons on the original remote near an `infrared`
     receiver and it identifies the code set ("Looks like Samsung TV, matched
     2 of 2"), then test Power and bind;
  2. search the library by brand or model and try Power;
  3. guided learning walks the missing buttons (Broadlink `learn_command`, or
     capture on a native receiver), advancing by itself;
  4. paste raw timings, Pronto hex or Broadlink base64;
  5. import a Flipper `.ir` or HAIR wig file.
- **Code library chain**: Home Assistant's own `infrared-protocols` code sets,
  then HAIR wigs if HAIR is installed, then the Flipper IR databases
  (downloaded on demand and cached, never bundled), then your own imports.
  Every bound code records its source and licence.
- **Auto-train**: use one transmitter to teach another learner, for example
  replay Broadlink-learned buttons into an ESPHome receiver so the codes become
  transmitter-neutral. Anything not heard is reported, never marked learned.
- **New remote heard**: when a room's receiver keeps hearing a remote that
  matches no device, people allowed to learn are offered to set it up.
- **Layouts and templates**: hide and reorder sections for yourself; save
  personal templates; people allowed to edit setup can share templates, which
  others follow live until they change their copy.
- **Who can use the remote**: everyone, admins only, or selected users, set in
  the integration options. Enforced by the integration on every call (sidebar
  panel, dashboard cards and the `send_command`/`run_action` actions when a
  person calls them); automations are not affected. Admins only also hides the
  sidebar entry from everyone else. Home Assistant's sidebar has no per-user
  list, so with selected users other people still see the entry but it opens
  to a no-access message; each person can hide it for themselves under
  Profile → "Change the order and hide items from the sidebar".
- **Permissions**: "learn" and "edit setup", each admins / everyone / selected
  users, set globally in the integration options with per-room overrides.
  Enforced by the integration on every call; the remote only hides what you
  can't use.
- **Import the old dashboard**: reads a button-card remote's YAML
  (`variables: remote_entity, device, command, char`) and its `input_text`
  learned-state helper into a Broadlink-backed room. The old dashboard and
  helpers are not changed.

## Install

1. In HACS (built into Home Assistant 2026.11 and later as Settings →
   Marketplace), add this repository as a custom repository of type
   Integration, then install **Universal Remote**. It installs the
   `remote_ua.zip` attached to the latest
   [release](https://github.com/GarbledMess/ha-remote-ua/releases).
2. Restart Home Assistant, then Settings → Devices & services → Add
   integration → **Universal Remote**.
3. Open **Remote** in the sidebar (reload the page or app once if it hasn't
   appeared). That's it.

**Updating.** A release that only changes the remote's screen (its notes say
"no restart needed") doesn't need a restart. Update it in HACS, then go to
Settings → Devices & services → Universal Remote → ⋮ → Reload, and refresh the
page or app. Releases that change the integration itself still need a restart.

To change who can use it, or the sidebar name and icon, or to turn the sidebar
entry off: Settings → Devices & services → Universal Remote → Configure
(the cog).

### Optional: a dashboard card

The same remote is also a dashboard card, handy for a wall tablet pinned to
one room. Add a card to a dashboard in the code (YAML) editor with:

```yaml
type: custom:remote-ua-card
room: living_room   # optional: pin to one area id
```

The remote is served by the integration from a versioned URL, so phones pick
up a new version after an update without clearing caches. There is no separate
dashboard resource to add.

Requires Home Assistant 2026.6 or later.

## Automations

- `remote_ua.send_command`: `device_id`, `command`, optional `repeat`.
- `remote_ua.run_action`: `area_id`, `action_id`.
- Event `remote_ua_new_remote_heard` when an unknown remote is heard in a room.

## Development

### Releases

Merging to `main` publishes a release automatically when the `version` in
`custom_components/remote_ua/manifest.json` has not been released yet. The tag
is the version (for example `0.1.1`) and the release carries `remote_ua.zip`,
built by `scripts/build_release.sh`. Pull requests that change the integration
or card must bump that version, and CI says so if they don't. Each pull request
also builds the zip and uploads it as a workflow artifact.

```bash
scripts/check.sh /path/to/python   # ruff, mypy, pytest, card build + browser tests
cd frontend && npm run build       # rebuild the bundled card
```

The card's browser tests run against fixtures produced by the real backend
(`UPDATE_CARD_FIXTURES=1 pytest tests/test_card_fixtures.py`) and save a
screenshot of each state they check.
