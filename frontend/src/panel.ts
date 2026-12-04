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
    /* The panel scrolls itself, under a fixed toolbar, like HA's own pages. */
    :host {
      display: flex;
      flex-direction: column;
      height: 100vh;
      height: 100dvh;
      background: var(--primary-background-color, #fafafa);
      color: var(--primary-text-color, #212121);
    }
    .toolbar {
      flex: none;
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
      font-weight: 400;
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
    .scroller {
      flex: 1;
      min-height: 0;
      overflow-y: auto;
      overscroll-behavior: contain;
      -webkit-overflow-scrolling: touch;
      scrollbar-width: thin;
      scrollbar-color: var(--scrollbar-thumb-color, rgba(127, 127, 127, 0.5)) transparent;
    }
    .scroller::-webkit-scrollbar { width: 6px; }
    .scroller::-webkit-scrollbar-thumb { background: var(--scrollbar-thumb-color, rgba(127, 127, 127, 0.5)); border-radius: 3px; }
    .menu:hover { background: rgba(127, 127, 127, 0.16); }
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
      <div class="scroller"><div class="content">${this.card}</div></div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "remote-ua-panel": RemoteUaPanel;
  }
}
