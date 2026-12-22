import { css } from "lit";

export const cardStyles = css`
  :host {
    /* Home Assistant's own tokens, with its defaults as fallbacks. */
    --ua-gap: 8px;
    --ua-radius: var(--ha-border-radius-md, 8px);
    --ua-radius-lg: var(--ha-card-border-radius, var(--ha-border-radius-lg, 12px));
    --ua-btn-bg: var(--secondary-background-color, #f2f2f2);
    --ua-btn-hover: color-mix(in srgb, var(--primary-text-color, #212121) 6%, var(--ua-btn-bg));
    --ua-btn-pressed: color-mix(in srgb, var(--primary-color, #03a9f4) 24%, var(--ua-btn-bg));
    --ua-btn-fg: var(--primary-text-color, #212121);
    --ua-accent: var(--primary-color, #03a9f4);
    --ua-muted: var(--secondary-text-color, #727272);
    --ua-ok: var(--success-color, #43a047);
    --ua-warn: var(--error-color, #db4437);
    display: block;
  }
  .denied { display: flex; flex-direction: column; align-items: center; gap: 10px; }
  ha-card {
    padding: 16px;
    overflow: hidden;
  }
  button:focus-visible, select:focus-visible { outline: 2px solid var(--ua-accent); outline-offset: 2px; }
  .header {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 8px;
  }
  .rooms {
    display: flex;
    gap: 6px;
    overflow-x: auto;
    flex: 1;
    scrollbar-width: none;
  }
  .rooms::-webkit-scrollbar { display: none; }
  .chip {
    border: 1px solid var(--divider-color, #ddd);
    background: transparent;
    color: var(--ua-btn-fg);
    border-radius: var(--ua-radius);
    height: 32px;
    box-sizing: border-box;
    padding: 0 12px;
    font: inherit;
    font-size: 14px;
    font-weight: 500;
    display: inline-flex;
    align-items: center;
    white-space: nowrap;
    cursor: pointer;
  }
  .chip.on {
    background: color-mix(in srgb, var(--ua-accent) 16%, transparent);
    border-color: transparent;
    color: var(--ua-accent);
  }
  .chip.dim { opacity: 0.6; }
  .chip.missed { opacity: 0.6; text-decoration: line-through; }
  .chip.current { border-color: var(--primary-color, #03a9f4); color: var(--primary-color, #03a9f4); }
  .fast-keys { border-top: 1px solid var(--divider-color, rgba(127, 127, 127, 0.2)); border-bottom: 1px solid var(--divider-color, rgba(127, 127, 127, 0.2)); padding: 8px 0; margin: 8px 0; }
  .fast-keys + .fast-keys { border-top: none; margin-top: -8px; }
  .fast-prompt { display: flex; gap: 12px; align-items: center; padding: 8px 0; }
  .fast-prompt ha-icon { --mdc-icon-size: 32px; color: var(--primary-color, #03a9f4); }
  .focus { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; margin: 4px 0 8px; }
  .focus-label { color: var(--ua-muted); font-size: 13px; flex-basis: 100%; }
  select.chip.more { width: auto; flex: none; appearance: auto; margin-right: 2px; }
  .found h3 { margin: 4px 0; }
  .found .row ha-icon { color: var(--ua-accent); }
  .field.phone { margin: -2px 0 10px; }
  .chip ha-icon { --mdc-icon-size: 18px; width: 18px; height: 18px; margin: 0 6px 0 -4px; }
  .rooms.prominent { flex-wrap: wrap; overflow: visible; padding: 6px; border-radius: var(--ua-radius-lg); outline: 2px solid var(--ua-accent); outline-offset: -2px; }
  .rooms.prominent .chip { height: 36px; padding: 0 16px; }
  .icon-btn {
    border: none;
    background: transparent;
    color: var(--ua-btn-fg);
    width: 40px;
    height: 40px;
    border-radius: 50%;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    flex: none;
  }
  .icon-btn:hover { background: color-mix(in srgb, var(--primary-text-color, #212121) 8%, transparent); }
  .icon-btn.on { background: color-mix(in srgb, var(--ua-accent) 16%, transparent); color: var(--ua-accent); }
  .tabs {
    display: flex;
    gap: 4px;
    border-bottom: 1px solid var(--divider-color, #ddd);
    margin-bottom: 12px;
    overflow-x: auto;
    scrollbar-width: none;
  }
  .tabs::-webkit-scrollbar { display: none; }
  .tab {
    border: none;
    background: none;
    font: inherit;
    font-size: 14px;
    font-weight: 500;
    padding: 10px 12px;
    color: var(--ua-muted);
    border-bottom: 2px solid transparent;
    cursor: pointer;
    white-space: nowrap;
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }
  .tab.on { color: var(--ua-accent); border-bottom-color: var(--ua-accent); }
  .section { margin-bottom: 14px; }
  .section-title {
    font-size: 14px;
    font-weight: 500;
    color: var(--ua-muted);
    margin: 0 2px 6px;
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: var(--ua-gap);
  }
  .grid.four { grid-template-columns: repeat(4, 1fr); }
  .grid.two { grid-template-columns: repeat(2, minmax(0, 1fr)); grid-auto-rows: 1fr; }
  .grid.side { grid-template-columns: repeat(3, minmax(0, 1fr)); grid-auto-rows: 1fr; }
  .grid.one { grid-template-columns: minmax(0, 1fr); }
  .grid.one .btn, .grid.two .btn, .grid.side .btn { min-height: 0; }
  .btn {
    position: relative;
    border: none;
    background: var(--ua-btn-bg);
    color: var(--ua-btn-fg);
    border-radius: var(--ua-radius);
    min-height: 56px;
    min-width: 0;
    padding: 6px 4px;
    font: inherit;
    font-size: 13px;
    line-height: 1.2;
    text-align: center;
    overflow-wrap: anywhere;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 2px;
    cursor: pointer;
    user-select: none;
    -webkit-user-select: none;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
    transition: background-color 0.15s ease;
  }
  @media (hover: hover) {
    .btn:hover { background: var(--ua-btn-hover); }
  }
  .btn.pressed { background: var(--ua-btn-pressed); transition: none; }
  .btn.wide { grid-column: span 2; }
  .btn .state { font-size: 12px; color: var(--ua-muted); }
  .btn.on ha-icon { color: var(--state-light-active-color, var(--state-active-color, #ffb300)); }
  .btn.control.on ha-icon { color: var(--state-active-color, var(--ua-accent)); }
  .btn.confirming { outline: 2px solid var(--ua-warn); outline-offset: -2px; }
  .btn.confirming .state { color: var(--ua-warn); }
  .btn.readonly { cursor: default; }
  .lights-row { display: grid; grid-template-columns: minmax(96px, 1fr) 2fr; gap: var(--ua-gap); }
  .dimmer {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 0 12px;
    background: var(--ua-btn-bg);
    border-radius: var(--ua-radius);
    color: var(--ua-muted);
    min-width: 0;
  }
  .dimmer { touch-action: pan-y; cursor: pointer; user-select: none; -webkit-user-select: none; -webkit-tap-highlight-color: transparent; }
  .dimmer .track { position: relative; flex: 1; min-width: 0; height: 6px; border-radius: 3px; background: color-mix(in srgb, var(--ua-muted) 35%, transparent); }
  .dimmer .fill { position: absolute; inset: 0 auto 0 0; width: var(--level); border-radius: 3px; background: var(--ua-accent); }
  .dimmer .thumb {
    position: absolute; top: 50%; left: var(--level); width: 18px; height: 18px; margin: -9px 0 0 -9px;
    border-radius: 50%; background: var(--ua-accent); box-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
  }
  .dimmer .pct { font-size: 13px; min-width: 3ch; text-align: right; }
  .light-list { display: flex; gap: 6px; flex-wrap: wrap; margin-top: var(--ua-gap); }
  .btn.light-chip {
    flex-direction: row;
    min-height: 36px;
    padding: 0 12px 0 8px;
    gap: 6px;
  }
  .btn.light-chip ha-icon { --mdc-icon-size: 18px; width: 18px; height: 18px; }
  .btn.gone { opacity: 0.45; }
  .btn.missing { opacity: 0.35; filter: grayscale(1); cursor: default; }
  .btn.missing:hover { background: var(--ua-btn-bg); }
  .btn.learnable { opacity: 1; filter: none; outline: 2px dashed var(--ua-warn); outline-offset: -2px; cursor: pointer; }
  .btn.power { color: var(--ua-warn); }
  .btn .num { font-size: 22px; font-weight: 400; }
  .btn.flash { animation: flash 0.8s ease-out; }
  @keyframes flash {
    0% { box-shadow: inset 0 0 0 2px var(--ua-ok); }
    100% { box-shadow: inset 0 0 0 2px transparent; }
  }
  .dpad {
    --cell: min(72px, calc((100vw - 64px) / 4));
    display: grid;
    grid-template-columns: repeat(3, var(--cell));
    grid-auto-rows: var(--cell);
    gap: var(--ua-gap);
    justify-content: center;
  }
  .dpad .btn { min-height: 0; }
  .dpad .ok { background: var(--ua-accent); color: var(--text-primary-color, #fff); }
  .dpad .ok:hover { background: color-mix(in srgb, #000 8%, var(--ua-accent)); }
  .dpad .ok.pressed { background: color-mix(in srgb, #000 18%, var(--ua-accent)); }
  .dpad-extra { display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--ua-gap); margin-top: var(--ua-gap); }
  /* Rockers are a quarter of the row; anything beside them fills the rest. */
  .rockers { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 3fr); gap: var(--ua-gap); }
  .rockers.pair { grid-template-columns: minmax(0, 1fr) minmax(0, 2fr) minmax(0, 1fr); }
  .rockers.pair.bare { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .rocker {
    display: flex;
    flex-direction: column;
    min-height: 128px;
    background: var(--ua-btn-bg);
    border-radius: var(--ua-radius);
    overflow: hidden;
  }
  .rocker .btn { flex: 1; min-height: 52px; border-radius: 0; background: transparent; }
  .rocker .btn:hover { background: var(--ua-btn-hover); }
  .rocker .btn.pressed { background: var(--ua-btn-pressed); }
  .rocker .label { flex: none; text-align: center; font-size: 12px; font-weight: 500; line-height: 16px; color: var(--ua-muted); }
  .empty { color: var(--ua-muted); padding: 24px 8px; text-align: center; }
  .banner {
    display: flex;
    align-items: center;
    gap: 8px;
    background: color-mix(in srgb, var(--info-color, #039be5) 12%, transparent);
    border-radius: var(--ua-radius);
    padding: 8px 12px;
    margin-bottom: 12px;
    font-size: 14px;
  }
  .banner .grow { flex: 1; }
  .banner.error { background: color-mix(in srgb, var(--ua-warn) 12%, transparent); }
  .banner.unsure { background: color-mix(in srgb, var(--warning-color, #ffa600) 14%, transparent); }
  .banner > ha-icon { color: var(--warning-color, #ffa600); }
  .banner.firetv { align-items: flex-start; }
  .banner.firetv > ha-icon { color: var(--info-color, #039be5); margin-top: 2px; }
  .banner.firetv .actions-row { margin: 8px 0 0; align-items: flex-end; }
  .toast {
    position: sticky;
    bottom: 0;
    margin-top: 8px;
    background: var(--primary-text-color, #222);
    color: var(--card-background-color, #fff);
    border-radius: var(--ua-radius);
    padding: 10px 14px;
    font-size: 14px;
  }
  /* edit panel */
  .panel { border-top: 1px solid var(--divider-color, #ddd); margin-top: 8px; padding-top: 10px; }
  .row { display: flex; align-items: center; gap: 8px; padding: 6px 0; min-height: 40px; }
  .row .grow { flex: 1; min-width: 0; }
  .row .sub { font-size: 12px; color: var(--ua-muted); }
  .list { border: 1px solid var(--divider-color, #ddd); border-radius: var(--ua-radius); padding: 0 10px; margin-bottom: 12px; }
  .list .row + .row { border-top: 1px solid var(--divider-color, #eee); }
  .pill { font-size: 11px; border-radius: 999px; padding: 2px 8px; background: var(--ua-btn-bg); color: var(--ua-muted); white-space: nowrap; }
  .pill.ok { background: rgba(67, 160, 71, 0.15); color: var(--ua-ok); }
  .pill.warn { background: rgba(219, 68, 55, 0.12); color: var(--ua-warn); }
  .action {
    border: 1px solid var(--ua-accent);
    color: var(--ua-accent);
    background: transparent;
    border-radius: var(--ua-radius);
    height: 36px;
    box-sizing: border-box;
    padding: 0 14px;
    font: inherit;
    font-size: 14px;
    font-weight: 500;
    cursor: pointer;
    white-space: nowrap;
  }
  .action:hover { background: color-mix(in srgb, var(--ua-accent) 8%, transparent); }
  .action.primary { background: var(--ua-accent); color: var(--text-primary-color, #fff); }
  .action.danger { border-color: var(--ua-warn); color: var(--ua-warn); }
  .action[disabled] { opacity: 0.4; cursor: default; }
  .actions-row { display: flex; flex-wrap: wrap; gap: 8px; margin: 8px 0 12px; }
  label.field { display: flex; flex-direction: column; gap: 4px; font-size: 12px; color: var(--ua-muted); margin-bottom: 10px; }
  input, select, textarea {
    font: inherit;
    font-size: 14px;
    color: var(--primary-text-color, #222);
    background: var(--card-background-color, #fff);
    border: 1px solid var(--divider-color, #ccc);
    border-radius: 8px;
    padding: 8px;
    box-sizing: border-box;
    width: 100%;
  }
  textarea { min-height: 80px; font-family: monospace; font-size: 12px; }
  h3 { font-size: 15px; margin: 6px 0 8px; font-weight: 500; }
  .note { font-size: 13px; color: var(--ua-muted); margin: 4px 0 10px; }
  /* dialog */
  .scrim {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.45);
    display: flex;
    align-items: flex-end;
    justify-content: center;
    z-index: 10;
  }
  .dialog {
    background: var(--card-background-color, #fff);
    color: var(--primary-text-color, #222);
    width: 100%;
    max-width: 480px;
    max-height: 88vh;
    overflow-y: auto;
    scrollbar-width: thin;
    border-radius: var(--ua-radius-lg) var(--ua-radius-lg) 0 0;
    padding: 16px 16px 20px;
    box-sizing: border-box;
  }
  @media (min-width: 600px) {
    .scrim { align-items: center; }
    .dialog { border-radius: var(--ua-radius-lg); }
  }
  .dialog h2 { margin: 0 0 12px; font-size: 20px; font-weight: 400; }
  .big-prompt { font-size: 17px; text-align: center; padding: 20px 8px; }
  .pulse { width: 56px; height: 56px; margin: 0 auto 8px; border-radius: 50%; background: var(--ua-accent); animation: pulse 1.4s infinite; display: flex; align-items: center; justify-content: center; color: var(--text-primary-color, #fff); }
  @keyframes pulse { 0% { box-shadow: 0 0 0 0 color-mix(in srgb, var(--ua-accent) 60%, transparent); } 70% { box-shadow: 0 0 0 18px transparent; } 100% { box-shadow: 0 0 0 0 transparent; } }
  .match { border: 1px solid var(--divider-color, #ddd); border-radius: var(--ua-radius); padding: 10px; margin-bottom: 8px; }
  .match.best { border-color: var(--ua-ok); }
  .progress { height: 4px; background: var(--ua-btn-bg); border-radius: 2px; overflow: hidden; margin: 8px 0; }
  .progress > div { height: 100%; background: var(--ua-accent); }
`;
