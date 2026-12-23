import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { afterEach, mock, test } from "node:test";
import { Window } from "happy-dom";
import { parse } from "yaml";

const window = new Window();
for (const key of ["HTMLElement", "CustomEvent", "customElements", "document"]) globalThis[key] = window[key];
globalThis.window = window;
await import("../dist/room-openings-card.js");
const Card = customElements.get("room-openings-card");

const NOW = Date.parse("2026-12-22T12:00:00Z");
const MINUTE = 60000;

const entity = (state, { age = 0, ...attributes } = {}) => ({
  state,
  attributes,
  last_changed: new Date(NOW - age).toISOString(),
});
const hassWith = (states, language = "de") => ({ states, locale: { language } });

function mount(config, hass) {
  const card = document.createElement("room-openings-card");
  card.setConfig(config);
  if (hass) card.hass = hass;
  document.body.append(card);
  return card;
}
const $ = (card, selector) => card.shadowRoot.querySelector(selector);
const $$ = (card, selector) => [...card.shadowRoot.querySelectorAll(selector)];
const names = (card) => $$(card, ".element-name").map((el) => el.textContent);
const colorOf = (button) => button.style.getPropertyValue("--state-color");

const single = { name: "Bad", windows: [{ entity: "binary_sensor.w" }] };
const two = { name: "Bad", windows: [{ entity: "a.a", name: "A" }, { entity: "b.b", name: "B" }] };

mock.timers.enable({ apis: ["Date", "setInterval"], now: NOW });
afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.lang = "";
  mock.timers.setTime(NOW);
});

test("ist registriert und steht mit allen Angaben in der Kartenauswahl", () => {
  assert.ok(Card);
  const entries = window.customCards.filter((card) => card.type === "room-openings-card");
  assert.equal(entries.length, 1);
  assert.equal(entries[0].name, "Room Openings Card");
  assert.ok(entries[0].description);
  assert.equal(entries[0].preview, true);
  assert.match(entries[0].documentationURL, /^https:\/\/github\.com\/.+\/room-openings-card$/);
});

test("Styles und Titelgröße bleiben in der jeweiligen Karte", () => {
  const a = mount({ ...single, title_size: "20px" });
  const b = mount(single);
  assert.equal($(a, "ha-card").style.getPropertyValue("--room-title-size"), "20px");
  assert.equal($(b, "ha-card").style.getPropertyValue("--room-title-size"), "14px");
  assert.equal(a.childNodes.length, 0);
  assert.equal(document.querySelectorAll("style").length, 0);
});

test("lehnt ungültige Konfigurationen verständlich ab", () => {
  const card = document.createElement("room-openings-card");
  assert.throws(() => card.setConfig({ windows: [{ entity: "a.a" }] }), /name/);
  assert.throws(() => card.setConfig({ name: "Bad" }), /windows.*doors.*garage/);
  assert.throws(() => card.setConfig({ name: "Bad", windows: [] }), /windows.*doors.*garage/);
  assert.throws(() => card.setConfig({ name: "Bad", doors: [{ name: "Tür" }] }), /entity/);
});

test("nimmt ein einzelnes Element ohne Liste an und zeigt eine kompakte Zeile", () => {
  const card = mount({ name: "Bad", windows: { entity: "a.a", name: "Links" } }, hassWith({ "a.a": entity("off") }));
  assert.equal($$(card, "button").length, 1);
  assert.equal($(card, ".single-name").textContent, "Bad");
  assert.equal($(card, ".room-title"), null);
});

test("zeigt mehrere Elemente unter dem Titel in fester Reihenfolge", () => {
  const card = mount(
    {
      name: "Bad",
      garage: [{ entity: "g.g", name: "G" }],
      doors: [{ entity: "d.d", name: "D" }],
      windows: [{ entity: "a.a", name: "A" }, { entity: "b.b", name: "B" }],
    },
    hassWith({}),
  );
  assert.equal($(card, ".room-title").textContent, "Bad");
  assert.deepEqual(names(card), ["A", "B", "D", "G"]);
});

test("verwendet ohne Namen den Entitätsnamen, sonst die Entitäts-ID", () => {
  const card = mount(
    { name: "Küche", windows: [{ entity: "a.a" }, { entity: "b.b" }, { entity: "a.a", name: "Eigener" }] },
    hassWith({ "a.a": entity("off", { friendly_name: "Küche links" }) }),
  );
  assert.deepEqual(names(card), ["Küche links", "b.b", "Eigener"]);
});

