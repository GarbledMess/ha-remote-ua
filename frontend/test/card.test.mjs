// Card UI tests in a real browser, against fixtures produced by the real backend
// (tests/test_card_fixtures.py). Each test saves the screenshot it checked.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

const here = dirname(fileURLToPath(import.meta.url));
const shots = process.env.SCREENSHOT_DIR ?? join(here, "screenshots");
mkdirSync(shots, { recursive: true });
const fixture = (name) => JSON.parse(readFileSync(join(here, "fixtures", `${name}.json`), "utf8"));
const cardJs = readFileSync(join(here, "../../custom_components/remote_ua/frontend/remote-ua-card.js"), "utf8");
const stubsJs = readFileSync(join(here, ".build/ha-stubs.js"), "utf8");

const LIGHT = `--primary-color:#03a9f4;--primary-text-color:#212121;--secondary-text-color:#727272;--card-background-color:#fff;--secondary-background-color:#eef1f4;--divider-color:#e0e0e0;--text-primary-color:#fff;--error-color:#db4437;--success-color:#43a047;background:#f5f5f5;`;
const DARK = `--primary-color:#03a9f4;--primary-text-color:#e1e1e1;--secondary-text-color:#9b9b9b;--card-background-color:#1c1c1c;--secondary-background-color:#2a2d31;--divider-color:#3a3a3a;--text-primary-color:#fff;--error-color:#ef5350;--success-color:#66bb6a;background:#111;`;

let browser;
before(async () => {
  browser = await chromium.launch();
});
after(async () => {
  await browser?.close();
});

const FIRE_SUGGESTION = { entity_id: "media_player.living_room_fire_tv", name: "Fire TV", type: "streamer", platform: "androidtv", keymap: true };

async function mount({ role = "admin", dark = false, width = 390, height = 844, guess = "high", suggestions = [], pin = null, denied = false, panel = false, emptyRoom = false, lightsOnly = false, touch = false } = {}) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 2, hasTouch: touch, isMobile: touch });
  const data = {
    overview: fixture("overview_admin"),
    room: fixture(role === "admin" ? "room_admin" : "room_user"),
    transmitters: fixture("transmitters"),
    library: fixture("library"),
    identify: fixture("identify"),
    guess: fixture(guess === "low" ? "guess_low" : "guess_high"),
    suggestions,
    denied,
  };
  if (emptyRoom) data.room = { ...data.room, devices: [], actions: [], sections: [] };
  // A room with nothing set up yet, but lights in its Home Assistant area.
  if (lightsOnly) data.room = { ...data.room, devices: [], actions: [], sections: data.room.sections.filter((s) => s.kind === "lights") };
  if (role !== "admin") {
    data.overview.rooms = data.overview.rooms.map((r) => ({ ...r, permissions: { learn: false, edit: false, admin: false } }));
  }
  // A real origin, so the card can use localStorage (pinned screens).
  const body = `<!doctype html><html><head><meta name="viewport" content="width=device-width">
    <style>html,body{margin:0;font-family:Roboto,system-ui,sans-serif;${dark ? DARK : LIGHT}} #wrap{padding:12px}</style></head>
    <body><div id="wrap"></div></body></html>`;
  await page.route("http://card.test/**", (route) => route.fulfill({ contentType: "text/html", body }));
  await page.goto("http://card.test/");
  if (pin) await page.evaluate((pin) => window.localStorage.setItem("remote_ua.pinned_room", pin), pin);
  await page.addScriptTag({ content: stubsJs, type: "module" });
  await page.evaluate((data) => {
    window.__calls = [];
    window.__subs = {};
    let nextSub = 1;
    window.__hass = {
      user: { id: "u1", name: "Jack", is_admin: true },
      // The same entities the backend fixture put in the living room.
      states: {
        "light.ceiling": { state: "on", attributes: { friendly_name: "Ceiling", brightness: 153 } },
        "light.floor_lamp": { state: "off", attributes: { friendly_name: "Floor lamp" } },
        "light.tv_backlight": { state: "on", attributes: { friendly_name: "TV backlight", brightness: 51 } },
        "fan.living_room": { state: "on", attributes: { friendly_name: "Ceiling fan" } },
        "scene.movie_lights": { state: "unknown", attributes: { friendly_name: "Movie lights" } },
        "switch.tv_plug": { state: "on", attributes: { friendly_name: "TV plug" } },
        "switch.firestick_plug": { state: "off", attributes: { friendly_name: "Firestick plug" } },
        "switch.heater_plug": { state: "off", attributes: { friendly_name: "Heater plug" } },
        "switch.kettle": { state: "off", attributes: { friendly_name: "Kettle" } },
      },
      callWS: async (msg) => {
        window.__calls.push(msg);
        const t = msg.type.replace("remote_ua/", "");
        if (data.denied) throw { code: "unauthorized", message: "Unauthorized" };
        if (t === "overview") return data.overview;
        if (t === "room") return data.room;
        if (t === "transmitters") return data.transmitters;
        if (t === "library/search") return data.library;
        if (t === "identify") return data.identify;
        if (t === "suggestions") return data.suggestions;
        if (t === "guess") return data.guess;
        if (t === "user/update") {
          const { type, id, manual, ...changes } = msg;
          Object.assign(data.overview.user, changes);
          return null;
        }
        if (t === "device/create") return { device_id: "new_device", commands: 33 };
        if (t === "candidate/send") return { sent: true, heard: true };
        if (t === "bind") return { bound: ["power"], kept: [], missing: ["record", "guide"] };
        if (t === "send") {
          // window.__sendDelay makes sends slow, like a Fire TV over ADB.
          window.__inFlight = (window.__inFlight ?? 0) + 1;
          window.__maxInFlight = Math.max(window.__maxInFlight ?? 0, window.__inFlight);
          await new Promise((r) => setTimeout(r, window.__sendDelay ?? 0));
          window.__inFlight--;
          return { transmitter: "remote.living_room", heard: null };
        }
        if (t === "layout/save") return { template_id: "mine" };
        if (t === "firetv/pin") return null;
        if (t === "firetv/pair") {
          if (msg.pin !== "1234") throw { code: "home_assistant_error", message: "That PIN wasn't accepted" };
          return null;
        }
        if (t === "fast_keys/learn") {
          // window.__holdKey keeps one key's prompt up until the test has seen it.
          do await new Promise((r) => setTimeout(r, 100)); while (window.__holdKey === msg.command);
          return { learned: msg.command !== "menu", device: "Amazon Fire TV Remote" };
        }
        return null;
      },
      connection: {
        subscribeMessage: async (cb, msg) => {
          const id = nextSub++;
          window.__subs[msg.type.replace("remote_ua/", "")] = cb;
          return async () => {};
        },
      },
    };
  }, data);
  await page.addScriptTag({ content: cardJs, type: "module" });
  await page.evaluate(async ({ panel, width }) => {
    await customElements.whenDefined("remote-ua-card");
    if (panel) {
      // The sidebar panel, as Home Assistant creates it.
      const el = document.createElement("remote-ua-panel");
      el.panel = { config: { title: "Remote" } };
      el.narrow = width < 870;
      el.hass = window.__hass;
      document.getElementById("wrap").replaceWith(el);
      return;
    }
    const card = document.createElement("remote-ua-card");
    card.setConfig({ type: "custom:remote-ua-card" });
    card.hass = window.__hass;
    document.getElementById("wrap").appendChild(card);
  }, { panel, width });
  await page.waitForFunction(() => {
    const host = document.querySelector("remote-ua-panel")?.shadowRoot ?? document;
    const root = host.querySelector("remote-ua-card")?.shadowRoot;
    return root?.querySelector(".section") || root?.querySelector(".denied") || root?.querySelector(".found");
  });
  return page;
}

