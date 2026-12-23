import assert from "node:assert/strict";
import { afterEach, beforeEach, mock, test } from "node:test";
import { Window } from "happy-dom";

const window = new Window({ url: "http://ha.local/dash/heizung" });
for (const key of ["HTMLElement", "CustomEvent", "customElements", "document"]) globalThis[key] = window[key];
globalThis.window = window;

let sounds = 0;
let allowed = true;
let context;
class FakeAudioContext {
  constructor() {
    context = this;
    this.state = allowed ? "running" : "suspended";
    this.currentTime = 0;
  }
  resume() {
    if (allowed) {
      this.state = "running";
      this.onstatechange?.();
    }
    return Promise.resolve();
  }
  createOscillator() {
    return { frequency: {}, connect() {}, start: () => (sounds += 0.25), stop() {} };
  }
  createGain() {
    return { gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect() {} };
  }
}
window.AudioContext = FakeAudioContext;

const START = Date.parse("2026-12-23T12:00:00Z");
const MINUTE = 60000;
mock.timers.enable({ apis: ["Date", "setInterval"], now: START });

let load = 0;
// Loads the module as after a reload of the page: storage stays, everything else starts anew.
async function reload() {
  document.body.replaceChildren();
  const define = customElements.define;
  const get = customElements.get;
  let Alert;
  customElements.get = () => undefined;
  customElements.define = (type, element) => {
    if (type === "room-openings-alert") Alert = element;
  };
  await import(`../dist/room-openings-card.js?${++load}`);
  customElements.define = define;
  customElements.get = get;
  tag = `alert-${load}`;
  customElements.define(tag, Alert);
  return Alert;
}
let tag;
let Alert;
let hidden = false;
Object.defineProperty(document, "hidden", { get: () => hidden });

// In small steps, because the clock jumps to the end of each tick.
const tick = (minutes) => {
  for (let i = 0; i < minutes * 6; i++) mock.timers.tick(MINUTE / 6);
};
const entity = (state, attributes = {}) => ({ state, attributes, last_changed: new Date(Date.now()).toISOString() });
const hassWith = (states, language = "de") => ({ states, locale: { language } });
function mount(config, hass) {
  const card = document.createElement(tag);
  card.setConfig(config);
  card.hass = hass;
  document.body.append(card);
  return card;
}
const $ = (card, selector) => card.shadowRoot.querySelector(selector);
const text = (card) => $(card, "ha-card").textContent;
const config = { windows: [{ entity: "w.bad", name: "Bad" }, { entity: "w.flur", name: "Flur" }], sound: true, repeat: true };
const open = (language) => hassWith({ "w.bad": entity("on"), "w.flur": entity("off") }, language);

beforeEach(async () => {
  allowed = true;
  hidden = false;
  window.localStorage.clear();
  Alert = await reload();
  sounds = 0;
});
afterEach(() => document.body.replaceChildren());

test("lehnt ungültige Konfigurationen verständlich ab", () => {
  const set = (extra) => () => document.createElement(tag).setConfig({ ...config, ...extra });
  assert.throws(() => document.createElement(tag).setConfig({}), /windows.*doors.*garage/);
  assert.throws(set({ windows: [{ name: "x" }] }), /entity/);
  for (const key of ["alert_after", "repeat_after"]) {
    for (const value of [0, -1, "5", NaN]) assert.throws(set({ [key]: value }), new RegExp(key));
  }
  assert.doesNotThrow(set({ alert_after: 0.5 }));
});

test("Hinweis erscheint nach 15 Minuten und verschwindet beim Schließen", () => {
  const events = [];
  const listener = (event) => events.push(event.detail.value);
  document.body.addEventListener("card-visibility-changed", listener);
  const card = mount(config, open());
  assert.equal(card.connectedWhileHidden, true);
  assert.equal(card.hasAttribute("hidden"), true);
  tick(14);
  assert.equal(card.hasAttribute("hidden"), true);
  tick(1);
  assert.equal(card.hasAttribute("hidden"), false);
  assert.match(text(card), /Zu lange offen.*Bad.*seit 15 Min\./);
  assert.doesNotMatch(text(card), /Flur/);
  tick(1);
  assert.match(text(card), /seit 16 Min\./);
  card.hass = hassWith({ "w.bad": entity("off") });
  assert.equal(card.hasAttribute("hidden"), true);
  assert.deepEqual(events, [false, true, false]);
  document.body.removeEventListener("card-visibility-changed", listener);
});

