// The Universal Remote sidebar panel: the same remote as the card, full page.
import { LitElement, css, html, type PropertyValues } from "lit";
import { customElement, property } from "lit/decorators.js";
import type { Hass } from "./api";
import type { RemoteUaCard } from "./remote-ua-card";
import { icon } from "./remote-view";

interface PanelInfo { config?: { title?: string } }

@customElement("remote-ua-panel")
export class RemoteUaPanel extends LitElement {
  @property({ attribute: false }) hass?: Hass;
  @property({ type: Boolean }) narrow = false;
  @property({ attribute: false }) panel?: PanelInfo;

  private card: RemoteUaCard;

  constructor() {
    super();
    this.card = document.createElement("remote-ua-card");
    this.card.setConfig({ type: "custom:remote-ua-card" });
  }

  static styles = css`
    :host {
      display: block;
      min-height: 100vh;
      background: var(--primary-background-color, #fafafa);
      color: var(--primary-text-color, #212121);
    }
    .toolbar {
      display: flex;
      align-items: center;
      gap: 8px;
      height: var(--header-height, 56px);
      padding: 0 12px;
      box-sizing: border-box;
      background: var(--app-header-background-color, var(--primary-color, #03a9f4));
      color: var(--app-header-text-color, var(--text-primary-color, #fff));
      border-bottom: var(--app-header-border-bottom, none);
      font-size: 20px;
      padding-top: env(safe-area-inset-top);
    }
    .menu {
      background: none;
      border: 0;
      color: inherit;
      padding: 8px;
      border-radius: 50%;
      cursor: pointer;
      display: inline-flex;
    }
    .content {
      max-width: 520px;
      margin: 0 auto;
      padding: 12px 8px calc(16px + env(safe-area-inset-bottom));
    }
  `;

  protected willUpdate(changed: PropertyValues): void {
    if (changed.has("hass") && this.hass) this.card.hass = this.hass;
  }

  private toggleMenu(): void {
    // Home Assistant's own menu button fires this to open the sidebar.
    this.dispatchEvent(new Event("hass-toggle-menu", { bubbles: true, composed: true }));
  }

  render() {
    return html`
      <div class="toolbar">
        ${this.narrow
          ? html`<button class="menu" aria-label="Sidebar" @click=${this.toggleMenu}>${icon("mdi:menu")}</button>`
          : html`<span style="width:4px"></span>`}
        <div>${this.panel?.config?.title ?? "Remote"}</div>
      </div>
      <div class="content">${this.card}</div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "remote-ua-panel": RemoteUaPanel;
  }
}