const card = (page) => page.locator("remote-ua-card");

test("combined room remote for an everyday user", async () => {
  const page = await mount({ role: "user" });
  const c = card(page);
  // Rooms come from HA areas; the user's combined remote shows role sections.
  await assert.doesNotReject(c.getByRole("tab", { name: "Living Room" }).waitFor());
  const sections = await c.locator(".section").evaluateAll((els) => els.map((e) => e.dataset.section));
  // Actions, power and input share one row at the top; volume and channels sit side by side.
  // The room's lights sit straight under that row.
  assert.deepEqual(sections.slice(0, 4), ["quick", "lights", "navigation", "volume"]);
  assert.ok(!sections.includes("channels") && sections.includes("numbers"));
  const quick = await c.locator('[data-section="quick"] button').evaluateAll((els) => els.map((e) => e.title));
  assert.deepEqual(quick, ["Movie night", "Power", "Input"]);
  // Without learn/edit permission there is no learn-mode toggle.
  assert.equal(await c.locator('button[title="Learn mode"]').count(), 0);
  // Buttons with no code are greyed out (the TV's 0 was left unlearned).
  assert.equal(await c.locator('button.missing[title="0"]').count(), 1);
  await page.screenshot({ path: join(shots, "01-room-remote-phone.png"), fullPage: true });
  await page.close();
});

test("pressing a button sends that device's command, with hold-to-repeat", async () => {
  const page = await mount({ role: "user" });
  const c = card(page);
  const vol = c.locator('.section[data-section="volume"] button[title="Vol +"]');
  await vol.hover();
  await page.mouse.down();
  await page.waitForTimeout(1800);
  await page.mouse.up();
  const sends = await page.evaluate(() => window.__calls.filter((m) => m.type === "remote_ua/send"));
  assert.ok(sends.length >= 3, `expected repeats, got ${sends.length}`);
  const room = fixture("room_user");
  assert.equal(sends[0].device_id, room.roles.volume, "volume goes to the soundbar");
  assert.equal(sends[0].command, "volume_up");
  await page.close();
});

const sendCount = (page) => page.evaluate(() => window.__calls.filter((m) => m.type === "remote_ua/send").length);

test("holding a button on a slow device never queues up repeats", async () => {
  const page = await mount({ role: "user" });
  await page.evaluate(() => (window.__sendDelay = 700));
  const vol = card(page).locator('.section[data-section="volume"] button[title="Vol +"]');
  await vol.hover();
  await page.mouse.down();
  await page.waitForTimeout(2000);
  await page.mouse.up();
  const atRelease = await sendCount(page);
  assert.ok(atRelease >= 2, `a hold still repeats, got ${atRelease}`);
  assert.ok(atRelease <= 4, `repeats wait for the last send, got ${atRelease} in 2s at 700ms each`);
  await page.waitForTimeout(1000);
  assert.equal(await sendCount(page), atRelease, "nothing more is sent after letting go");
  assert.equal(await page.evaluate(() => window.__maxInFlight), 1, "one send at a time");
  await page.close();
});

// Real touch input through the browser, so scrolling behaves as on a phone.
async function touchDrag(page, x, y, { dy = 0, holdMs = 0, settleMs = 100 } = {}) {
  const cdp = await page.context().newCDPSession(page);
  const at = (yy) => [{ x, y: yy, id: 1 }];
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: at(y) });
  if (holdMs) await page.waitForTimeout(holdMs);
  for (let i = 1; i <= 10 && dy; i++) {
    await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: at(y - (dy * i) / 10) });
    await page.waitForTimeout(16);
  }
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  if (settleMs) await page.waitForTimeout(settleMs);
}


test("touch: a drag that starts on a button scrolls the page and sends nothing", async () => {
  const page = await mount({ role: "user", panel: true, touch: true });
  const scroller = page.locator("remote-ua-panel .scroller");
  const box = await page.locator('remote-ua-card button[title="Down"]').boundingBox();
  await touchDrag(page, box.x + box.width / 2, box.y + box.height / 2, { dy: 300 });
  assert.ok((await scroller.evaluate((el) => el.scrollTop)) > 100, "the page scrolled");
  assert.equal(await sendCount(page), 0, "no button fired");
  // A still hold that then turns into a drag stops repeating once it moves.
  const vol = await page.locator('remote-ua-card button[title="Vol +"]').boundingBox();
  await touchDrag(page, vol.x + vol.width / 2, vol.y + vol.height / 2, { dy: 200, holdMs: 500 });
  const afterHold = await sendCount(page);
  await page.waitForTimeout(700);
  assert.equal(await sendCount(page), afterHold, "repeat stopped when the touch moved");
  await page.close();
});

test("touch: a tap that stops a scroll, or lands mid-scroll, sends nothing", async () => {
  const page = await mount({ role: "user", panel: true, touch: true });
  const scroller = page.locator("remote-ua-panel .scroller");
  const target = 'remote-ua-card button[title="Play/Pause"]';
  // Flick the page, then tap straight away, as you would to stop it.
  const start = await page.locator('remote-ua-card button[title="Down"]').boundingBox();
  await touchDrag(page, start.x + start.width / 2, start.y + start.height / 2, { dy: 250, settleMs: 0 });
  let box = await page.locator(target).boundingBox();
  await touchDrag(page, box.x + box.width / 2, box.y + box.height / 2, { settleMs: 0 });
  assert.equal(await sendCount(page), 0, "the tap only stopped the scroll");
  // A scroll that happens under a resting finger (the browser didn't cancel the touch).
  box = await page.locator(target).boundingBox();
  const cdp = await page.context().newCDPSession(page);
  await page.waitForTimeout(400);
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: box.x + 20, y: box.y + 20, id: 1 }] });
  await scroller.evaluate((el) => el.scrollBy(0, 60));
  await page.waitForTimeout(50);
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await page.waitForTimeout(600);
  assert.equal(await sendCount(page), 0, "the button moved under the finger, so no press");
  // Once the page is still, a tap works again.
  box = await page.locator(target).boundingBox();
  await touchDrag(page, box.x + box.width / 2, box.y + box.height / 2);
  assert.equal(await sendCount(page), 1, "a normal tap still sends");
  await page.close();
});

