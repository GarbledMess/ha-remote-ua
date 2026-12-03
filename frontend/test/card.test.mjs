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

async function mount({ role = "admin", dark = false, width = 390, height = 844 } = {}) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 2 });
  const data = {
    overview: fixture("overview_admin"),
    room: fixture(role === "admin" ? "room_admin" : "room_user"),
    transmitters: fixture("transmitters"),
    library: fixture("library"),
    identify: fixture("identify"),
  };
  if (role !== "admin") {
    data.overview.rooms = data.overview.rooms.map((r) => ({ ...r, permissions: { learn: false, edit: false, admin: false } }));
  }
  await page.setContent(`<!doctype html><html><head><meta name="viewport" content="width=device-width">
    <style>html,body{margin:0;font-family:Roboto,system-ui,sans-serif;${dark ? DARK : LIGHT}} #wrap{padding:12px}</style></head>
    <body><div id="wrap"></div></body></html>`);
  await page.addScriptTag({ content: stubsJs, type: "module" });
  await page.evaluate((data) => {
    window.__calls = [];
    window.__subs = {};
    let nextSub = 1;
    window.__hass = {
      user: { id: "u1", name: "Jack", is_admin: true },
      callWS: async (msg) => {
        window.__calls.push(msg);
        const t = msg.type.replace("remote_ua/", "");
        if (t === "overview") return data.overview;
        if (t === "room") return data.room;
        if (t === "transmitters") return data.transmitters;
        if (t === "library/search") return data.library;
        if (t === "identify") return data.identify;
        if (t === "suggestions") return [];
        if (t === "device/create") return { device_id: "new_device" };
        if (t === "candidate/send") return { sent: true, heard: true };
        if (t === "bind") return { bound: ["power"], kept: [], missing: ["record", "guide"] };
        if (t === "send") return { transmitter: "remote.living_room", heard: null };
        if (t === "layout/save") return { template_id: "mine" };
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
  await page.evaluate(async () => {
    await customElements.whenDefined("remote-ua-card");
    const card = document.createElement("remote-ua-card");
    card.setConfig({ type: "custom:remote-ua-card" });
    card.hass = window.__hass;
    document.getElementById("wrap").appendChild(card);
  });
  await page.waitForFunction(() => document.querySelector("remote-ua-card")?.shadowRoot?.querySelector(".section"));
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
  assert.deepEqual(sections.slice(0, 3), ["quick", "navigation", "volume"]);
  assert.ok(!sections.includes("channels") && sections.includes("numbers"));
  const quick = await c.locator('[data-section="quick"] button').evaluateAll((els) => els.map((e) => e.title));
  assert.deepEqual(quick, ["Movie night", "Power", "Input"]);
  // Without learn/edit permission there is no learn-mode toggle.
  assert.equal(await c.locator('button[title="Learn mode"]').count(), 0);
  // Buttons with no code are greyed out (record was left unlearned).
  assert.equal(await c.locator('button.missing[title="Record"]').count(), 1);
  await page.screenshot({ path: join(shots, "01-room-remote-phone.png"), fullPage: true });
  await page.close();
});

test("pressing a button sends that device's command, with hold-to-repeat", async () => {
  const page = await mount({ role: "user" });
  const c = card(page);
  const vol = c.locator('.section[data-section="volume"] button[title="Vol +"]');
  await vol.hover();
  await page.mouse.down();
  await page.waitForTimeout(1100);
  await page.mouse.up();
  const sends = await page.evaluate(() => window.__calls.filter((m) => m.type === "remote_ua/send"));
  assert.ok(sends.length >= 3, `expected repeats, got ${sends.length}`);
  const room = fixture("room_user");
  assert.equal(sends[0].device_id, room.roles.volume, "volume goes to the soundbar");
  assert.equal(sends[0].command, "volume_up");
  await page.close();
});

test("each device keeps its full remote", async () => {
  const page = await mount({ role: "user" });
  const c = card(page);
  await c.locator(".tab", { hasText: "TV" }).click();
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
  await page.screenshot({ path: join(shots, "04-edit-room-setup.png"), fullPage: true });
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
  await c.locator('button.learnable[title="Record"]').click();
  await c.getByText("Press Record on your remote.").waitFor();
  await page.screenshot({ path: join(shots, "09-learn-mode.png") });
  await page.close();
});

test("dark theme", async () => {
  const page = await mount({ role: "user", dark: true });
  await page.screenshot({ path: join(shots, "10-room-remote-dark.png"), fullPage: true });
  await page.close();
});
