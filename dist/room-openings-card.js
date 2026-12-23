const TEXTS = {
  en: {
    open: "open",
    closed: "closed",
    unavailable: "unavailable",
    since: (duration) => `for ${duration}`,
    underOneMinute: "< 1 min",
    minutes: (m) => `${m} min`,
    hours: (h, m) => `${h} h ${m} min`,
    days: (d, h) => `${d} d ${h} h`,
    stubName: "Room",
    listRequired: (key) => `The visual editor needs '${key}' to be a list. Put a dash in front of the item to use it.`,
    labels: {
      name: "Name",
      windows: "Windows",
      doors: "Doors",
      garage: "Garage doors",
      appearance: "Appearance",
      title_size: "Title size (e.g. 14px)",
      open_color: "Color when open",
      closed_color: "Color when closed",
      unavailable_color: "Color when unavailable",
      entity: "Entity",
      open_icon: "Icon when open",
      closed_icon: "Icon when closed",
      unavailable_icon: "Icon when unavailable",
      alert_after: "Alert after (default: 15)",
      repeat: "Repeat the sound",
      repeat_after: "Repeat every (default: 5)",
      sound: "Play a sound",
      opening_alert_after: "Alert after (default: as for the card)",
      opening_repeat_after: "Repeat every (default: as for the card)",
    },
    alert: {
      title: "Open for too long",
      none: "Nothing has been open for too long",
      acknowledge: "Acknowledge",
      acknowledged: "acknowledged",
      blocked: "Tap to turn on the sound",
    },
  },
  de: {
    open: "offen",
    closed: "geschlossen",
    unavailable: "nicht verfügbar",
    since: (duration) => `seit ${duration}`,
    underOneMinute: "< 1 Min.",
    minutes: (m) => `${m} Min.`,
    hours: (h, m) => `${h} Std. ${m} Min.`,
    days: (d, h) => `${d} T. ${h} Std.`,
    stubName: "Raum",
    listRequired: (key) => `Der visuelle Editor braucht bei '${key}' eine Liste. Setze dafür einen Bindestrich vor das Element.`,
    labels: {
      name: "Name",
      windows: "Fenster",
      doors: "Türen",
      garage: "Garagentore",
      appearance: "Aussehen",
      title_size: "Titelgröße (z. B. 14px)",
      open_color: "Farbe für offen",
      closed_color: "Farbe für geschlossen",
      unavailable_color: "Farbe für nicht verfügbar",
      entity: "Entität",
      open_icon: "Icon für offen",
      closed_icon: "Icon für geschlossen",
      unavailable_icon: "Icon für nicht verfügbar",
      alert_after: "Warnen nach (Standard: 15)",
      repeat: "Ton wiederholen",
      repeat_after: "Wiederholen alle (Standard: 5)",
      sound: "Ton abspielen",
      opening_alert_after: "Warnen nach (Standard: wie Karte)",
      opening_repeat_after: "Wiederholen alle (Standard: wie Karte)",
    },
    alert: {
      title: "Zu lange offen",
      none: "Nichts ist zu lange offen",
      acknowledge: "Quittieren",
      acknowledged: "quittiert",
      blocked: "Tippen, um den Ton einzuschalten",
    },
  },
};

const STATES = {
  on: "open",
  open: "open",
  opening: "open",
  closing: "open",
  off: "closed",
  closed: "closed",
};

const COLORS = {
  open: "var(--error-color, #db4437)",
  closed: "var(--success-color, #43a047)",
  unavailable: "var(--disabled-text-color, #9e9e9e)",
};

const ICONS = {
  windows: { open: "mdi:window-open", closed: "mdi:window-closed", unavailable: "mdi:window-closed-variant" },
  doors: { open: "mdi:door-open", closed: "mdi:door-closed", unavailable: "mdi:door" },
  garage: { open: "mdi:garage-open", closed: "mdi:garage", unavailable: "mdi:garage-alert" },
};

// Order in which the openings are shown.
const KINDS = ["windows", "doors", "garage"];

const KIND_BY_DEVICE_CLASS = {
  window: "windows",
  opening: "windows",
  door: "doors",
  garage_door: "garage",
  garage: "garage",
  gate: "garage",
};