// ---- Scroll versus press, driven through Chromium's real touch input and
// scrolling (CDP), on a phone-sized page in the sidebar panel.

async function phone() {
  // Tall enough that the volume rocker is on screen under the room's lights.
  const page = await mount({ role: "user", panel: true, touch: true, height: 960 });
  const cdp = await page.context().newCDPSession(page);
  const scroller = page.locator("remote-ua-panel .scroller");
  const centre = async (title) => {
    const b = await page.locator(`remote-ua-card button[title="${title}"]`).first().boundingBox();
    return [b.x + b.width / 2, b.y + b.height / 2];
  };
  const touch = (type, x, y) =>
    cdp.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x, y, id: 1 }] });
  // A quick swipe: Chromium scrolls with the finger, then glides on after
  // the lift (checked: the page keeps moving for ~350 ms).
  const flick = async (x, y, dy) => {
    await touch("touchStart", x, y);
    for (let i = 1; i <= 8; i++) {
      await touch("touchMove", x, y + (dy * i) / 8);
      await page.waitForTimeout(8);
    }
    await touch("touchEnd");
  };
  const settle = async () => {
    let last = -1;
    for (let i = 0; i < 60; i++) {
      const top = await scroller.evaluate((el) => el.scrollTop);
      if (top === last) return;
      last = top;
      await page.waitForTimeout(50);
    }
  };
  const top = () => scroller.evaluate((el) => el.scrollTop);
  const toTop = () => scroller.evaluate((el) => el.scrollTo(0, 0));
  return { page, cdp, centre, touch, flick, settle, top, toTop };
}

test("touch: flicks that start on any kind of button never press it", async () => {
  const p = await phone();
  for (const title of ["Power", "Input", "Down", "OK", "Vol +", "Mute", "Ch +"]) {
    await p.toTop();
    await p.settle();
    const [x, y] = await p.centre(title);
    await p.flick(x, y, -240);
    await p.settle();
    assert.ok((await p.top()) > 50, `the page scrolled from ${title}`);
    assert.equal(await sendCount(p.page), 0, `flick from ${title} pressed nothing`);
  }
  // Flicks back down, starting on whatever is under the finger.
  for (let i = 0; i < 3; i++) {
    await p.flick(195, 600, 250);
    await p.settle();
  }
  assert.equal(await sendCount(p.page), 0, "flicks down pressed nothing");
  await p.page.close();
});

test("touch: slow drags, rest-then-drag and drag-off-the-button never press", async () => {
  const p = await phone();
  for (const title of ["Power", "Vol +", "Play/Pause"]) {
    await p.toTop();
    await p.settle();
    // A slow creep that only becomes a scroll later.
    let [x, y] = await p.centre(title);
    await p.touch("touchStart", x, y);
    for (let i = 1; i <= 30; i++) {
      await p.touch("touchMove", x, y - i * 2);
      await p.page.waitForTimeout(30);
    }
    await p.touch("touchEnd");
    await p.settle();
    assert.equal(await sendCount(p.page), 0, `slow drag on ${title}`);
    // Rest the finger (under the hold time), then scroll.
    await p.toTop();
    await p.settle();
    [x, y] = await p.centre(title);
    await p.touch("touchStart", x, y);
    await p.page.waitForTimeout(350);
    for (let i = 1; i <= 10; i++) {
      await p.touch("touchMove", x, y - i * 20);
      await p.page.waitForTimeout(16);
    }
    await p.touch("touchEnd");
    await p.settle();
    assert.equal(await sendCount(p.page), 0, `rest then drag on ${title}`);
  }
  // A long rest on a button that doesn't repeat, then a scroll: still nothing.
  await p.toTop();
  await p.settle();
  const [px, py] = await p.centre("Power");
  await p.touch("touchStart", px, py);
  await p.page.waitForTimeout(900);
  for (let i = 1; i <= 10; i++) {
    await p.touch("touchMove", px, py - i * 20);
    await p.page.waitForTimeout(16);
  }
  await p.touch("touchEnd");
  await p.settle();
  assert.equal(await sendCount(p.page), 0, "long rest on Power then scroll");
  // Slide from one button onto another and lift there.
  await p.toTop();
  await p.settle();
  const [ax, ay] = await p.centre("Back");
  const [bx, by] = await p.centre("Home");
  await p.touch("touchStart", ax, ay);
  for (let i = 1; i <= 10; i++) {
    await p.touch("touchMove", ax + ((bx - ax) * i) / 10, ay + ((by - ay) * i) / 10);
    await p.page.waitForTimeout(16);
  }
  await p.touch("touchEnd");
  await p.page.waitForTimeout(200);
  assert.equal(await sendCount(p.page), 0, "slid from Back to Home");
  await p.page.close();
});

test("touch: a tap during a flick's glide stops it; taps after it settles work", async () => {
  const p = await phone();
  const [x, y] = await p.centre("Down");
  await p.flick(x, y, -300);
  // Tap straight away, while the page is still gliding.
  const gliding = await p.top();
  await p.page.waitForTimeout(30);
  assert.ok((await p.top()) > gliding, "the page is still gliding");
  const [tx, ty] = await p.centre("Mute");
  await p.touch("touchStart", tx, ty);
  await p.touch("touchEnd");
  await p.settle();
  assert.equal(await sendCount(p.page), 0, "the tap only stopped the glide");
  await p.page.waitForTimeout(400);
  await p.toTop();
  await p.settle();
  await p.page.waitForTimeout(400);
  for (const title of ["Power", "Mute", "OK"]) {
    const [cx, cy] = await p.centre(title);
    await p.touch("touchStart", cx, cy);
    await p.page.waitForTimeout(60);
    await p.touch("touchEnd");
    await p.page.waitForTimeout(80);
  }
  const sends = await p.page.evaluate(() => window.__calls.filter((m) => m.type === "remote_ua/send").map((m) => m.command));
  assert.deepEqual(sends, ["power", "mute", "ok"], "each tap sends exactly once");
  await p.page.close();
});

