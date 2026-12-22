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

class RoomOpeningsCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
  }

  setConfig(config) {
    if (!config?.name) throw new Error("'name' is required");

    const elements = KINDS.flatMap((kind) => asList(config[kind]).map((element) => ({ ...element, kind })));
    if (!elements.length) throw new Error("Add at least one item to 'windows', 'doors' or 'garage'");
    if (elements.some((element) => !element.entity)) {
      throw new Error("Every item in 'windows', 'doors' and 'garage' needs an 'entity'");
    }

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
    // Home Assistant sets hass on every state change in the whole system.
    const changed =
      !previous ||
      languageOf(previous) !== languageOf(hass) ||
      this._elements?.some(({ entity }) => previous.states?.[entity] !== hass?.states?.[entity]);
    if (changed) this._updateCard();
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
    button.addEventListener("click", () => this._showMoreInfo(element.entity));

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

  _stateFor(entityId) {
    return STATES[this._hass.states?.[entityId]?.state] || "unavailable";
  }

  _colorFor(state) {
    return this._config[`${state}_color`] || COLORS[state];
  }

  _labelFor(element) {
    if (this._single) return this._config.name;
    return element.name || this._hass.states?.[element.entity]?.attributes?.friendly_name || element.entity;
  }

  _durationFor(entityId, texts) {
    const elapsed = Date.now() - Date.parse(this._hass.states[entityId].last_changed);
    if (!(elapsed >= 0)) return "";
    const minutes = Math.floor(elapsed / 60000);
    if (minutes < 1) return texts.underOneMinute;
    if (minutes < 60) return texts.minutes(minutes);
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return texts.hours(hours, minutes % 60);
    return texts.days(Math.floor(hours / 24), hours % 24);
  }

  _updateCard() {
    if (!this._hass || !this._ui) return;
    const texts = textsFor(languageOf(this._hass));
    const states = this._elements.map(({ entity }) => this._stateFor(entity));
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

  _showMoreInfo(entityId) {
    this.dispatchEvent(
      new CustomEvent("hass-more-info", { bubbles: true, composed: true, detail: { entityId } }),
    );
  }

  static getStubConfig(hass, entities = [], entitiesFallback = []) {
    const kindOf = (entityId) =>
      /^(binary_sensor|cover)\./.test(entityId)
        ? KIND_BY_DEVICE_CLASS[hass?.states?.[entityId]?.attributes?.device_class]
        : undefined;
    const entity = [...entities, ...entitiesFallback].find(kindOf);
    return {
      name: textsFor(languageOf(hass)).stubName,
      [entity ? kindOf(entity) : "windows"]: [{ entity: entity || "binary_sensor.window" }],
    };
  }

  static getConfigForm() {
    const texts = editorTexts();
    const { labels } = texts;
    const elementFields = {
      entity: {
        label: labels.entity,
        required: true,
        selector: { entity: { filter: [{ domain: ["binary_sensor", "cover"] }] } },
      },
      name: { label: labels.name, selector: { text: {} } },
    };
    for (const key of ["open_icon", "closed_icon", "unavailable_icon"]) {
      elementFields[key] = { label: labels[key], selector: { icon: {} } };
    }

    return {
      schema: [
        { name: "name", required: true, selector: { text: {} } },
        ...KINDS.map((name) => ({
          name,
          selector: {
            object: {
              multiple: true,
              label_field: "name",
              description_field: "entity",
              fields: elementFields,
            },
          },
        })),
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
      assertConfig: (config) => {
        for (const kind of KINDS) {
          if (config[kind] && !Array.isArray(config[kind])) throw new Error(texts.listRequired(kind));
        }
      },
    };
  }
}

if (!customElements.get("room-openings-card")) {
  customElements.define("room-openings-card", RoomOpeningsCard);
}

window.customCards = window.customCards || [];
if (!window.customCards.some((card) => card.type === "room-openings-card")) {
  window.customCards.push({
    type: "room-openings-card",
    name: "Room Openings Card",
    description: "Shows the windows, doors and garage doors of a room and how long they have been open.",
    preview: true,
    documentationURL: "https://github.com/qua1ken/room-openings-card",
  });
}