const STYLES = `
  :host { display:block; }
  .room-card { box-sizing:border-box; overflow:hidden; transition:border-color 180ms ease-in-out; }
  .room-card.multi { padding:6px; }
  .room-title { padding:4px 8px 6px; color:var(--primary-text-color); font-size:var(--room-title-size); line-height:18px; font-weight:500; }
  .element-grid { display:grid; grid-template-columns:repeat(var(--element-count),minmax(0,1fr)); gap:6px; }
  .element-button { box-sizing:border-box; min-width:0; min-height:88px; padding:10px 4px 8px; border:1px solid var(--state-color); border-radius:var(--ha-card-border-radius,12px); background:var(--ha-card-background,var(--card-background-color)); color:var(--primary-text-color); font:inherit; cursor:pointer; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:7px; transition:border-color 180ms ease-in-out,background-color 180ms ease-in-out; }
  .single-button { box-sizing:border-box; width:100%; min-height:66px; padding:10px 14px; border:0; border-radius:inherit; background:transparent; color:var(--primary-text-color); font:inherit; cursor:pointer; text-align:left; display:grid; grid-template-columns:38px minmax(0,1fr); grid-template-rows:auto auto; column-gap:12px; row-gap:2px; align-content:center; }
  .element-button:hover,.single-button:hover { background:color-mix(in srgb,var(--primary-text-color) 5%,transparent); }
  .element-button:focus-visible,.single-button:focus-visible { outline:2px solid var(--primary-color); outline-offset:-3px; }
  .icon-wrap { width:38px; height:38px; flex:0 0 38px; border-radius:50%; display:grid; place-items:center; background:color-mix(in srgb,var(--state-color) 18%,transparent); }
  ha-icon { width:24px; height:24px; color:var(--state-color); }
  .element-name,.single-name { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; color:var(--state-color); font-weight:500; }
  .element-name { width:100%; font-size:13px; line-height:16px; text-align:center; }
  .single-name { grid-column:2; grid-row:1; min-width:0; font-size:var(--room-title-size); line-height:18px; }
  .open-duration { display:block; color:var(--secondary-text-color); font-size:11px; line-height:14px; text-align:center; font-variant-numeric:tabular-nums; }
  .open-duration[hidden] { display:none; }
  .single-button .icon-wrap { grid-column:1; grid-row:1 / span 2; }
  .single-button .open-duration { grid-column:2; grid-row:2; text-align:left; white-space:nowrap; }
`;

const languageOf = (hass) => hass?.locale?.language || hass?.language;

const textsFor = (language) => (/^de\b/i.test(language || "") ? TEXTS.de : TEXTS.en);

// The form editor gets no hass object, so its language comes from the page.
const editorTexts = () =>
  textsFor(languageOf(document.querySelector("home-assistant")?.hass) || document.documentElement.lang);

const asList = (value) => (Array.isArray(value) ? value : value ? [value] : []);

function parseElements(config) {
  const elements = KINDS.flatMap((kind) => asList(config?.[kind]).map((element) => ({ ...element, kind })));
  if (!elements.length) throw new Error("Add at least one item to 'windows', 'doors' or 'garage'");
  if (elements.some((element) => !element.entity)) {
    throw new Error("Every item in 'windows', 'doors' and 'garage' needs an 'entity'");
  }
  return elements;
}

const stateOf = (hass, entityId) => STATES[hass.states?.[entityId]?.state] || "unavailable";

const nameOf = (hass, element) =>
  element.name || hass.states?.[element.entity]?.attributes?.friendly_name || element.entity;

// Home Assistant sets hass on every state change in the whole system.
const hassChanged = (previous, hass, elements) =>
  !previous ||
  languageOf(previous) !== languageOf(hass) ||
  elements?.some(({ entity }) => previous.states?.[entity] !== hass?.states?.[entity]);

function durationText(elapsed, texts) {
  if (!(elapsed >= 0)) return "";
  const minutes = Math.floor(elapsed / 60000);
  if (minutes < 1) return texts.underOneMinute;
  if (minutes < 60) return texts.minutes(minutes);
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return texts.hours(hours, minutes % 60);
  return texts.days(Math.floor(hours / 24), hours % 24);
}

const showMoreInfo = (node, entityId) =>
  node.dispatchEvent(new CustomEvent("hass-more-info", { bubbles: true, composed: true, detail: { entityId } }));