const ICON_BY_STATE = { offen: "mdi:garage-open", geschlossen: "mdi:garage", "nicht verfügbar": "mdi:garage-alert" };
for (const [state, text] of Object.entries({
  on: "offen",
  open: "offen",
  opening: "offen",
  closing: "offen",
  off: "geschlossen",
  closed: "geschlossen",
  unavailable: "nicht verfügbar",
  unknown: "nicht verfügbar",
})) {
  test(`Zustand ${state} ist ${text}`, () => {
    const card = mount({ name: "Tor", garage: [{ entity: "cover.g" }] }, hassWith({ "cover.g": entity(state) }));
    assert.ok($(card, "button").getAttribute("aria-label").startsWith(`Tor: ${text}`));
    assert.equal($(card, "ha-icon").getAttribute("icon"), ICON_BY_STATE[text]);
  });
}

test("fehlende Entität ist nicht verfügbar", () => {
  assert.equal($(mount(single, hassWith({})), "button").title, "Bad: nicht verfügbar");
});

test("Rahmen zeigt den Gesamtzustand", () => {
  const config = { ...two, open_color: "red", closed_color: "green", unavailable_color: "gray" };
  const border = (a, b) =>
    $(mount(config, hassWith({ "a.a": entity(a), "b.b": entity(b) })), "ha-card").style.border;
  assert.match(border("on", "unavailable"), /red/);
  assert.match(border("off", "on"), /red/);
  assert.match(border("off", "off"), /green/);
  assert.match(border("off", "unavailable"), /gray/);
});

test("Vorgaben und eigene Farben und Icons", () => {
  const states = hassWith({ "a.a": entity("on"), "b.b": entity("off") });
  const [a, b] = $$(mount(two, states), "button");
  assert.match(colorOf(a), /--error-color/);
  assert.match(colorOf(b), /--success-color/);
  assert.equal(a.querySelector("ha-icon").getAttribute("icon"), "mdi:window-open");

  const custom = mount(
    { ...two, open_color: "red", windows: [{ entity: "a.a", open_icon: "mdi:star" }, { entity: "b.b", closed_icon: "mdi:moon" }] },
    states,
  );
  assert.equal(colorOf($$(custom, "button")[0]), "red");
  assert.deepEqual($$(custom, "ha-icon").map((el) => el.getAttribute("icon")), ["mdi:star", "mdi:moon"]);
});

const DURATIONS = [
  [30000, "seit < 1 Min.", "for < 1 min"],
  [MINUTE, "seit 1 Min.", "for 1 min"],
  [12 * MINUTE, "seit 12 Min.", "for 12 min"],
  [60 * MINUTE, "seit 1 Std. 0 Min.", "for 1 h 0 min"],
  [24 * 60 * MINUTE - 1, "seit 23 Std. 59 Min.", "for 23 h 59 min"],
  [26 * 60 * MINUTE, "seit 1 T. 2 Std.", "for 1 d 2 h"],
];
for (const [age, de, en] of DURATIONS) {
  test(`Dauer ${de}`, () => {
    for (const [language, expected] of [["de", de], ["de-CH", de], ["en", en], ["fr", en]]) {
      const card = mount(single, hassWith({ "binary_sensor.w": entity("on", { age }) }, language));
      const duration = $(card, ".open-duration");
      assert.equal(duration.textContent, expected);
      assert.equal(duration.hidden, false);
    }
  });
}

test("keine Dauer bei geschlossen und nicht verfügbar", () => {
  for (const state of ["off", "unavailable"]) {
    const card = mount(single, hassWith({ "binary_sensor.w": entity(state, { age: MINUTE }) }));
    assert.equal($(card, ".open-duration").hidden, true);
    assert.equal($(card, ".open-duration").textContent, "");
  }
});

test("Zustände folgen der Sprache", () => {
  const title = (language) => $(mount(single, hassWith({ "binary_sensor.w": entity("off") }, language)), "button").title;
  assert.equal(title("de-CH"), "Bad: geschlossen");
  assert.equal(title("en"), "Bad: closed");
  assert.equal(title("fr"), "Bad: closed");
});

test("rendert nur bei Änderungen an eigenen Entitäten oder der Sprache", () => {
  const own = entity("off");
  const card = mount(single, hassWith({ "binary_sensor.w": own }));
  const update = mock.method(card, "_updateCard");
  card.hass = hassWith({ "binary_sensor.w": own, "light.x": entity("on") });
  assert.equal(update.mock.callCount(), 0);
  card.hass = hassWith({ "binary_sensor.w": entity("on") });
  assert.equal(update.mock.callCount(), 1);
  assert.match($(card, "button").title, /offen/);
  card.hass = { ...card._hass, locale: { language: "en" } };
  assert.match($(card, "button").title, /open/);
});