test("nicht verfügbare Öffnungen werden nicht gemeldet", () => {
  const card = mount(config, hassWith({ "w.bad": entity("unavailable") }));
  tick(30);
  assert.equal(card.hasAttribute("hidden"), true);
  assert.equal(sounds, 0);
});

test("beim Bearbeiten sichtbar und ohne Ton", () => {
  const card = mount(config, open());
  card.preview = true;
  assert.equal(card.hasAttribute("hidden"), false);
  assert.match(text(card), /Nichts ist zu lange offen/);
  tick(20);
  assert.match(text(card), /Bad/);
  assert.equal(sounds, 0);
  card.preview = false;
  assert.equal(sounds, 1);
});

test("Hinweis ist sonst englisch, Klick öffnet Details", () => {
  const card = mount(config, open("fr"));
  tick(15);
  assert.match(text(card), /Open for too long.*Bad.*for 15 min.*Acknowledge/);
  let detail;
  document.body.addEventListener("hass-more-info", (event) => (detail = event.detail), { once: true });
  $(card, ".opening").click();
  assert.deepEqual(detail, { entityId: "w.bad" });
});

test("Ton nach 15, 20 und 25 Minuten", () => {
  mount(config, open());
  for (const [minutes, expected] of [[14, 0], [1, 1], [4, 1], [1, 2], [4, 2], [1, 3]]) {
    tick(minutes);
    assert.equal(sounds, expected);
  }
});

test("eigene Zeiten", () => {
  mount({ ...config, alert_after: 2, repeat_after: 1 }, open());
  tick(4);
  assert.equal(sounds, 3);
});

test("ohne Angabe Hinweis nach 15 Minuten, aber weder Ton noch Knopf", () => {
  allowed = false;
  const card = mount({ windows: config.windows }, open());
  tick(30);
  assert.match(text(card), /Bad/);
  assert.equal(sounds, 0);
  assert.equal($(card, ".acknowledge"), null);
  assert.equal($(card, ".blocked"), null);
});

test("Ton ohne Wiederholung erklingt einmal", () => {
  mount({ ...config, repeat: undefined }, open());
  tick(60);
  assert.equal(sounds, 1);
});

test("Öffnungen übersteuern die Karte", () => {
  const [bad, flur] = config.windows;
  const both = () => hassWith({ "w.bad": entity("on"), "w.flur": entity("on") });
  const run = (extra, expected) => {
    document.body.replaceChildren();
    sounds = 0;
    const card = mount(extra, both());
    for (const [minutes, count] of expected) {
      tick(minutes);
      assert.equal(sounds, count);
    }
    return card;
  };
  // Nur ein Fenster mit Ton, eigener Zeit und Wiederholung.
  const card = run({ windows: [{ ...bad, sound: true, repeat: true, alert_after: 30, repeat_after: 10 }, flur] }, [
    [15, 0], [14, 0], [1, 1], [9, 1], [1, 2],
  ]);
  assert.match(text(card), /Bad.*Flur/);
  // Ton für die Karte, ein Fenster ausgenommen.
  run({ windows: [bad, { ...flur, sound: false, alert_after: 5 }], sound: true }, [[14, 0], [1, 1], [30, 1]]);
  const invalid = { windows: [{ ...bad, alert_after: 0 }] };
  assert.throws(() => document.createElement(tag).setConfig(invalid), /alert_after/);
});

test("gleichzeitig fällige Öffnungen ergeben einen Ton, spätere einen eigenen", () => {
  const both = hassWith({ "w.bad": entity("on"), "w.flur": entity("on") });
  mount(config, both);
  tick(15);
  assert.equal(sounds, 1);
  document.body.replaceChildren();
  sounds = 0;
  const bad = entity("on");
  const card = mount(config, hassWith({ "w.bad": bad }));
  tick(2);
  card.hass = hassWith({ "w.bad": bad, "w.flur": entity("on") });
  tick(13);
  assert.equal(sounds, 1);
  tick(2);
  assert.equal(sounds, 2);
});