function findOpening(hass, entities) {
  const kindOf = (entityId) =>
    /^(binary_sensor|cover)\./.test(entityId)
      ? KIND_BY_DEVICE_CLASS[hass?.states?.[entityId]?.attributes?.device_class]
      : undefined;
  const entity = entities.find(kindOf);
  return { [entity ? kindOf(entity) : "windows"]: [{ entity: entity || "binary_sensor.window" }] };
}

function openingsSchema(labels, icons, extraFields) {
  const fields = {
    entity: {
      label: labels.entity,
      required: true,
      selector: { entity: { filter: [{ domain: ["binary_sensor", "cover"] }] } },
    },
    name: { label: labels.name, selector: { text: {} } },
  };
  for (const key of icons) fields[key] = { label: labels[key], selector: { icon: {} } };
  Object.assign(fields, extraFields);
  return KINDS.map((name) => ({
    name,
    selector: { object: { multiple: true, label_field: "name", description_field: "entity", fields } },
  }));
}

const assertLists = (texts) => (config) => {
  for (const kind of KINDS) {
    if (config[kind] && !Array.isArray(config[kind])) throw new Error(texts.listRequired(kind));
  }
};

class RoomOpeningsCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
  }

  setConfig(config) {
    if (!config?.name) throw new Error("'name' is required");

    const elements = parseElements(config);

    this._config = config;
    this._elements = elements;
    this._single = elements.length === 1;
    this._buildCard();
    this._updateCard();
  }

  connectedCallback() {
    this._updateCard();
    // Keeps the durations current while no state changes.
    this._timer ??= setInterval(() => this._updateCard(), 30000);
  }

  disconnectedCallback() {
    clearInterval(this._timer);
    this._timer = null;
  }

  set hass(hass) {
    const previous = this._hass;
    this._hass = hass;
    if (hassChanged(previous, hass, this._elements)) this._updateCard();
  }

  getCardSize() {
    return this._single ? 1 : 3;
  }

  getGridOptions() {
    return { columns: 6, rows: "auto", min_columns: 3 };
  }

  _buildCard() {
    const style = document.createElement("style");
    style.textContent = STYLES;

    const card = document.createElement("ha-card");
    card.className = this._single ? "room-card single" : "room-card multi";
    card.style.setProperty("--room-title-size", this._config.title_size || "14px");

    this._ui = this._elements.map((element) => this._makeButton(element));
    const buttons = this._ui.map(({ button }) => button);

    if (this._single) {
      card.append(...buttons);
    } else {
      const title = document.createElement("div");
      title.className = "room-title";
      title.textContent = this._config.name;
      const grid = document.createElement("div");
      grid.className = "element-grid";
      grid.style.setProperty("--element-count", String(buttons.length));
      grid.append(...buttons);
      card.append(title, grid);
    }

    this.shadowRoot.replaceChildren(style, card);
    this._card = card;
  }

  _makeButton(element) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = this._single ? "single-button" : "element-button";
    button.addEventListener("click", () => showMoreInfo(this, element.entity));

    const iconWrap = document.createElement("span");
    iconWrap.className = "icon-wrap";
    const icon = document.createElement("ha-icon");
    iconWrap.append(icon);

    const name = document.createElement("span");
    name.className = this._single ? "single-name" : "element-name";
    const duration = document.createElement("span");
    duration.className = "open-duration";
    duration.hidden = true;

    button.append(iconWrap, name, duration);
    return { element, button, icon, name, duration };
  }

  _colorFor(state) {
    return this._config[`${state}_color`] || COLORS[state];
  }

  _labelFor(element) {
    if (this._single) return this._config.name;
    return nameOf(this._hass, element);
  }

  _durationFor(entityId, texts) {
    return durationText(Date.now() - Date.parse(this._hass.states[entityId].last_changed), texts);
  }

  _updateCard() {
    if (!this._hass || !this._ui) return;
    const texts = textsFor(languageOf(this._hass));
    const states = this._elements.map(({ entity }) => stateOf(this._hass, entity));
    const roomState = states.includes("open")
      ? "open"
      : states.every((state) => state === "closed")
        ? "closed"
        : "unavailable";
    this._card.style.border = `2px solid ${this._colorFor(roomState)}`;

    this._ui.forEach(({ element, button, icon, name, duration }, index) => {
      const state = states[index];
      const label = this._labelFor(element);
      const elapsed = state === "open" ? this._durationFor(element.entity, texts) : "";
      const since = elapsed ? texts.since(elapsed) : "";
      const fullLabel = [`${label}: ${texts[state]}`, since].filter(Boolean).join(" ");

      button.style.setProperty("--state-color", this._colorFor(state));
      button.title = fullLabel;
      button.setAttribute("aria-label", fullLabel);
      icon.setAttribute("icon", element[`${state}_icon`] || ICONS[element.kind][state]);
      name.textContent = label;
      duration.textContent = since;
      duration.hidden = !since;
    });
  }

  static getStubConfig(hass, entities = [], entitiesFallback = []) {
    return { name: textsFor(languageOf(hass)).stubName, ...findOpening(hass, [...entities, ...entitiesFallback]) };
  }

  static getConfigForm() {
    const texts = editorTexts();
    const { labels } = texts;
    return {
      schema: [
        { name: "name", required: true, selector: { text: {} } },
        ...openingsSchema(labels, ["open_icon", "closed_icon", "unavailable_icon"]),
        {
          type: "expandable",
          name: "appearance",
          title: labels.appearance,
          flatten: true,
          schema: ["title_size", "open_color", "closed_color", "unavailable_color"].map((name) => ({
            name,
            selector: { text: {} },
          })),
        },
      ],
      computeLabel: (schema) => labels[schema.name],
      assertConfig: assertLists(texts),
    };
  }
}