test("touch: holding a repeating button for a second repeats, and scrolling stops it at once", async () => {
  const p = await phone();
  const [x, y] = await p.centre("Vol +");
  // Under a second is not a hold yet: lifting then counts as one tap.
  await p.touch("touchStart", x, y);
  await p.page.waitForTimeout(900);
  assert.equal(await sendCount(p.page), 0, "nothing at 0.9s");
  await p.touch("touchEnd");
  await p.page.waitForTimeout(100);
  assert.equal(await sendCount(p.page), 1, "lifting before a second is one tap");
  await p.page.evaluate(() => (window.__calls.length = 0));
  await p.touch("touchStart", x, y);
  await p.page.waitForTimeout(2000);
  const held = await sendCount(p.page);
  assert.ok(held >= 3, `a still hold repeats (${held})`);
  for (let i = 1; i <= 10; i++) {
    await p.touch("touchMove", x, y - i * 20);
    await p.page.waitForTimeout(16);
  }
  const afterMove = await sendCount(p.page);
  await p.page.waitForTimeout(800);
  await p.touch("touchEnd");
  assert.ok(afterMove - held <= 1, "at most one in-flight repeat after moving");
  assert.equal(await sendCount(p.page), afterMove, "nothing more once it moved");
  // A still hold on a button that doesn't repeat sends once, on lift.
  const before = await sendCount(p.page);
  await p.settle();
  const [px, py] = await p.centre("Mute");
  await p.touch("touchStart", px, py);
  await p.page.waitForTimeout(1000);
  assert.equal(await sendCount(p.page), before, "nothing while held");
  await p.touch("touchEnd");
  await p.page.waitForTimeout(100);
  assert.equal(await sendCount(p.page), before + 1, "once on lift");
  await p.page.close();
});

test("touch: a tap sends once and a still hold repeats", async () => {
  const page = await mount({ role: "user", touch: true });
  const box = await page.locator('remote-ua-card button[title="Vol +"]').boundingBox();
  const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
  await touchDrag(page, x, y);
  assert.equal(await sendCount(page), 1, "a tap sends once");
  await touchDrag(page, x, y, { holdMs: 2100 });
  assert.ok((await sendCount(page)) >= 4, "a hold repeats");
  await page.close();
});

test("rockers: the buttons fill the rocker, with no empty space below", async () => {
  for (const tab of [null, "TV"]) {
    const page = await mount({ role: "user" });
    const c = card(page);
    if (tab) await c.locator(".tab", { hasText: /^\s*TV\s*$/ }).click();
    const gaps = await c.locator(".rocker").evaluateAll((els) =>
      els.map((r) => r.getBoundingClientRect().bottom - r.lastElementChild.getBoundingClientRect().bottom),
    );
    assert.ok(gaps.length >= 2, "volume and channel rockers");
    for (const g of gaps) assert.ok(Math.abs(g) < 1, `gap under rocker: ${g}px`);
    await page.close();
  }
});

test("each device keeps its full remote", async () => {
  const page = await mount({ role: "user" });
  const c = card(page);
  await c.locator(".tab", { hasText: /^\s*TV\s*$/ }).click();
  await c.locator('button[title="Settings"]').waitFor();
  assert.ok((await c.locator(".section").count()) >= 5);
  await page.screenshot({ path: join(shots, "02-device-remote-tv.png"), fullPage: true });
  await page.close();
});

test("edit mode: devices and codes for someone allowed to learn and edit", async () => {
  const page = await mount({ role: "admin" });
  const c = card(page);
  await c.locator('button[title="Edit"]').click();
  await c.locator(".panel .tab", { hasText: "Devices" }).click();
  await c.locator("ua-devices-panel .row", { hasText: "TV" }).first().click();
  await c.locator("ua-devices-panel button", { hasText: "Learn missing buttons" }).waitFor();
  const pills = await c.locator("ua-devices-panel .pill").allTextContents();
  assert.ok(pills.some((p) => /\d+\/\d+/.test(p)));
  await page.screenshot({ path: join(shots, "03-edit-devices.png"), fullPage: true });
  await page.close();
});

test("edit mode: room setup with roles, actions, receivers and permissions", async () => {
  const page = await mount({ role: "admin" });
  const c = card(page);
  await c.locator('button[title="Edit"]').click();
  await c.locator(".panel .tab", { hasText: "Room setup" }).click();
  await c.locator("ua-room-panel h3", { hasText: "Permissions in this room" }).waitFor();
  // Every part of the Room remote starts on the default and can go to any device, or be off.
  const volume = c.locator("ua-room-panel .row", { hasText: "Volume" }).locator("select");
  assert.match(await volume.locator("option:checked").textContent(), /^Default \(TV\)/);
  await c.getByText("Pick which device each part of the Room remote uses.").waitFor();
  await page.screenshot({ path: join(shots, "04-edit-room-setup.png"), fullPage: true });
  await volume.selectOption("off");
  const update = await page.evaluate(() => window.__calls.findLast((m) => m.type === "remote_ua/room/update"));
  assert.equal(update.roles.volume, "off");
  await page.close();
});

test("layout edit hides a section and saves only for this user", async () => {
  const page = await mount({ role: "user" });
  const c = card(page);
  await c.locator('button[title="Edit"]').click();
  const tabs = await c.locator(".panel .tab").allTextContents();
  assert.deepEqual(tabs, ["Layout"], "no setup tabs without permission");
  await c.locator('[data-layout-row="numbers"] button[title="Hide"]').click();
  await page.screenshot({ path: join(shots, "05-edit-layout.png"), fullPage: true });
  await c.locator("button", { hasText: "Save my layout" }).click();
  const saved = await page.evaluate(() => window.__calls.find((m) => m.type === "remote_ua/layout/save"));
  assert.ok(saved.layout.sections.find((s) => s.id === "numbers").hidden);
  await page.close();
});

test("an admin saves the layout for everyone in the room", async () => {
  const page = await mount({ role: "admin" });
  const c = card(page);
  await c.locator('button[title="Edit"]').click();
  await c.locator(".panel .tab", { hasText: "Layout" }).click();
  await c.locator('[data-layout-row="numbers"] button[title="Hide"]').click();
  await page.screenshot({ path: join(shots, "05b-layout-set-default.png"), fullPage: true });
  await c.locator("button", { hasText: "Set default" }).click();
  const saved = await page.evaluate(() => window.__calls.find((m) => m.type === "remote_ua/layout/save_default"));
  assert.ok(saved.layout.sections.find((s) => s.id === "numbers").hidden);
  await page.close();
});

test("an everyday user cannot set the default", async () => {
  const page = await mount({ role: "user" });
  const c = card(page);
  await c.locator('button[title="Edit"]').click();
  assert.equal(await c.locator("button", { hasText: "Set default" }).count(), 0);
  await page.close();
});

