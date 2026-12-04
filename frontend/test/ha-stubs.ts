// Test-only stand-ins for Home Assistant's own elements (ha-card, ha-icon).
import * as mdi from "@mdi/js";

const paths = mdi as unknown as Record<string, string>;

function pathFor(name: string): string {
  const key = "mdi" + name.replace(/^mdi:/, "").split("-").map((p) => p.charAt(0).toUpperCase() + p.slice(1)).join("");
  return paths[key] ?? paths.mdiHelpCircleOutline;
}

class HaIcon extends HTMLElement {
  private _icon = "";
  set icon(v: string) {
    this._icon = v;
    this.render();
  }
  get icon(): string {
    return this._icon;
  }
  connectedCallback(): void {
    this.render();
  }
  private render(): void {
    this.style.display = "inline-flex";
    this.style.width = "24px";
    this.style.height = "24px";
    this.innerHTML = `<svg viewBox="0 0 24 24" width="24" height="24" style="fill:currentColor"><path d="${pathFor(this._icon)}"/></svg>`;
  }
}

class HaCard extends HTMLElement {
  constructor() {
    super();
    const root = this.attachShadow({ mode: "open" });
    root.innerHTML = `<style>:host{display:block;background:var(--card-background-color);border-radius:var(--ha-card-border-radius,12px);border:1px solid var(--ha-card-border-color,var(--divider-color));box-shadow:var(--ha-card-box-shadow,none);color:var(--primary-text-color)}</style><slot></slot>`;
  }
}

customElements.define("ha-icon", HaIcon);
customElements.define("ha-card", HaCard);