const MINUTE = 60000;
const ALERT_DEFAULTS = { alert_after: 15, sound: false, repeat: false, repeat_after: 5 };
const MINUTES_SELECTOR = { number: { min: 1, max: 1440, mode: "box", unit_of_measurement: "min" } };
const CHECK_INTERVAL = 10000;
const ACKNOWLEDGED_KEY = "room-openings-alert:acknowledged";

const ALERT_STYLES = `
  :host { display:block; height:100%; }
  .alert-card { box-sizing:border-box; height:100%; padding:12px; border:2px solid var(--error-color,#db4437); overflow:auto; display:flex; flex-direction:column; gap:8px; color:var(--primary-text-color); }
  .alert-card.quiet { border-color:var(--divider-color,#e0e0e0); }
  .alert-card > :first-child { margin-top:auto; }
  .alert-card > :last-child { margin-bottom:auto; }
  .title { font-size:16px; line-height:20px; font-weight:500; text-align:center; }
  button { font:inherit; color:inherit; cursor:pointer; }
  button:focus-visible { outline:2px solid var(--primary-color); outline-offset:2px; }
  .opening { width:100%; min-height:44px; padding:6px; border:0; background:none; text-align:left; display:flex; align-items:center; gap:10px; }
  .opening ha-icon { flex:none; color:var(--error-color,#db4437); }
  .opening.acknowledged ha-icon { color:var(--secondary-text-color); }
  .text { min-width:0; overflow-wrap:anywhere; }
  .name { display:block; font-weight:500; }
  .since,.blocked { color:var(--secondary-text-color); font-size:13px; line-height:18px; }
  .blocked { text-align:center; }
  .acknowledge { min-height:44px; padding:8px 12px; border:0; border-radius:22px; background:var(--error-color,#db4437); color:var(--text-primary-color,#fff); font-weight:500; }
`;

// Shared by all alert cards, so that it outlives a change of the dashboard page.
const alertCards = new Set();
const lastSounds = new Map();
let audioContext;
let acknowledged;

function loadAcknowledged() {
  if (acknowledged) return acknowledged;
  try {
    acknowledged = JSON.parse(window.localStorage.getItem(ACKNOWLEDGED_KEY));
  } catch {
    // Storage is not available or holds something else.
  }
  if (!acknowledged || typeof acknowledged !== "object") acknowledged = {};
  return acknowledged;
}

function saveAcknowledged() {
  try {
    window.localStorage.setItem(ACKNOWLEDGED_KEY, JSON.stringify(acknowledged));
  } catch {
    // Without storage, it is kept until the page is reloaded.
  }
}

const checkAll = () => alertCards.forEach((card) => card._check());

// Browsers start audio only after the user has touched the page.
function resumeAudio() {
  if (!audioContext) {
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return false;
    audioContext = new Context();
    audioContext.onstatechange = checkAll;
  }
  if (audioContext.state === "running") return true;
  audioContext.resume()?.catch?.(() => {});
  return false;
}