test("add device: press power, identify, test and bind", async () => {
  const page = await mount({ role: "admin" });
  const c = card(page);
  await c.locator('button[title="Edit"]').click();
  await c.locator(".panel .tab", { hasText: "Devices" }).click();
  await c.locator("button", { hasText: "Add device" }).click();
  await c.locator("ua-add-device input").first().fill("Bedroom TV");
  await page.screenshot({ path: join(shots, "06-add-device-basics.png") });
  await c.locator("ua-add-device button", { hasText: "Next" }).click();
  await c.locator("ua-add-device .big-prompt").waitFor();
  await page.screenshot({ path: join(shots, "07-add-device-press-power.png") });
  const identify = fixture("identify");
  await page.evaluate(() => {
    window.__subs.capture({ receiver: "infrared.living_room_receiver", code: { timings: [4500, -4500], frequency: 38000, identity: { protocol: "samsung32", address: 1799, command: 64770, bits: 32 }, label: "Samsung32 0x07 / 0x02" } });
    window.__subs.capture({ receiver: "infrared.living_room_receiver", code: { timings: [4500, -4500], frequency: 38000, identity: { protocol: "samsung32", address: 1799, command: 63495, bits: 32 }, label: "Samsung32 0x07 / 0x07" } });
  });
  await c.locator("ua-add-device button", { hasText: "Next" }).click();
  const text = await c.locator("ua-add-device .match").first().textContent();
  assert.match(text, new RegExp(`Looks like ${identify[0].name}, matched 2 of 2`));
  await c.locator("ua-add-device button", { hasText: "Test power" }).click();
  await c.getByText("Did the device react?").waitFor();
  await page.screenshot({ path: join(shots, "08-add-device-match.png") });
  await c.locator("ua-add-device button", { hasText: "Yes, use these codes" }).click();
  const bind = await page.evaluate(() => window.__calls.find((m) => m.type === "remote_ua/bind"));
  assert.equal(bind.set_id, identify[0].id);
  await page.close();
});

test("guided learning walks missing buttons", async () => {
  const page = await mount({ role: "admin" });
  const c = card(page);
  await c.locator('button[title="Learn mode"]').click();
  await c.locator('button.learnable[title="0"]').click();
  await c.getByText("Press 0 on your remote.").waitFor();
  await page.screenshot({ path: join(shots, "09-learn-mode.png") });
  await page.close();
});

test("dark theme", async () => {
  const page = await mount({ role: "user", dark: true });
  await page.screenshot({ path: join(shots, "10-room-remote-dark.png"), fullPage: true });
  await page.close();
});

test("Fire TV: a network device with its apps (stage 2)", async () => {
  const page = await mount({ role: "user" });
  const c = card(page);
  // On the combined remote, apps and playback come from the Fire TV.
  const room = fixture("room_user");
  const fire = room.devices.find((d) => d.name === "Fire TV");
  assert.equal(room.roles.apps, fire.id);
  assert.equal(room.roles.playback, fire.id);
  await c.locator(".tab", { hasText: "Fire TV" }).click();
  const apps = await c.locator('[data-section$=":apps"] button').evaluateAll((els) => els.map((e) => e.title));
  assert.deepEqual(apps, ["Netflix", "Prime Video", "YouTube", "Disney+", "Plex", "BBC iPlayer"]);
  assert.equal(await c.locator(".section button.missing").count(), 0, "every Fire TV button works");
  await page.screenshot({ path: join(shots, "11-fire-tv-remote.png"), fullPage: true });
  await c.locator('button[title="Netflix"]').hover();
  await page.mouse.down();
  await page.mouse.up();
  const send = await page.evaluate(() => window.__calls.find((m) => m.type === "remote_ua/send"));
  assert.deepEqual([send.device_id, send.command], [fire.id, "app_netflix"]);
  await page.close();
});

test("add device: a Fire TV found in the room needs no IR", async () => {
  const page = await mount({ role: "admin", suggestions: [FIRE_SUGGESTION] });
  const c = card(page);
  await c.locator('button[title="Edit"]').click();
  await c.locator(".panel .tab", { hasText: "Devices" }).click();
  await c.locator("button", { hasText: "Add device" }).click();
  await c.locator("ua-add-device .chip", { hasText: "Fire TV" }).click();
  await c.getByText("Controlled over the network").waitFor();
  assert.equal(await c.locator("ua-add-device select").count(), 1, "no transmitter picker");
  await page.screenshot({ path: join(shots, "12-add-network-device.png") });
  await c.locator("ua-add-device button", { hasText: "Next" }).click();
  await c.getByText("33 buttons set up from Fire TV. Nothing to learn.").waitFor();
  const create = await page.evaluate(() => window.__calls.find((m) => m.type === "remote_ua/device/create"));
  assert.deepEqual([create.backend, create.entity_id, create.device_type], ["network", FIRE_SUGGESTION.entity_id, "streamer"]);
  await page.close();
});

test("edit a network device: apps and hand-set commands", async () => {
  const page = await mount({ role: "admin" });
  const c = card(page);
  await c.locator('button[title="Edit"]').click();
  await c.locator(".panel .tab", { hasText: "Devices" }).click();
  await c.locator("ua-devices-panel .row", { hasText: "Fire TV" }).first().click();
  await c.getByText("Apps on the remote").waitFor();
  await c.locator('ua-devices-panel [data-command="settings"] button', { hasText: "Set" }).click();
  await c.locator("ua-devices-panel input").first().fill("input keyevent 176");
  await c.locator("ua-devices-panel .row", { hasText: "Fire TV" }).first().evaluate((el) => el.scrollIntoView());
  await page.screenshot({ path: join(shots, "13-edit-network-device.png") });
  await c.locator("ua-devices-panel input").first().scrollIntoViewIfNeeded();
  await page.screenshot({ path: join(shots, "13b-set-network-command.png") });
  await c.locator("ua-devices-panel button", { hasText: "Save" }).click();
  const set = await page.evaluate(() => window.__calls.find((m) => m.type === "remote_ua/code/network"));
  assert.deepEqual([set.command, set.action], ["settings", { kind: "remote", command: "input keyevent 176" }]);
  await c.locator("ua-devices-panel [data-apps] .chip", { hasText: "Plex" }).click();
  const update = await page.evaluate(() => window.__calls.findLast((m) => m.type === "remote_ua/device/update"));
  assert.deepEqual(update.apps, ["Netflix", "Amazon Video", "com.amazon.firetv.youtube", "com.disney.disneyplus", "bbc.iplayer.android"]);
  // Apps show friendly names and icons, not package ids, and no system packages.
  const chips = await c.locator("ua-devices-panel [data-apps] .chip").evaluateAll((els) => els.map((e) => e.textContent.trim()));
  assert.deepEqual(chips, ["Netflix", "Prime Video", "YouTube", "Disney+", "Plex", "BBC iPlayer", "Home"]);
  const icons = await c.locator("ua-devices-panel [data-apps] .chip ha-icon").evaluateAll((els) => els.map((e) => e.icon));
  assert.equal(icons[0], "mdi:netflix");
  await page.close();
});