test("Timer aktualisiert die Dauer und endet mit der Karte", () => {
  const card = mount(single, hassWith({ "binary_sensor.w": entity("on") }));
  assert.equal($(card, ".open-duration").textContent, "seit < 1 Min.");
  mock.timers.tick(MINUTE);
  assert.equal($(card, ".open-duration").textContent, "seit 1 Min.");
  card.remove();
  const update = mock.method(card, "_updateCard");
  mock.timers.tick(5 * MINUTE);
  assert.equal(update.mock.callCount(), 0);
  document.body.append(card);
  assert.equal($(card, ".open-duration").textContent, "seit 6 Min.");
});

test("Klick öffnet den Detaildialog, Beschriftung nennt Name, Zustand und Dauer", () => {
  const config = { name: "Bad", windows: [{ entity: "a.a", name: "Links" }, { entity: "b.b" }] };
  const card = mount(config, hassWith({ "a.a": entity("on", { age: 5 * MINUTE }) }));
  const events = [];
  document.body.addEventListener("hass-more-info", (event) => events.push(event.detail), { once: true });
  const button = $(card, "button");
  assert.equal(button.type, "button");
  button.click();
  assert.deepEqual(events, [{ entityId: "a.a" }]);
  assert.equal(button.getAttribute("aria-label"), "Links: offen seit 5 Min.");
});

for (const [id, deviceClass, kind] of [
  ["binary_sensor.x", "window", "windows"],
  ["binary_sensor.x", "opening", "windows"],
  ["binary_sensor.x", "door", "doors"],
  ["binary_sensor.x", "garage_door", "garage"],
  ["cover.x", "garage", "garage"],
]) {
  test(`Startkonfiguration: ${id} (${deviceClass}) unter ${kind}`, () => {
    const hass = hassWith({
      "cover.blind": entity("open", { device_class: "blind" }),
      [id]: entity("off", { device_class: deviceClass }),
    });
    assert.deepEqual(Card.getStubConfig(hass, ["cover.blind"], [id]), { name: "Raum", [kind]: [{ entity: id }] });
  });
}

test("Startkonfiguration ohne passende Entität zeigt ein nicht verfügbares Fenster", () => {
  const hass = hassWith({ "light.x": entity("on") });
  const card = mount(Card.getStubConfig(hass, ["light.x"], []), hass);
  assert.equal($(card, "button").title, "Raum: nicht verfügbar");
  assert.equal($(card, "ha-icon").getAttribute("icon"), "mdi:window-closed-variant");
});

test("Editor bietet alle Einstellungen", () => {
  const { schema } = Card.getConfigForm();
  assert.deepEqual(schema.map(({ name }) => name), ["name", "windows", "doors", "garage", "appearance"]);
  for (const { selector } of schema.slice(1, 4)) {
    assert.equal(selector.object.multiple, true);
    assert.deepEqual(Object.keys(selector.object.fields), ["entity", "name", "open_icon", "closed_icon", "unavailable_icon"]);
    assert.deepEqual(selector.object.fields.entity.selector.entity.filter, [{ domain: ["binary_sensor", "cover"] }]);
  }
  assert.equal(schema[4].flatten, true);
  assert.deepEqual(schema[4].schema.map(({ name }) => name), ["title_size", "open_color", "closed_color", "unavailable_color"]);
});

test("Editor ist deutsch oder englisch beschriftet", () => {
  const label = (name) => Card.getConfigForm().computeLabel({ name });
  assert.equal(label("windows"), "Windows");
  document.documentElement.lang = "de";
  assert.equal(label("windows"), "Fenster");
  assert.equal(Card.getConfigForm().schema[1].selector.object.fields.entity.label, "Entität");
  const root = document.createElement("home-assistant");
  root.hass = hassWith({}, "en");
  document.body.append(root);
  assert.equal(label("windows"), "Windows");
  const { schema } = Card.getConfigForm();
  for (const { name } of [...schema, ...schema[4].schema]) assert.ok(label(name), name);
});

test("Editor lehnt die Kurzform ohne Liste ab", () => {
  const { assertConfig } = Card.getConfigForm();
  assert.throws(() => assertConfig({ name: "Bad", windows: { entity: "a.a" } }), /windows.*list/);
  assert.doesNotThrow(() => assertConfig(single));
});

for (const file of ["README.md", "README.de.md"]) {
  test(`Beispiele in ${file} sind gültig`, () => {
    const readme = readFileSync(new URL(`../${file}`, import.meta.url), "utf8");
    const examples = [...readme.matchAll(/```yaml\n(.*?)```/gs)].map(([, yaml]) => parse(yaml));
    assert.deepEqual(
      examples.map(({ type }) => type),
      [...Array(3).fill("custom:room-openings-card"), "custom:room-openings-alert"],
    );
    for (const { type, ...config } of examples) {
      const tag = type.replace("custom:", "");
      document.createElement(tag).setConfig(config);
      customElements.get(tag).getConfigForm().assertConfig(config);
    }
  });
}