function playChime() {
  if (!resumeAudio()) return false;
  [880, 660, 880, 660].forEach((frequency, index) => {
    const start = audioContext.currentTime + 0.05 + index * 0.3;
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.6, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.28);
    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start(start);
    oscillator.stop(start + 0.3);
  });
  return true;
}

const unlockAudio = () => {
  if ([...alertCards].some((card) => card._usesSound()) && audioContext?.state !== "running") resumeAudio();
};
const onVisibilityChange = () => {
  if (!document.hidden) checkAll();
};

const LISTENERS = [
  [window, ["touchend", "click", "keydown"], unlockAudio],
  [document, ["visibilitychange"], onVisibilityChange],
];
const eachListener = (method) =>
  LISTENERS.forEach(([target, events, listener]) =>
    events.forEach((event) => target[method](event, listener, { capture: true, passive: true })),
  );

class RoomOpeningsAlert extends HTMLElement {
  constructor() {
    super();
    // Keeps Home Assistant from removing the card while there is nothing to show.
    this.connectedWhileHidden = true;
    this.attachShadow({ mode: "open" });
  }

  setConfig(config) {
    const elements = parseElements(config);
    for (const options of [config, ...elements]) {
      for (const key of ["alert_after", "repeat_after"]) {
        const value = options[key];
        if (value != null && !(typeof value === "number" && Number.isFinite(value) && value > 0)) {
          throw new Error(`'${key}' must be a number of minutes greater than 0`);
        }
      }
    }

    this._config = config;
    this._elements = elements;
    this._rendered = null;
    this._check();
  }

  connectedCallback() {
    if (!alertCards.size) eachListener("addEventListener");
    alertCards.add(this);
    this._timer ??= setInterval(() => this._check(), CHECK_INTERVAL);
    this._check();
  }

  disconnectedCallback() {
    clearInterval(this._timer);
    this._timer = null;
    alertCards.delete(this);
    if (!alertCards.size) eachListener("removeEventListener");
  }

  set hass(hass) {
    const previous = this._hass;
    this._hass = hass;
    if (hassChanged(previous, hass, this._elements)) this._check();
  }

  // Home Assistant sets this while the dashboard is being edited.
  set preview(preview) {
    this._preview = preview;
    this._check();
  }

  get preview() {
    return Boolean(this._preview);
  }

  getCardSize() {
    return 3;
  }

  getGridOptions() {
    return { columns: "full", rows: "auto", min_columns: 6 };
  }

  // An opening can override the options of the card.
  _option(element, key) {
    return element[key] ?? this._config[key] ?? ALERT_DEFAULTS[key];
  }

  _usesSound() {
    return Boolean(this._elements?.some((element) => this._option(element, "sound")));
  }

  _findOverdue() {
    const known = loadAcknowledged();
    const overdue = [];
    let forgotten = false;
    for (const element of this._elements) {
      const { entity } = element;
      const entityState = this._hass.states?.[entity];
      // An acknowledgement ends when the opening is closed or was opened anew.
      if (entityState && known[entity] && known[entity] !== entityState.last_changed) {
        delete known[entity];
        forgotten = true;
      }
      if (stateOf(this._hass, entity) !== "open") continue;
      const since = entityState.last_changed;
      const elapsed = Date.now() - Date.parse(since);
      if (!(elapsed >= this._option(element, "alert_after") * MINUTE)) continue;
      overdue.push({ element, entity, since, elapsed, acknowledged: known[entity] === since });
    }
    if (forgotten) saveAcknowledged();
    return overdue;
  }

  _check() {
    if (!this._hass || !this._config || !this.isConnected) return;
    const overdue = this._findOverdue();
    this._render(overdue, this._sound(overdue));
  }

  // Returns true if the browser does not allow a sound that is due.
  _sound(overdue) {
    if (this._preview || document.hidden) return false;
    const due = overdue.filter(({ element, entity, since, acknowledged: done }) => {
      if (done || !this._option(element, "sound")) return false;
      const last = lastSounds.get(entity);
      if (last?.since !== since) return true;
      return this._option(element, "repeat") && Date.now() - last.time >= this._option(element, "repeat_after") * MINUTE;
    });
    if (!due.length) return false;
    if (!playChime()) return true;
    for (const { entity, since } of due) lastSounds.set(entity, { since, time: Date.now() });
    return false;
  }