test("Fire TV fast control: pair with a PIN shown on the TV, no remote needed", async () => {
  const page = await mount({ role: "admin" });
  const c = card(page);
  await c.locator('button[title="Edit"]').click();
  await c.locator(".panel .tab", { hasText: "Devices" }).click();
  await c.locator("ua-devices-panel .row", { hasText: "Fire TV" }).first().click();
  const ft = c.locator("ua-devices-panel [data-firetv]");
  await ft.getByText("No remote needed").waitFor();
  await ft.scrollIntoViewIfNeeded();
  await page.screenshot({ path: join(shots, "28-firetv-pair-off.png") });
  await ft.locator("button", { hasText: "Show PIN on the TV" }).click();
  const pin = ft.locator("input");
  await pin.fill("9999");
  await ft.locator("button", { hasText: "Pair" }).click();
  await ft.getByText("That PIN wasn't accepted").waitFor();
  await pin.fill("1234");
  await page.screenshot({ path: join(shots, "29-firetv-pin.png") });
  await pin.press("Enter");
  await ft.getByText("Paired. Keys now go straight to the Fire TV.").waitFor();
  const calls = await page.evaluate(() => window.__calls.filter((m) => m.type.startsWith("remote_ua/firetv/")).map((m) => [m.type, m.pin]));
  assert.deepEqual(calls, [["remote_ua/firetv/pin", undefined], ["remote_ua/firetv/pair", "9999"], ["remote_ua/firetv/pair", "1234"]]);
  await page.close();
});

test("Fire TV fast control is offered on the remote itself, not only in its setup", async () => {
  const page = await mount({ role: "admin" });
  const c = card(page);
  const banner = c.locator("[data-firetv-banner]");
  await banner.getByText("can respond much faster").waitFor();
  await page.screenshot({ path: join(shots, "30-firetv-banner.png") });
  await banner.locator("button", { hasText: "Show PIN on the TV" }).click();
  const pin = banner.locator("input");
  await pin.fill("9999");
  await banner.locator("button", { hasText: "Pair" }).click();
  await banner.getByText("That PIN wasn't accepted").waitFor();
  await pin.fill("1234");
  await page.screenshot({ path: join(shots, "31-firetv-banner-pin.png") });
  await pin.press("Enter");
  await c.locator(".toast", { hasText: "Paired." }).waitFor();
  const calls = await page.evaluate(() => window.__calls.filter((m) => m.type.startsWith("remote_ua/firetv/")).map((m) => [m.type, m.pin]));
  assert.deepEqual(calls, [["remote_ua/firetv/pin", undefined], ["remote_ua/firetv/pair", "9999"], ["remote_ua/firetv/pair", "1234"]]);
  await page.close();

  // "Not now" puts it away on this screen, and an everyday user never sees it.
  const again = await mount({ role: "admin" });
  const b2 = card(again).locator("[data-firetv-banner]");
  await b2.locator("button", { hasText: "Not now" }).click();
  assert.equal(await b2.count(), 0);
  await again.close();
  const user = await mount({ role: "user" });
  await card(user).locator(".section").first().waitFor();
  assert.equal(await card(user).locator("[data-firetv-banner]").count(), 0);
  await user.close();
});

test("Fire TV fast keys: learn each key from the TV's own remote", async () => {
  const page = await mount({ role: "admin" });
  const c = card(page);
  await c.locator('button[title="Edit"]').click();
  await c.locator(".panel .tab", { hasText: "Devices" }).click();
  await c.locator("ua-devices-panel .row", { hasText: "Fire TV" }).first().click();
  const fast = c.locator("ua-devices-panel [data-fast-keys]");
  await fast.getByText("Have the Fire TV's own remote?").waitFor();
  await fast.scrollIntoViewIfNeeded();
  await page.screenshot({ path: join(shots, "25-fast-keys-off.png") });
  await page.evaluate(() => (window.__holdKey = "down"));
  await fast.locator("button", { hasText: "Learn from the TV's remote" }).click();
  await fast.getByText("Press Down on the TV's own remote now").waitFor();
  await page.screenshot({ path: join(shots, "26-fast-keys-learning.png") });
  await page.evaluate(() => (window.__holdKey = null));
  await fast.getByText("10 fast keys learned.").waitFor({ timeout: 10000 });
  const asked = await page.evaluate(() => window.__calls.filter((m) => m.type === "remote_ua/fast_keys/learn").map((m) => m.command));
  assert.deepEqual(asked, ["up", "down", "left", "right", "ok", "back", "home", "menu", "play_pause", "rewind", "fast_forward"]);
  assert.equal(await fast.locator(".chip.missed").count(), 1, "the key it didn't hear is marked");
  await page.screenshot({ path: join(shots, "27-fast-keys-done.png") });
  await page.close();
});

test("room guess: a confident guess opens that room, marked as guessed (stage 3)", async () => {
  const page = await mount({ role: "user" });
  const c = card(page);
  assert.equal(await c.locator(".rooms .chip.on ha-icon").count(), 1, "map marker on the guessed room");
  assert.equal(await c.locator(".banner.unsure").count(), 0);
  await page.close();
});

test("room guess: unsure keeps the last room and puts the picker up front", async () => {
  const page = await mount({ role: "user", guess: "low" });
  const c = card(page);
  await c.getByText("Not sure which room you're in. Pick one:").waitFor();
  assert.equal(await c.locator(".rooms.prominent").count(), 1);
  await page.screenshot({ path: join(shots, "14-room-unsure.png") });
  // Areas with nothing a remote could drive wait under "More rooms".
  assert.equal(await c.locator(".rooms button.chip", { hasText: "Bedroom" }).count(), 0);
  await c.locator("select.more").selectOption({ label: "Bedroom" });
  const upd = await page.evaluate(() => window.__calls.findLast((m) => m.type === "remote_ua/user/update"));
  assert.equal(upd.manual, true, "a tap is a manual pick");
  assert.equal(await c.locator(".banner.unsure").count(), 0);
  await page.close();
});

test("room choice settings and pinning a wall tablet", async () => {
  const page = await mount({ role: "user" });
  const c = card(page);
  await c.locator('button[title="Edit"]').click();
  await c.locator('select[data-field="hold"]').selectOption("guess_after");
  const upd = await page.evaluate(() => window.__calls.findLast((m) => m.type === "remote_ua/user/update"));
  assert.equal(upd.hold, "guess_after");
  await c.getByText("Keep this screen on Living Room").click();
  assert.equal(await page.evaluate(() => window.localStorage.getItem("remote_ua.pinned_room")), fixture("room_user").area_id);
  assert.equal(await c.locator(".rooms").count(), 0, "a pinned screen hides the room picker");
  await c.locator("h3", { hasText: "Room choice" }).scrollIntoViewIfNeeded();
  await page.screenshot({ path: join(shots, "15-room-choice-settings.png") });
  await page.close();
});

test("a pinned screen does not guess", async () => {
  const page = await mount({ role: "user", pin: "living_room" });
  const calls = await page.evaluate(() => window.__calls.map((m) => m.type));
  assert.ok(!calls.includes("remote_ua/guess"));
  await page.close();
});

test("sidebar panel: the remote full page, with a menu button on phones", async () => {
  const page = await mount({ role: "user", panel: true });
  const p = page.locator("remote-ua-panel");
  await assert.doesNotReject(p.locator(".toolbar", { hasText: "Remote" }).waitFor());
  await assert.doesNotReject(p.locator("remote-ua-card").getByRole("tab", { name: "Living Room" }).waitFor());
  // The menu button asks Home Assistant to open the sidebar.
  await page.evaluate(() => document.addEventListener("hass-toggle-menu", () => (window.__menu = true)));
  await p.getByRole("button", { name: "Sidebar" }).click();
  assert.equal(await page.evaluate(() => window.__menu), true);
  await page.screenshot({ path: join(shots, "16-sidebar-panel-phone.png") });
  await page.close();
});