test("erneutes Öffnen beginnt von vorn", () => {
  const card = mount(config, open());
  tick(16);
  card.hass = hassWith({ "w.bad": entity("off") });
  card.hass = open();
  tick(14);
  assert.equal(sounds, 1);
  tick(1);
  assert.equal(sounds, 2);
});

test("Seitenwechsel und mehrere Karten lösen keinen zusätzlichen Ton aus", () => {
  const hass = open();
  const first = mount(config, hass);
  tick(15);
  tick(1);
  first.remove();
  mount(config, hass);
  mount(config, hass);
  assert.equal(sounds, 1);
  tick(3);
  assert.equal(sounds, 1);
  tick(1);
  assert.equal(sounds, 2);
});

test("im Hintergrund kein Ton, danach genau einer", () => {
  mount(config, open());
  hidden = true;
  tick(30);
  assert.equal(sounds, 0);
  hidden = false;
  document.dispatchEvent(new window.Event("visibilitychange"));
  assert.equal(sounds, 1);
});

test("gesperrter Ton wird angezeigt und nach einer Berührung nachgeholt", () => {
  allowed = false;
  const card = mount(config, open());
  tick(15);
  assert.equal(sounds, 0);
  assert.equal($(card, ".blocked").textContent, "Tippen, um den Ton einzuschalten");
  allowed = true;
  window.dispatchEvent(new window.Event("touchend"));
  assert.equal(sounds, 1);
  assert.equal($(card, ".blocked"), null);
});

test("Quittieren beendet den Ton auf allen Seiten und nach dem Neuladen", async () => {
  const hass = open();
  const card = mount(config, hass);
  tick(15);
  $(card, ".acknowledge").click();
  assert.match(text(card), /Bad.*quittiert/);
  assert.equal($(card, ".acknowledge"), null);
  tick(20);
  card.remove();
  mount(config, hass);
  tick(20);
  assert.equal(sounds, 1);
  await reload();
  const reloaded = mount(config, hass);
  tick(20);
  assert.equal(sounds, 1);
  assert.match(text(reloaded), /quittiert/);
});

test("nach dem Quittieren warnen ein weiteres Fenster und erneutes Öffnen", () => {
  const bad = entity("on");
  const card = mount(config, hassWith({ "w.bad": bad }));
  tick(15);
  $(card, ".acknowledge").click();
  card.hass = hassWith({ "w.bad": bad, "w.flur": entity("on") });
  tick(15);
  assert.equal(sounds, 2);
  $(card, ".acknowledge").click();
  tick(10);
  assert.equal(sounds, 2);
  card.hass = hassWith({ "w.bad": entity("off") });
  assert.deepEqual(Object.keys(JSON.parse(window.localStorage.getItem("room-openings-alert:acknowledged"))), ["w.flur"]);
  card.hass = open();
  tick(15);
  assert.equal(sounds, 3);
});

test("Kartenauswahl, Startkonfiguration und Editor", () => {
  const entry = window.customCards.find(({ type }) => type === "room-openings-alert");
  assert.match(entry.name, /Room Openings/);
  assert.ok(entry.description && entry.preview && entry.documentationURL);
  const hass = hassWith({ "binary_sensor.t": entity("off", { device_class: "door" }) });
  assert.deepEqual(Alert.getStubConfig(hass, ["binary_sensor.t"]), { doors: [{ entity: "binary_sensor.t" }] });
  const form = Alert.getConfigForm();
  assert.deepEqual(
    form.schema.map(({ name }) => name),
    ["windows", "doors", "garage", "alert_after", "sound", "repeat", "repeat_after"],
  );
  assert.deepEqual(Object.keys(form.schema[0].selector.object.fields), [
    "entity", "name", "open_icon", "alert_after", "sound", "repeat", "repeat_after",
  ]);
  for (const field of form.schema) assert.ok(form.computeLabel(field), field.name);
  assert.throws(() => form.assertConfig({ windows: { entity: "a.a" } }), /list/);
});