  _acknowledge() {
    const known = loadAcknowledged();
    for (const { entity, since } of this._findOverdue()) known[entity] = since;
    saveAcknowledged();
    checkAll();
  }

  _render(overdue, blocked) {
    this._setVisible(Boolean(overdue.length || this._preview));

    const texts = textsFor(languageOf(this._hass));
    const rows = overdue.map(({ element, elapsed, acknowledged: done }) => ({
      element,
      name: nameOf(this._hass, element),
      since: [texts.since(durationText(elapsed, texts)), done && texts.alert.acknowledged].filter(Boolean).join(" · "),
      done,
      // Without a sound, there is nothing to acknowledge.
      pending: !done && this._option(element, "sound"),
    }));
    // Replacing a button between touch and click would swallow the click.
    const rendered = JSON.stringify([texts.alert.title, blocked, rows]);
    if (rendered === this._rendered) return;
    this._rendered = rendered;

    const make = (tag, className, text) => {
      const node = document.createElement(tag);
      node.className = className;
      if (text) node.textContent = text;
      return node;
    };
    const active = rows.some(({ done }) => !done);
    const card = make("ha-card", active ? "alert-card" : "alert-card quiet");
    card.append(make("div", "title", rows.length ? texts.alert.title : texts.alert.none));
    for (const { element, name, since, done } of rows) {
      const button = make("button", done ? "opening acknowledged" : "opening");
      button.type = "button";
      button.addEventListener("click", () => showMoreInfo(this, element.entity));
      const icon = document.createElement("ha-icon");
      icon.setAttribute("icon", element.open_icon || ICONS[element.kind].open);
      const text = make("span", "text");
      text.append(make("span", "name", name), make("span", "since", since));
      button.append(icon, text);
      card.append(button);
    }
    if (blocked) card.append(make("div", "blocked", texts.alert.blocked));
    if (rows.some(({ pending }) => pending)) {
      const button = make("button", "acknowledge", texts.alert.acknowledge);
      button.type = "button";
      button.addEventListener("click", () => this._acknowledge());
      card.append(button);
    }
    const style = document.createElement("style");
    style.textContent = ALERT_STYLES;
    this.shadowRoot.replaceChildren(style, card);
  }

  _setVisible(visible) {
    if (this._visible === visible) return;
    this._visible = visible;
    this.toggleAttribute("hidden", !visible);
    this.style.display = visible ? "" : "none";
    this.dispatchEvent(
      new CustomEvent("card-visibility-changed", { bubbles: true, composed: true, detail: { value: visible } }),
    );
  }

  static getStubConfig(hass, entities = [], entitiesFallback = []) {
    return findOpening(hass, [...entities, ...entitiesFallback]);
  }

  static getConfigForm() {
    const texts = editorTexts();
    const alertOptions = {
      alert_after: MINUTES_SELECTOR,
      sound: { boolean: {} },
      repeat: { boolean: {} },
      repeat_after: MINUTES_SELECTOR,
    };
    const alertFields = Object.fromEntries(
      Object.entries(alertOptions).map(([key, selector]) => [
        key,
        { label: texts.labels[`opening_${key}`] || texts.labels[key], selector },
      ]),
    );
    return {
      schema: [
        ...openingsSchema(texts.labels, ["open_icon"], alertFields),
        ...Object.entries(alertOptions).map(([name, selector]) => ({ name, selector })),
      ],
      computeLabel: (schema) => texts.labels[schema.name],
      assertConfig: assertLists(texts),
    };
  }
}

const DOCUMENTATION_URL = "https://github.com/qua1ken/room-openings-card";
const CARDS = [
  {
    type: "room-openings-card",
    element: RoomOpeningsCard,
    name: "Room Openings Card",
    description: "Shows the windows, doors and garage doors of a room and how long they have been open.",
  },
  {
    type: "room-openings-alert",
    element: RoomOpeningsAlert,
    name: "Room Openings Alert",
    description: "Alerts you with a notice and a sound when a window, door or garage door is open for too long.",
  },
];

window.customCards = window.customCards || [];
for (const { type, element, name, description } of CARDS) {
  if (!customElements.get(type)) customElements.define(type, element);
  if (!window.customCards.some((card) => card.type === type)) {
    window.customCards.push({ type, name, description, preview: true, documentationURL: DOCUMENTATION_URL });
  }
}