test("no access: the integration refuses the user and the remote says so", async () => {
  const page = await mount({ role: "user", denied: true });
  const c = card(page);
  await assert.doesNotReject(c.getByText("You don't have access to the remote").waitFor());
  assert.equal(await c.locator(".section").count(), 0);
  await page.screenshot({ path: join(shots, "17-no-access.png") });
  await page.close();
});

test("an empty room offers what is already in Home Assistant, one tap to add", async () => {
  const suggestions = [
    { kind: "broadlink", entity_id: null, remote_entity: "remote.bedroom_remote", broadlink_device: "tv", learned: 24, name: "TV", type: "tv", platform: "broadlink", keymap: false, area_id: "living_room", area_name: "Living Room", here: true },
    { kind: "broadlink", entity_id: null, remote_entity: "remote.bedroom_remote", broadlink_device: "soundbar", learned: 8, name: "Soundbar", type: "soundbar", platform: "broadlink", keymap: false, area_id: "living_room", area_name: "Living Room", here: true },
    { ...FIRE_SUGGESTION, kind: "network", area_id: "living_room", area_name: "Living Room", here: true },
    { kind: "network", entity_id: "media_player.lounge_tv", name: "Lounge TV", type: "tv", platform: "androidtv_remote", keymap: true, area_id: "lounge", area_name: "Lounge", here: false },
  ];
  const page = await mount({ emptyRoom: true, suggestions });
  const c = card(page);
  await c.getByText("Already in Home Assistant").waitFor();
  await assert.doesNotReject(c.getByText("24 learned on remote.bedroom_remote").waitFor());
  await assert.doesNotReject(c.getByText("in Lounge", { exact: false }).waitFor());
  await page.screenshot({ path: join(shots, "18-found-devices.png"), fullPage: true });
  await c.locator('[data-found="remote.bedroom_remote:tv"] button').click();
  const create = await page.evaluate(() => window.__calls.findLast((m) => m.type === "remote_ua/device/create"));
  assert.deepEqual(
    { backend: create.backend, transmitter: create.transmitter, broadlink_device: create.broadlink_device, import_learned: create.import_learned },
    { backend: "broadlink", transmitter: "remote.bedroom_remote", broadlink_device: "tv", import_learned: true },
  );
  await page.close();
});

test("arrows and menus all go to one device, and you choose which", async () => {
  const page = await mount({ role: "user" });
  const c = card(page);
  const room = fixture("room_user");
  const fire = room.devices.find((d) => d.name === "Fire TV").id;
  const tv = room.devices.find((d) => d.name === "TV").id;
  const group = c.getByRole("radiogroup", { name: "Arrows and menus control" });
  await group.waitFor();
  assert.equal(await group.getByRole("radio", { name: "Fire TV" }).getAttribute("aria-checked"), "true");
  // Every on-screen section points at the same device.
  const owners = room.sections.filter((s) => ["navigation", "menu", "playback", "apps"].includes(s.role)).map((s) => s.device_id);
  assert.deepEqual([...new Set(owners)], [fire]);
  await page.screenshot({ path: join(shots, "19-controls-one-device.png") });
  await group.getByRole("radio", { name: "TV", exact: true }).click();
  const call = await page.evaluate(() => window.__calls.findLast((m) => m.type === "remote_ua/room/focus"));
  assert.deepEqual({ area_id: call.area_id, device_id: call.device_id }, { area_id: room.area_id, device_id: tv });
  await page.close();
});

// ---- Home Assistant entities on the remote: the room's lights and added controls.

const controlCalls = (page) => page.evaluate(() => window.__calls.filter((m) => m.type === "remote_ua/control").map(({ id, type, area_id, ...rest }) => rest));

test("room lights: found from the area, one switch for all, a dimmer, and each light", async () => {
  const page = await mount({ role: "user" });
  const c = card(page);
  const lights = c.locator('.section[data-section="lights"]');
  // Found by the backend from the Living Room area; state comes live from Home Assistant.
  await assert.doesNotReject(lights.getByText("2 of 3 on").waitFor());
  assert.equal(await lights.locator(".pct").textContent(), "40%", "average brightness of the lights that are on");
  assert.deepEqual(await lights.locator(".light-list button").evaluateAll((els) => els.map((e) => e.title)), ["Ceiling", "Floor lamp", "TV backlight"]);
  await lights.screenshot({ path: join(shots, "20-room-lights.png") });
  await lights.locator('button[title="Lights"]').click();
  await lights.locator('button[title="Floor lamp"]').click();
  const track = await lights.locator(".dimmer .track").boundingBox();
  await page.mouse.click(track.x + track.width * 0.75, track.y + track.height / 2);
  assert.deepEqual(await controlCalls(page), [
    { target: "lights", action: "press" },
    { target: "light.floor_lamp", action: "press" },
    { target: "lights", action: "brightness", value: 75 },
  ]);
  // Switching all of them off shows at once, from Home Assistant's state.
  await page.evaluate(() => {
    const card = document.querySelector("remote-ua-card");
    const states = { ...window.__hass.states };
    for (const id of ["light.ceiling", "light.tv_backlight"]) states[id] = { state: "off", attributes: { friendly_name: states[id].attributes.friendly_name } };
    card.hass = { ...window.__hass, states };
  });
  await assert.doesNotReject(lights.getByText("0 of 3 on").waitFor());
  await page.close();
});

test("touch: flicks that start on the lights or their dimmer never switch or dim them", async () => {
  const page = await mount({ role: "user", panel: true, touch: true });
  const scroller = page.locator("remote-ua-panel .scroller");
  for (const sel of ['button[title="Lights"]', 'button[title="Ceiling"]', '.dimmer']) {
    await scroller.evaluate((el) => el.scrollTo(0, 0));
    await page.waitForTimeout(400);
    const box = await page.locator(`remote-ua-card .section[data-section="lights"] ${sel}`).boundingBox();
    await touchDrag(page, box.x + box.width / 2, box.y + box.height / 2, { dy: 240, settleMs: 500 });
    assert.ok((await scroller.evaluate((el) => el.scrollTop)) > 50, `the page scrolled from ${sel}`);
  }
  assert.deepEqual(await controlCalls(page), [], "nothing switched or dimmed");
  // A plain tap still switches them.
  await scroller.evaluate((el) => el.scrollTo(0, 0));
  await page.waitForTimeout(400);
  const box = await page.locator('remote-ua-card button[title="Lights"]').boundingBox();
  await touchDrag(page, box.x + box.width / 2, box.y + box.height / 2);
  assert.deepEqual(await controlCalls(page), [{ target: "lights", action: "press" }]);
  // Sliding sideways along the dimmer sets the brightness, once, on lift.
  const track = await page.locator('remote-ua-card .dimmer .track').boundingBox();
  const cdp = await page.context().newCDPSession(page);
  const y = track.y + track.height / 2;
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: track.x + 10, y, id: 1 }] });
  for (let i = 1; i <= 10; i++) {
    await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: track.x + 10 + ((track.width * 0.9 - 10) * i) / 10, y, id: 1 }] });
    await page.waitForTimeout(16);
  }
  assert.equal((await controlCalls(page)).length, 1, "nothing sent while sliding");
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await page.waitForTimeout(100);
  const calls = await controlCalls(page);
  assert.equal(calls.length, 2);
  assert.equal(calls[1].action, "brightness");
  assert.ok(Math.abs(calls[1].value - 90) <= 2, `about 90% (${calls[1].value})`);
  await page.close();
});

test("entity controls added to the room show their state and press", async () => {
  const page = await mount({ role: "user" });
  const c = card(page);
  const section = c.locator('.section[data-section="entities"]');
  await assert.doesNotReject(section.getByText("Controls").waitFor());
  assert.equal(await section.locator('button[title="Ceiling fan"] .state').textContent(), "On");
  assert.equal(await section.locator('button[title="Movie lights"] .state').count(), 0, "a scene has no state to show");
  await section.screenshot({ path: join(shots, "21-entity-controls.png") });
  await section.locator('button[title="Ceiling fan"]').click();
  await section.locator('button[title="Movie lights"]').click();
  assert.deepEqual(await controlCalls(page), [
    { target: "fan.living_room", action: "press" },
    { target: "scene.movie_lights", action: "press" },
  ]);
  await page.close();
});

test("a room with lights but no remote set up yet still shows them", async () => {
  const page = await mount({ lightsOnly: true, suggestions: [{ ...FIRE_SUGGESTION, kind: "network", here: true }] });
  const c = card(page);
  await assert.doesNotReject(c.locator('.section[data-section="lights"]').waitFor());
  await assert.doesNotReject(c.getByText("Already in Home Assistant").waitFor());
  await page.screenshot({ path: join(shots, "22-lights-only-room.png"), fullPage: true });
  await page.close();
});

test("room setup: choose the room's lights and add entity controls", async () => {
  const page = await mount({ role: "admin" });
  const c = card(page);
  await c.locator('button[title="Edit"]').click();
  await c.locator(".panel .tab", { hasText: "Room setup" }).click();
  const lights = c.locator('ua-room-panel [data-setup="lights"]');
  const controls = c.locator('ua-room-panel [data-setup="controls"]');
  await lights.waitFor();
  await c.locator("ua-room-panel h3", { hasText: "Room lights" }).scrollIntoViewIfNeeded();
  await page.screenshot({ path: join(shots, "23-setup-lights-controls.png") });
  await controls.screenshot({ path: join(shots, "24-setup-controls-list.png") });
  // Leave the TV backlight out of the group.
  await lights.locator(".row", { hasText: "TV backlight" }).locator("input").uncheck();
  let update = await page.evaluate(() => window.__calls.findLast((m) => m.type === "remote_ua/room/update"));
  assert.deepEqual(update.lights, { enabled: true, exclude: ["light.tv_backlight"] });
  // Add the kettle switch as a control.
  await controls.locator("input").fill("switch.kettle");
  await controls.getByRole("button", { name: "Add" }).click();
  update = await page.evaluate(() => window.__calls.findLast((m) => m.type === "remote_ua/room/update"));
  assert.deepEqual(update.entities, ["fan.living_room", "scene.movie_lights", "switch.kettle"]);
  await page.close();
});

test("layout: lights and controls can be moved or hidden like any section", async () => {
  const page = await mount({ role: "user" });
  const c = card(page);
  await c.locator('button[title="Edit"]').click();
  const row = c.locator('[data-layout-row="lights"]');
  await assert.doesNotReject(row.getByText("Lights").waitFor());
  await assert.doesNotReject(c.locator('[data-layout-row="entities"]').getByText("Controls").waitFor());
  await row.locator('button[title="Hide"]').click();
  await c.getByRole("button", { name: "Save my layout" }).click();
  const save = await page.evaluate(() => window.__calls.findLast((m) => m.type === "remote_ua/layout/save"));
  assert.equal(save.layout.sections.find((s) => s.id === "lights").hidden, true);
  await page.close();
});

test("room plugs: media ones show; on takes a tap, off takes two", async () => {
  const page = await mount({ role: "user" });
  const c = card(page);
  const plugs = c.locator('.section[data-section="plugs"]');
  await plugs.waitFor();
  assert.deepEqual(await plugs.locator("button").evaluateAll((els) => els.map((e) => e.title)), ["Firestick plug", "TV plug"]);
  await plugs.screenshot({ path: join(shots, "32-room-plugs.png") });
  await plugs.locator('button[title="Firestick plug"]').click();
  const tv = plugs.locator('button[title="TV plug"]');
  await tv.click();
  await plugs.getByText("Tap again to turn off").waitFor();
  assert.deepEqual(await controlCalls(page), [{ target: "switch.firestick_plug", action: "turn_on" }], "one tap doesn't cut the TV's power");
  await plugs.screenshot({ path: join(shots, "33-room-plugs-confirm.png") });
  // Left alone, it forgets the first tap.
  await plugs.getByText("Tap again to turn off").waitFor({ state: "detached", timeout: 6000 });
  await tv.click();
  assert.equal((await controlCalls(page)).length, 1);
  await tv.click();
  assert.deepEqual((await controlCalls(page))[1], { target: "switch.tv_plug", action: "turn_off" });
  await page.close();
});

test("room setup: add or hide a plug with a tick", async () => {
  const page = await mount({ role: "admin" });
  const c = card(page);
  await c.locator('button[title="Edit"]').click();
  await c.locator(".panel .tab", { hasText: "Room setup" }).click();
  const plugs = c.locator('ua-room-panel [data-setup="plugs"]');
  await c.locator("ua-room-panel h3", { hasText: "Room plugs" }).scrollIntoViewIfNeeded();
  const box = (name) => plugs.locator(".row", { hasText: name }).locator("input");
  assert.deepEqual([await box("TV plug").isChecked(), await box("Firestick plug").isChecked(), await box("Heater plug").isChecked()], [true, true, false]);
  await plugs.screenshot({ path: join(shots, "34-setup-plugs.png") });
  const last = () => page.evaluate(() => window.__calls.findLast((m) => m.type === "remote_ua/room/update").plugs);
  await box("Heater plug").check();
  assert.deepEqual(await last(), { enabled: true, show: ["switch.heater_plug"], hide: [] });
  await box("TV plug").uncheck();
  assert.deepEqual(await last(), { enabled: true, show: [], hide: ["switch.tv_plug"] });
  await page.close();
});
