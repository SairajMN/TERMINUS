export interface RenderWorkspaceOptions {
  hostMode?: "browser" | "vscode";
  title?: string;
  initialTheme?: "dark" | "light" | "system";
}

export function renderWorkspaceHtml(
  bootstrapState: unknown,
  options?: RenderWorkspaceOptions,
): string {
  const hostMode = options?.hostMode ?? "browser";
  const title = options?.title ?? "TERMINUS — Security-First Engineering Workspace";
  const safeBootstrapJson = JSON.stringify(bootstrapState ?? {}).replace(/</g, "\\u003c");

  return `<!DOCTYPE html>
<html lang="en" data-theme="dark">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="color-scheme" content="light dark" />
  <title>${title}</title>
  <style>
    :root {
      color-scheme: dark;
      --bg-canvas: #09090b;
      --bg-surface-1: #111114;
      --bg-surface-2: #17171c;
      --bg-surface-3: #202026;
      --bg-card: #111114;
      --border-subtle: rgba(255, 255, 255, 0.08);
      --border-strong: rgba(255, 255, 255, 0.16);
      --border-focus: rgba(255, 255, 255, 0.36);
      --text-primary: #fafafa;
      --text-secondary: #a1a1aa;
      --text-muted: #71717a;

      --accent-fill: #fafafa;
      --accent-primary: #fafafa;
      --accent-ink: #09090b;
      --text-on-accent: #09090b;
      --status-ok: #34d399;
      --status-ok-bg: rgba(52, 211, 153, 0.12);
      --status-danger: #f87171;
      --status-danger-bg: rgba(248, 113, 113, 0.12);
      --status-warning: #fbbf24;
      --status-warning-bg: rgba(251, 191, 36, 0.12);

      --radius-sm: 6px;
      --radius-md: 10px;
      --radius-lg: 14px;
      --scrollbar-thumb: #27272a;
      --scrollbar-track: #09090b;
      scrollbar-color: var(--scrollbar-thumb) var(--scrollbar-track);
      scrollbar-width: thin;
      accent-color: var(--accent-fill);
    }

    * { box-sizing: border-box; }
    ::-webkit-scrollbar { width: 5px; height: 5px; }
    ::-webkit-scrollbar-thumb { background: var(--scrollbar-thumb); border-radius: 3px; }
    ::-webkit-scrollbar-track { background: var(--scrollbar-track); }

    body {
      margin: 0;
      padding: 0;
      font-family: -apple-system, BlinkMacSystemFont, 'Inter', 'SF Pro Text', 'Segoe UI', Roboto, sans-serif;
      font-size: 12.5px;
      line-height: 1.45;
      background: var(--bg-canvas);
      color: var(--text-primary);
      height: 100dvh;
      width: 100dvw;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      -webkit-font-smoothing: antialiased;
    }

    code, pre, .mono {
      font-family: 'JetBrains Mono', 'SF Mono', Menlo, Monaco, Consolas, monospace;
      font-variant-numeric: tabular-nums;
    }

    /* TOOLTIPS */
    [data-tip] {
      position: relative;
    }
    [data-tip]:hover::after,
    [data-tip]:focus-visible::after {
      content: attr(data-tip);
      position: absolute;
      bottom: calc(100% + 6px);
      left: 50%;
      transform: translateX(-50%);
      background: var(--bg-surface-3);
      color: var(--text-primary);
      border: 1px solid var(--border-strong);
      border-radius: var(--radius-sm);
      padding: 3px 7px;
      font-size: 10.5px;
      font-weight: 500;
      white-space: nowrap;
      z-index: 80;
      pointer-events: none;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.85);
    }
    .topbar [data-tip]:hover::after,
    .topbar [data-tip]:focus-visible::after {
      bottom: auto;
      top: calc(100% + 6px);
      left: auto;
      right: 0;
      transform: none;
    }
    .topbar .icon-btn.active[data-tip]::after {
      display: none;
    }

    /* SINGLE MINIMAL GLOBAL HEADER */
    .topbar {
      height: 38px;
      background: rgba(17, 17, 20, 0.92);
      backdrop-filter: blur(8px);
      border-bottom: 1px solid var(--border-subtle);
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 8px;
      gap: 4px;
      flex-shrink: 0;
      z-index: 30;
    }
    .brand-btn {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      background: transparent;
      border: none;
      color: var(--text-primary);
      padding: 4px 5px;
      border-radius: var(--radius-sm);
      cursor: pointer;
      min-width: 0;
      flex-shrink: 1;
    }
    .brand-btn:hover { background: var(--bg-surface-2); }
    .brand-wordmark {
      letter-spacing: 0.08em;
      font-size: 11.5px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    @media (max-width: 360px) {
      .brand-wordmark { display: none; }
    }
    .status-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: var(--status-ok);
      box-shadow: 0 0 0 2px rgba(52, 211, 153, 0.2);
      display: inline-block;
      flex-shrink: 0;
    }
    .header-actions {
      display: flex;
      align-items: center;
      gap: 2px;
      flex-shrink: 0;
    }
    .icon-btn {
      width: 26px;
      height: 26px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      background: transparent;
      color: var(--text-secondary);
      border: 1px solid transparent;
      border-radius: var(--radius-sm);
      cursor: pointer;
      transition: background 0.12s, color 0.12s, border-color 0.12s;
    }
    .icon-btn:hover {
      background: var(--bg-surface-2);
      color: var(--text-primary);
    }
    .icon-btn.active {
      background: var(--bg-surface-3);
      color: var(--text-primary);
      border-color: var(--border-strong);
    }
    body[data-host="browser"] #open-full-btn {
      display: none;
    }

    /* CONTAINER-DRIVEN SHELL */
    .app-shell {
      flex: 1;
      display: flex;
      min-height: 0;
      min-width: 0;
      container-type: inline-size;
      container-name: terminus-shell;
      position: relative;
      overflow: hidden;
    }

    /* DESKTOP PERSISTENT HISTORY SIDEBAR (>= 960px ONLY) */
    .desktop-history-rail {
      width: 240px;
      background: var(--bg-surface-1);
      border-right: 1px solid var(--border-subtle);
      display: none;
      flex-direction: column;
      flex-shrink: 0;
      min-height: 0;
    }
    .desktop-rail-header {
      padding: 10px 12px 8px;
      border-bottom: 1px solid var(--border-subtle);
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 11px;
      font-weight: 600;
      color: var(--text-secondary);
      letter-spacing: 0.04em;
    }
    .desktop-rail-list {
      flex: 1;
      overflow-y: auto;
      padding: 8px;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .desktop-rail-item {
      text-align: left;
      width: 100%;
      background: transparent;
      border: 1px solid transparent;
      border-radius: var(--radius-sm);
      padding: 7px 8px;
      cursor: pointer;
      color: var(--text-secondary);
      display: flex;
      flex-direction: column;
      gap: 3px;
    }
    .desktop-rail-item:hover {
      background: var(--bg-surface-2);
      color: var(--text-primary);
    }
    .desktop-rail-item.active {
      background: var(--bg-surface-3);
      border-color: var(--border-strong);
      color: var(--text-primary);
    }

    /* MAIN CONTENT STAGE */
    .main-stage {
      flex: 1;
      display: flex;
      flex-direction: column;
      min-width: 0;
      min-height: 0;
      background: radial-gradient(ellipse 90% 35% at 50% 0%, rgba(255, 255, 255, 0.045), transparent 70%), var(--bg-canvas);
      position: relative;
    }

    .view-panel {
      flex: 1;
      display: none;
      flex-direction: column;
      min-height: 0;
      min-width: 0;
      overflow: hidden;
    }
    .view-panel.active {
      display: flex;
    }

    /* SECONDARY VIEW HEADER WITH 'DONE' BUTTON */
    .subview-header {
      height: 44px;
      padding: 0 14px;
      border-bottom: 1px solid var(--border-subtle);
      background: var(--bg-surface-1);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      flex-shrink: 0;
    }
    .subview-title {
      font-size: 14px;
      font-weight: 600;
      color: var(--text-primary);
      margin: 0;
    }

    /* SUB-RAIL LAYOUT FOR SETTINGS & SECURITY */
    .split-subview {
      flex: 1;
      display: flex;
      min-height: 0;
      min-width: 0;
      overflow: hidden;
    }
    .left-icon-rail {
      width: 44px;
      background: var(--bg-surface-1);
      border-right: 1px solid var(--border-subtle);
      display: flex;
      flex-direction: column;
      padding: 8px 4px;
      gap: 4px;
      flex-shrink: 0;
    }
    .rail-tab-btn {
      height: 34px;
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      background: transparent;
      color: var(--text-secondary);
      border: 1px solid transparent;
      border-radius: var(--radius-sm);
      cursor: pointer;
      padding: 0 6px;
      font-size: 11.5px;
      white-space: nowrap;
      overflow: hidden;
    }
    .rail-tab-btn:hover {
      background: var(--bg-surface-2);
      color: var(--text-primary);
    }
    .rail-tab-btn.active {
      background: var(--bg-surface-2);
      color: var(--text-primary);
      border-color: var(--border-focus);
    }
    .rail-tab-label {
      display: none;
    }

    .subview-scroll {
      flex: 1;
      overflow-y: auto;
      padding: 12px 14px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      min-width: 0;
    }
    .centered-max {
      width: 100%;
      max-width: 860px;
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    /* SEGMENTED TABS (CUSTOMIZE, USAGE, ETC.) */
    .tab-bar {
      display: flex;
      align-items: center;
      border-bottom: 1px solid var(--border-subtle);
      background: var(--bg-surface-1);
      padding: 0 12px;
      gap: 14px;
      overflow-x: auto;
      scrollbar-width: none;
      flex-shrink: 0;
    }
    .tab-bar::-webkit-scrollbar { display: none; }
    .tab-item {
      padding: 9px 2px;
      font-size: 11.5px;
      font-weight: 500;
      color: var(--text-secondary);
      background: transparent;
      border: none;
      border-bottom: 2px solid transparent;
      cursor: pointer;
      white-space: nowrap;
      display: inline-flex;
      align-items: center;
      gap: 5px;
    }
    .tab-item:hover { color: var(--text-primary); }
    .tab-item.active {
      color: var(--text-primary);
      border-bottom-color: var(--border-focus);
      font-weight: 600;
    }
    .subpill-bar {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 8px 14px 2px;
      flex-shrink: 0;
    }
    .subpill {
      padding: 3px 0;
      font-size: 11px;
      font-weight: 500;
      color: var(--text-muted);
      background: transparent;
      border: none;
      border-bottom: 1.5px solid transparent;
      cursor: pointer;
    }
    .subpill.active {
      color: var(--text-primary);
      border-bottom-color: var(--text-primary);
    }

    /* CONTEXTUAL RUN BAR (ONLY SHOWN WHEN SESSION IS RUNNING/ACTIVE) */
    .run-strip {
      display: none;
      align-items: center;
      justify-content: space-between;
      padding: 6px 12px;
      background: var(--bg-surface-1);
      border-bottom: 1px solid var(--border-subtle);
      gap: 8px;
      flex-shrink: 0;
    }
    .run-strip.visible {
      display: flex;
    }

    /* WORKSPACE SCROLL BODY */
    .workspace-scroll {
      flex: 1;
      overflow-y: auto;
      padding: 14px;
      display: flex;
      flex-direction: column;
      min-height: 0;
    }

    /* HOME EMPTY STATE */
    .home-empty {
      display: flex;
      flex-direction: column;
      gap: 16px;
      width: 100%;
      max-width: 780px;
      margin: 0 auto;
    }
    .home-hero {
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      padding: 16px 8px 4px;
      gap: 9px;
    }
    .hero-emblem {
      width: 44px;
      height: 44px;
      border-radius: 12px;
      background: linear-gradient(180deg, #1a1a20, #111114);
      border: 1px solid rgba(255, 255, 255, 0.12);
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.08), 0 8px 24px rgba(0, 0, 0, 0.4);
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .home-hero h1 {
      font-size: 15.5px;
      font-weight: 600;
      margin: 0;
      letter-spacing: -0.02em;
    }
    .home-hero-sub {
      font-size: 11px;
      color: var(--text-muted);
      margin: -4px 0 0;
    }
    .quick-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 7px;
    }
    .quick-card {
      text-align: left;
      background: var(--bg-surface-1);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-md);
      padding: 9px 10px;
      display: flex;
      flex-direction: column;
      gap: 3px;
      cursor: pointer;
      color: var(--text-primary);
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.03);
      transition: border-color 0.12s, background 0.12s, transform 0.1s;
    }
    .quick-card:hover {
      background: var(--bg-surface-2);
      border-color: var(--border-strong);
      transform: translateY(-1px);
    }
    .quick-card-head {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 11.5px;
      font-weight: 600;
      color: var(--text-primary);
    }
    .quick-card-desc {
      font-size: 10.5px;
      color: var(--text-muted);
      line-height: 1.3;
    }
    .recent-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 10.5px;
      font-weight: 600;
      color: var(--text-muted);
      letter-spacing: 0.06em;
      padding-top: 2px;
    }
    .link-btn {
      background: transparent;
      border: none;
      color: var(--text-secondary);
      font-size: 11px;
      cursor: pointer;
      padding: 2px 4px;
    }
    .link-btn:hover { color: var(--text-primary); }
    .recent-grid {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .recent-card {
      width: 100%;
      text-align: left;
      background: var(--bg-surface-1);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-md);
      padding: 9px 11px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      cursor: pointer;
      color: var(--text-primary);
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.025);
      transition: border-color 0.12s, background 0.12s, transform 0.1s;
    }
    .recent-card:hover {
      background: var(--bg-surface-2);
      border-color: var(--border-strong);
    }
    .recent-card-title {
      font-size: 11.5px;
      font-weight: 500;
      color: var(--text-primary);
      display: -webkit-box;
      -webkit-line-clamp: 1;
      -webkit-box-orient: vertical;
      overflow: hidden;
      flex: 1;
      min-width: 0;
    }
    .recent-card-meta {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-shrink: 0;
      font-size: 10px;
      color: var(--text-muted);
    }
    .session-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: var(--text-muted);
      flex-shrink: 0;
    }
    .session-dot.done { background: var(--status-ok); }
    .session-dot.run { background: var(--status-warning); }

    /* CARDS, ROWS, SWITCHES, BUTTONS */
    .card {
      background: var(--bg-surface-1);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-md);
      padding: 11px 12px;
      display: flex;
      flex-direction: column;
      gap: 6px;
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.025);
    }
    .card:hover {
      border-color: var(--border-strong);
    }
    .card-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .card-title {
      font-size: 12px;
      font-weight: 600;
      color: var(--text-primary);
    }
    .group-label {
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 0.08em;
      color: var(--text-muted);
      text-transform: uppercase;
      margin-top: 4px;
    }
    .section-box {
      background: var(--bg-surface-1);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-md);
      padding: 12px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .setting-row {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 12px;
    }
    .setting-copy {
      display: flex;
      flex-direction: column;
      gap: 2px;
      min-width: 0;
    }
    .setting-name {
      font-size: 12px;
      font-weight: 500;
      color: var(--text-primary);
    }
    .setting-desc {
      font-size: 11px;
      color: var(--text-secondary);
      line-height: 1.35;
    }

    /* OFFLINE-SAFE ACCESSIBLE MONOCHROME SWITCH */
    .ui-switch {
      appearance: none;
      -webkit-appearance: none;
      width: 34px;
      height: 18px;
      background: var(--bg-surface-3);
      border: 1px solid var(--border-strong);
      border-radius: 999px;
      position: relative;
      cursor: pointer;
      flex-shrink: 0;
      transition: background 0.14s, border-color 0.14s;
      margin: 0;
    }
    .ui-switch::after {
      content: "";
      position: absolute;
      top: 2px;
      left: 2px;
      width: 12px;
      height: 12px;
      border-radius: 50%;
      background: var(--text-secondary);
      transition: transform 0.14s, background 0.14s;
    }
    .ui-switch:checked {
      background: var(--accent-fill);
      border-color: var(--accent-fill);
    }
    .ui-switch:checked::after {
      transform: translateX(16px);
      background: var(--accent-ink);
    }
    .ui-switch:focus-visible {
      outline: 2px solid var(--border-focus);
      outline-offset: 2px;
    }

    /* BUTTONS & BADGES */
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 5px;
      background: var(--bg-surface-2);
      color: var(--text-primary);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-sm);
      padding: 4px 10px;
      font-size: 11.5px;
      font-weight: 500;
      cursor: pointer;
      white-space: nowrap;
      transition: background 0.1s, border-color 0.1s;
    }
    .btn:hover:not(:disabled) {
      background: var(--bg-surface-3);
      border-color: var(--border-strong);
    }
    .btn:disabled {
      opacity: 0.4;
      cursor: not-allowed;
    }
    .btn-sm {
      padding: 3px 8px;
      font-size: 11px;
      height: 25px;
    }
    .btn-primary {
      background: var(--accent-fill);
      color: var(--accent-ink);
      border-color: var(--accent-fill);
      font-weight: 600;
    }
    .btn-primary:hover:not(:disabled) {
      background: #ffffff;
      border-color: #ffffff;
    }
    .btn-danger {
      background: var(--status-danger-bg);
      color: var(--status-danger);
      border-color: rgba(248, 113, 113, 0.3);
    }
    .btn-danger:hover:not(:disabled) {
      border-color: var(--status-danger);
    }

    .badge {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 2px 6px;
      border-radius: 999px;
      font-size: 9.5px;
      font-weight: 600;
      letter-spacing: 0.03em;
      text-transform: uppercase;
      white-space: nowrap;
      background: var(--bg-surface-2);
      color: var(--text-secondary);
      border: 1px solid var(--border-subtle);
    }
    .badge-verified {
      background: var(--bg-surface-3);
      color: var(--text-primary);
      border-color: var(--border-strong);
    }
    .badge-danger {
      background: var(--status-danger-bg);
      color: var(--status-danger);
      border-color: rgba(248, 113, 113, 0.3);
    }
    .badge-warn {
      background: var(--status-warning-bg);
      color: var(--status-warning);
      border-color: rgba(251, 191, 36, 0.3);
    }
    .badge-running {
      background: var(--bg-surface-3);
      color: var(--text-primary);
      border-color: var(--border-strong);
    }

    /* PROCESSING DOT WAVE & STREAMING THOUGHTS */
    @keyframes dotWave {
      0%, 60%, 100% {
        transform: translateY(0);
        opacity: 0.25;
      }
      30% {
        transform: translateY(-3.5px);
        opacity: 1;
      }
    }
    .dot-wave {
      display: inline-flex;
      align-items: center;
      gap: 3px;
      margin-left: 4px;
      vertical-align: middle;
    }
    .dot-wave span {
      width: 3.5px;
      height: 3.5px;
      border-radius: 50%;
      background-color: currentColor;
      display: inline-block;
      animation: dotWave 1.3s infinite ease-in-out both;
    }
    .dot-wave span:nth-child(1) {
      animation-delay: -0.32s;
    }
    .dot-wave span:nth-child(2) {
      animation-delay: -0.16s;
    }
    .dot-wave span:nth-child(3) {
      animation-delay: 0s;
    }
    .thought-card {
      background: var(--bg-surface-1);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-md);
      padding: 12px 14px;
      display: flex;
      flex-direction: column;
      gap: 8px;
      transition: border-color 0.15s ease;
    }
    .thought-card.active {
      border-color: var(--border-strong);
    }
    .thought-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .thought-title-wrap {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 11.5px;
      font-weight: 600;
      color: var(--text-primary);
    }
    .thought-body {
      font-size: 12.5px;
      line-height: 1.6;
      color: var(--text-secondary);
      white-space: pre-wrap;
      word-break: break-word;
    }

    /* INPUTS */
    .form-input {
      background: var(--bg-canvas);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-sm);
      padding: 6px 9px;
      color: var(--text-primary);
      font-size: 11.5px;
      outline: none;
      width: 100%;
    }
    .form-input:focus {
      border-color: var(--border-focus);
    }

    /* BOTTOM COMPOSER STACK */
    .bottom-dock {
      padding: 8px 10px 10px;
      display: flex;
      flex-direction: column;
      gap: 6px;
      background: rgba(9, 9, 11, 0.94);
      border-top: 1px solid var(--border-subtle);
      flex-shrink: 0;
    }
    .bottom-dock-inner {
      width: 100%;
      max-width: 820px;
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .gate-drawer {
      background: var(--bg-surface-1);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-md);
      overflow: hidden;
    }
    .gate-toggle-row {
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 6px 9px;
      background: transparent;
      border: none;
      color: var(--text-secondary);
      font-size: 10.5px;
      cursor: pointer;
      text-align: left;
      gap: 6px;
    }
    .gate-toggle-row:hover { color: var(--text-primary); }
    .gate-expanded {
      display: none;
      padding: 8px 10px 10px;
      border-top: 1px solid var(--border-subtle);
      flex-direction: column;
      gap: 7px;
      background: var(--bg-surface-2);
    }
    .gate-expanded.open { display: flex; }
    .gate-check-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 11.5px;
      color: var(--text-primary);
      cursor: pointer;
    }

    .composer-box {
      background: #131317;
      border: 1px solid rgba(255, 255, 255, 0.11);
      border-radius: var(--radius-md);
      padding: 9px 10px;
      display: flex;
      flex-direction: column;
      gap: 4px;
      position: relative;
      transition: border-color 0.12s, box-shadow 0.12s;
    }
    .composer-box:focus-within {
      border-color: var(--border-focus);
      box-shadow: 0 0 0 3px rgba(255, 255, 255, 0.05);
    }
    .composer-textarea {
      width: 100%;
      min-height: 46px;
      max-height: 150px;
      background: transparent;
      border: none;
      color: var(--text-primary);
      font-size: 12.5px;
      line-height: 1.45;
      resize: none;
      outline: none;
      font-family: inherit;
      padding-right: 32px;
    }
    .composer-textarea::placeholder { color: var(--text-muted); }
    .send-icon-btn {
      position: absolute;
      right: 8px;
      bottom: 8px;
      width: 26px;
      height: 26px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      border-radius: 7px;
      background: var(--accent-fill);
      color: var(--accent-ink);
      border: none;
      cursor: pointer;
      transition: transform 0.1s, background 0.12s;
    }
    .send-icon-btn:hover { background: #ffffff; transform: translateY(-1px); }

    .composer-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      row-gap: 6px;
      gap: 6px;
      padding-top: 2px;
      min-width: 0;
    }
    .composer-tools {
      display: flex;
      align-items: center;
      gap: 2px;
      min-width: 0;
      flex: 1 1 auto;
    }
    .composer-tools .icon-btn {
      width: 24px;
      height: 24px;
    }
    .model-chip-btn {
      background: var(--bg-surface-2);
      border: 1px solid var(--border-subtle);
      color: var(--text-primary);
      font-size: 10.5px;
      padding: 3px 7px;
      border-radius: var(--radius-sm);
      cursor: pointer;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      max-width: 132px;
      margin-left: 2px;
      transition: border-color 0.12s, background 0.12s;
    }
    .model-chip-btn:hover {
      background: var(--bg-surface-3);
      border-color: var(--border-strong);
    }

    /* SEGMENTED MODE TOGGLE: PLAN | ACT | ORCH */
    .mode-pill {
      display: inline-flex;
      background: var(--bg-surface-1);
      border: 1px solid var(--border-subtle);
      border-radius: 999px;
      padding: 2px;
      gap: 1px;
      flex-shrink: 0;
    }
    .mode-seg {
      border: none;
      background: transparent;
      color: var(--text-secondary);
      font-size: 10.5px;
      font-weight: 500;
      padding: 2px 8px;
      border-radius: 999px;
      cursor: pointer;
    }
    .mode-seg:hover { color: var(--text-primary); }
    .mode-seg.active {
      background: var(--accent-fill);
      color: var(--accent-ink);
      font-weight: 600;
    }

    /* INSPECTOR DRAWER / RIGHT SPLIT PANE */
    .inspector-pane {
      width: 300px;
      background: var(--bg-surface-1);
      border-left: 1px solid var(--border-subtle);
      display: flex;
      flex-direction: column;
      position: absolute;
      top: 0;
      right: 0;
      bottom: 0;
      z-index: 45;
      transform: translateX(100%);
      transition: transform 0.16s ease-out;
      box-shadow: -8px 0 24px rgba(0, 0, 0, 0.75);
    }
    .inspector-pane.open {
      transform: translateX(0);
    }

    /* USAGE DENSE TABLE & TELEMETRY CARD */
    .usage-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 11px;
    }
    .usage-table th {
      text-align: left;
      color: var(--text-muted);
      font-weight: 600;
      padding: 6px 4px;
      border-bottom: 1px solid var(--border-subtle);
    }
    .usage-table td {
      padding: 6px 4px;
      border-bottom: 1px solid var(--border-subtle);
      color: var(--text-secondary);
    }
    .telemetry-grid {
      background: var(--bg-surface-1);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-md);
      padding: 10px 12px;
      display: grid;
      grid-template-columns: auto 1fr;
      gap: 4px 12px;
      font-size: 11px;
    }
    .telemetry-key { color: var(--text-muted); }
    .telemetry-val { color: var(--text-primary); text-align: right; word-break: break-all; }

    /* CONTAINER RESPONSIVE RULES */
    @container terminus-shell (min-width: 560px) {
      .left-icon-rail {
        width: 164px;
        padding: 10px 8px;
      }
      .rail-tab-btn {
        justify-content: flex-start;
        padding: 0 10px;
      }
      .rail-tab-label {
        display: inline;
      }
      .recent-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }

    @container terminus-shell (min-width: 960px) {
      .desktop-history-rail {
        display: flex;
      }
      .inspector-pane {
        position: relative;
        transform: none !important;
        box-shadow: none;
        display: none;
      }
      .inspector-pane.open {
        display: flex;
      }
    }

    /* MODALS & TOAST */
    dialog:not([open]) {
      display: none !important;
    }
    dialog:modal,
    dialog[open] {
      overscroll-behavior: contain;
      background: var(--bg-surface-1);
      color: var(--text-primary);
      border: 1px solid var(--border-strong);
      border-radius: var(--radius-lg);
      padding: 16px;
      max-width: 440px;
      width: 90vw;
      box-shadow: 0 16px 40px rgba(0, 0, 0, 0.9);
      display: flex;
      flex-direction: column;
    }
    dialog.model-picker-dialog[open] {
      max-width: 520px;
      max-height: 85vh;
    }
    .model-picker-list {
      display: flex;
      flex-direction: column;
      gap: 6px;
      overflow-y: auto;
      max-height: 52vh;
      padding-right: 4px;
      margin-top: 6px;
    }
    .model-picker-item {
      display: flex;
      flex-direction: column;
      gap: 3px;
      padding: 9px 12px;
      border-radius: var(--radius-md);
      background: var(--bg-surface-2);
      border: 1px solid var(--border-subtle);
      color: var(--text-primary);
      text-align: left;
      cursor: pointer;
      transition: border-color 0.1s, background 0.1s;
    }
    .model-picker-item:hover {
      background: var(--bg-surface-3);
      border-color: var(--border-strong);
    }
    .model-picker-item.active {
      border-color: var(--accent-primary);
      background: var(--bg-surface-3);
    }
    .model-picker-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .model-picker-title {
      font-size: 12.5px;
      font-weight: 600;
    }
    .model-picker-desc {
      font-size: 11px;
      color: var(--text-secondary);
      line-height: 1.35;
    }
    .model-preset-grid {
      display: flex;
      flex-wrap: wrap;
      gap: 5px;
      margin: 8px 0;
    }
    .model-preset-btn {
      font-size: 10.5px;
      padding: 3px 8px;
      border-radius: var(--radius-sm);
      background: var(--bg-surface-2);
      border: 1px solid var(--border-subtle);
      color: var(--text-secondary);
      cursor: pointer;
      transition: all 0.1s;
    }
    .model-preset-btn:hover {
      background: var(--bg-surface-3);
      color: var(--text-primary);
      border-color: var(--border-strong);
    }
    .model-preset-btn.active {
      background: var(--accent-primary);
      color: var(--text-on-accent);
      border-color: var(--accent-primary);
      font-weight: 600;
    }
    dialog::backdrop {
      backdrop-filter: blur(8px);
      background: rgba(0, 0, 0, 0.72);
    }
    .dialog-form {
      display: flex;
      flex-direction: column;
      gap: 10px;
      margin-top: 10px;
    }
    .toast-banner {
      display: none;
      position: fixed;
      top: 48px;
      left: 50%;
      transform: translateX(-50%);
      background: var(--bg-surface-3);
      border: 1px solid var(--border-strong);
      color: var(--text-primary);
      padding: 6px 12px;
      border-radius: var(--radius-sm);
      font-size: 11px;
      z-index: 99;
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.85);
    }
    .visually-hidden {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip: rect(0, 0, 0, 0);
    }
  </style>
</head>
<body data-host="${hostMode}">
  <!-- MINIMAL PERSISTENT HEADER (38PX) -->
  <header class="topbar">
    <button type="button" class="brand-btn" id="brand-home-btn" aria-label="TERMINUS Home">
      <svg width="16" height="16" viewBox="0 0 180 180" fill="none" style="flex-shrink:0;">
        <g fill="none" stroke="#f4f4f5" stroke-width="12" stroke-linecap="square" stroke-linejoin="miter">
          <path d="M46 74 V46 H74" />
          <path d="M126 46 H154 V74" />
          <path d="M46 126 V154 H74" />
          <path d="M126 154 H154 V126" />
        </g>
        <path d="M68 72 H132 V86 H107 V130 H93 V86 H68 Z" fill="#f4f4f5" />
        <rect x="135" y="128" width="13" height="13" fill="#f4f4f5" />
      </svg>
      <strong class="mono brand-wordmark">TERMINUS</strong>
      <span class="status-dot" title="Runtime Online"></span>
    </button>

    <div class="header-actions" role="toolbar" aria-label="Workspace Navigation">
      <button type="button" class="icon-btn" id="nav-new-btn" data-tip="New Task" aria-label="New Task">
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M8 2.5v11M2.5 8h11"/></svg>
      </button>
      <button type="button" class="icon-btn" data-view="security" data-tip="Security & Defense" aria-label="Security & Defense">
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M8 1.5l5 2v4c0 3.3-2.1 5.7-5 7-2.9-1.3-5-3.7-5-7v-4l5-2z"/></svg>
      </button>
      <button type="button" class="icon-btn" data-view="customize" data-tip="Customize (Skills, MCP, Plugins)" aria-label="Customize">
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M10.2 2.3a3.2 3.2 0 00-4 4L2.5 10l1.5 1.5 3.7-3.7a3.2 3.2 0 004-4L9.9 5.6 8.4 4.1l1.8-1.8z"/></svg>
      </button>
      <button type="button" class="icon-btn" data-view="history" data-tip="History" aria-label="Session History">
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><circle cx="8" cy="8" r="5.5"/><path d="M8 4.8V8l2.2 1.5"/></svg>
      </button>
      <button type="button" class="icon-btn" data-view="usage" data-tip="Usage & Telemetry" aria-label="Usage & Telemetry">
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M3 13V8M8 13V4M13 13V6"/></svg>
      </button>
      <button type="button" class="icon-btn" data-view="settings" data-tip="Settings" aria-label="Settings">
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><circle cx="8" cy="8" r="2.2"/><path d="M8 1.8v1.4M8 12.8v1.4M1.8 8h1.4M12.8 8h1.4M3.6 3.6l1 1M11.4 11.4l1 1M12.4 3.6l-1 1M4.6 11.4l-1 1"/></svg>
      </button>
      <button type="button" class="icon-btn" id="open-full-btn" data-tip="Open Full Tab" aria-label="Open Full Tab">
        <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M9.5 2.5h4v4M6.5 13.5h-4v-4M13.5 2.5L9 7M2.5 13.5L7 9"/></svg>
      </button>
    </div>
  </header>

  <div id="toast-banner" class="toast-banner" role="status" aria-live="polite"></div>

  <!-- RESPONSIVE CONTAINER SHELL -->
  <div class="app-shell">
    <!-- WIDE WEB PREVIEW LEFT HISTORY RAIL (>= 960px) -->
    <aside class="desktop-history-rail" aria-label="Recent Sessions">
      <div class="desktop-rail-header">
        <span>SESSIONS</span>
        <button type="button" class="link-btn" id="desktop-new-session-btn">+ New</button>
      </div>
      <div class="desktop-rail-list" id="desktop-sessions-list"></div>
    </aside>

    <main class="main-stage">
      <!-- 1. WORKSPACE (HOME + EXECUTION TIMELINE + COMPOSER) -->
      <section id="panel-workspace" class="view-panel active" aria-label="Workspace">
        <!-- Contextual Run Control Strip (visible during active/resumed tasks) -->
        <div class="run-strip" id="run-strip">
          <div style="display:flex;align-items:center;gap:6px;min-width:0;">
            <span id="session-status-badge" class="badge">IDLE</span>
            <span id="active-task-label" class="mono" style="font-size:11px;color:var(--text-secondary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:160px;"></span>
          </div>
          <div style="display:flex;align-items:center;gap:4px;">
            <button type="button" id="pause-btn" class="btn btn-sm">Pause</button>
            <button type="button" id="stop-btn" class="btn btn-sm btn-danger" disabled>Stop</button>
            <button type="button" id="inspect-drawer-btn" class="btn btn-sm">Inspect</button>
          </div>
        </div>

        <div class="workspace-scroll" id="workspace-scroll">
          <!-- Home Empty State -->
          <div class="home-empty" id="home-empty">
            <div class="home-hero">
              <div class="hero-emblem">
                <svg width="24" height="24" viewBox="0 0 180 180" fill="none">
                  <g fill="none" stroke="#fafafa" stroke-width="12" stroke-linecap="square" stroke-linejoin="miter">
                    <path d="M46 74 V46 H74" />
                    <path d="M126 46 H154 V74" />
                    <path d="M46 126 V154 H74" />
                    <path d="M126 154 H154 V126" />
                  </g>
                  <path d="M68 72 H132 V86 H107 V130 H93 V86 H68 Z" fill="#fafafa" />
                  <rect x="135" y="128" width="13" height="13" fill="#fafafa" />
                </svg>
              </div>
              <h1>What would you like to engineer?</h1>
              <p class="home-hero-sub">Security-first autonomous coding · Red/Blue verification</p>
            </div>

            <div class="quick-grid" aria-label="Specialist Quick Actions">
              <button type="button" class="quick-card" data-quick-mode="orchestrate" data-quick-prompt="[Specialist: StaffUIUXDesignerHarness] Build a responsive, high-craft UI component with search, multi-criteria sort, and clean empty states">
                <span class="quick-card-head">
                  <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="2" y="2.5" width="12" height="11" rx="1.5"/><path d="M2 6h12"/></svg>
                  Design UI
                </span>
                <span class="quick-card-desc">Staff UI/UX craft</span>
              </button>
              <button type="button" class="quick-card" data-quick-action="redteam">
                <span class="quick-card-head">
                  <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M8 1.5l5 2v4c0 3.3-2.1 5.7-5 7-2.9-1.3-5-3.7-5-7v-4l5-2z"/></svg>
                  Red Team
                </span>
                <span class="quick-card-desc">OWASP &amp; DAST scan</span>
              </button>
              <button type="button" class="quick-card" data-quick-mode="plan" data-quick-prompt="[Specialist: PrincipalArchitectHarness] Design a schema-first architecture plan for ">
                <span class="quick-card-head">
                  <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 4h10M3 8h7M3 12h5"/></svg>
                  Architect
                </span>
                <span class="quick-card-desc">Schema &amp; risk plan</span>
              </button>
              <button type="button" class="quick-card" data-quick-mode="orchestrate" data-quick-prompt="[Specialist: BlueTeamDefenderHarness] Audit modified files for OWASP vulnerabilities, fix root causes, and add regression tests">
                <span class="quick-card-head">
                  <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 8.5l3 3 7-7"/></svg>
                  Blue Team
                </span>
                <span class="quick-card-desc">Harden &amp; patch bugs</span>
              </button>
            </div>

            <div class="recent-header">
              <span>RECENT</span>
              <button type="button" class="link-btn" id="home-view-all-btn">View All &rsaquo;</button>
            </div>
            <div class="recent-grid" id="home-recent-list"></div>
          </div>

          <!-- Active Timeline Stream -->
          <div id="execution-stream" style="display:none;flex-direction:column;gap:8px;max-width:820px;width:100%;margin:0 auto;"></div>
        </div>

        <!-- Bottom Sticky Policy Gate + Boxed Composer -->
        <div class="bottom-dock">
          <div class="bottom-dock-inner">
            <div class="gate-drawer">
              <button type="button" class="gate-toggle-row" id="gate-toggle-btn" aria-expanded="false">
                <span style="display:inline-flex;align-items:center;gap:5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0;">
                  <svg width="11" height="11" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" style="flex-shrink:0;color:var(--status-ok);"><path d="M8 1.5l5 2v4c0 3.3-2.1 5.7-5 7-2.9-1.3-5-3.7-5-7v-4l5-2z"/></svg>
                  <span id="gate-summary-text" style="color:var(--text-secondary);">Auto Read · Ask Write</span>
                </span>
                <span style="display:flex;align-items:center;gap:6px;flex-shrink:0;">
                  <span class="mono" id="dock-cost-badge" style="font-size:10.5px;color:var(--text-secondary);background:var(--bg-surface-2);padding:1px 6px;border-radius:4px;border:1px solid var(--border-subtle);" title="Session cost">$0.00</span>
                  <span id="gate-chevron">&rsaquo;</span>
                </span>
              </button>
              <div class="gate-expanded" id="gate-expanded">
                <label class="gate-check-item">
                  <span>Auto-approve read-only workspace inspection</span>
                  <input type="checkbox" role="switch" class="ui-switch" id="gate-read" checked />
                </label>
                <label class="gate-check-item">
                  <span>Run verified Red Team + Skeptic pass after edits</span>
                  <input type="checkbox" role="switch" class="ui-switch" id="gate-redteam" />
                </label>
                <label class="gate-check-item">
                  <span>Require interactive human confirmation on write / shell</span>
                  <input type="checkbox" role="switch" class="ui-switch" id="gate-ask-write" checked disabled />
                </label>
                <div style="display:flex;align-items:center;justify-content:space-between;padding:8px 0;border-top:1px solid var(--border-subtle);margin-top:6px;">
                  <div style="display:flex;flex-direction:column;">
                    <span style="font-size:11.5px;color:var(--text-primary);font-weight:500;">Spend Budget Cap (USD)</span>
                    <span style="font-size:10.5px;color:var(--text-muted);">Tokens are unlimited. Agent only halts if session cost exceeds this dollar limit (0 = Unlimited).</span>
                  </div>
                  <div style="display:flex;align-items:center;gap:6px;">
                    <span class="mono" style="font-size:12px;color:var(--text-secondary);">$</span>
                    <input type="number" step="0.5" min="0" max="1000" id="gate-budget-usd" class="form-input mono" style="width:75px;padding:3px 6px;font-size:11.5px;height:24px;" value="0" placeholder="0" title="Set to 0 for unlimited" />
                  </div>
                </div>
              </div>
            </div>

            <form id="composer-form">
              <div class="composer-box">
                <label for="composer-textarea" class="visually-hidden">Task prompt</label>
                <textarea id="composer-textarea" class="composer-textarea" placeholder="Ask TERMINUS to build, audit, or fix... (@ files, / commands)"></textarea>
                <button type="submit" id="send-submit-btn" class="send-icon-btn" title="Send Task (Enter)" aria-label="Send Task">
                  <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M14 2L7.2 8.8M14 2l-4.2 12-2.6-5.2L2 6.2 14 2z"/></svg>
                </button>
              </div>
              <div class="composer-footer">
                <div class="composer-tools">
                  <button type="button" class="icon-btn" id="tool-at-btn" data-tip="Add Context (@)" aria-label="Add Context">
                    <span class="mono" style="font-size:12px;">@</span>
                  </button>
                  <button type="button" class="icon-btn" id="tool-plus-btn" data-tip="New Session / Attach" aria-label="New Session">
                    <span style="font-size:14px;">+</span>
                  </button>
                  <button type="button" class="icon-btn" id="tool-mcp-btn" data-tip="Manage MCP Servers" aria-label="Manage MCP Servers">
                    <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="2" y="2.5" width="12" height="4" rx="1"/><rect x="2" y="9.5" width="12" height="4" rx="1"/></svg>
                  </button>
                  <button type="button" class="icon-btn" id="tool-customize-btn" data-tip="Customize Skills & Rules" aria-label="Customize">
                    <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M8 2.5v11M4 13.5h8M3 6.5l5-2 5 2"/></svg>
                  </button>
                  <button type="button" class="model-chip-btn mono" id="composer-model-btn" title="Configure Model Providers">Qwen3 235B ▾</button>
                </div>

                <div class="mode-pill" role="radiogroup" aria-label="Execution Mode">
                  <button type="button" class="mode-seg" data-mode="plan">Plan</button>
                  <button type="button" class="mode-seg" data-mode="act">Act</button>
                  <button type="button" class="mode-seg active" data-mode="orchestrate">Orch</button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </section>

      <!-- 2. CUSTOMIZE VIEW (SKILLS | MCP | PLUGINS | RULES | AGENTS) -->
      <section id="panel-customize" class="view-panel" aria-label="Customize">
        <div class="subview-header">
          <h2 class="subview-title">Customize</h2>
          <button type="button" class="btn btn-sm btn-primary done-btn">Done</button>
        </div>
        <div class="tab-bar" role="tablist">
          <button type="button" class="tab-item active" data-cust="skills">Skills</button>
          <button type="button" class="tab-item" data-cust="mcp">MCP</button>
          <button type="button" class="tab-item" data-cust="plugins">Plugins</button>
          <button type="button" class="tab-item" data-cust="rules">Rules</button>
          <button type="button" class="tab-item" data-cust="agents">Agents</button>
        </div>
        <div id="customize-subpills" class="subpill-bar"></div>
        <div class="subview-scroll">
          <div class="centered-max" id="customize-content"></div>
        </div>
      </section>

      <!-- 3. SECURITY & DEFENSE VIEW (LEFT ICON RAIL + DONE) -->
      <section id="panel-security" class="view-panel" aria-label="Security & Defense">
        <div class="subview-header">
          <h2 class="subview-title">Security &amp; Defense</h2>
          <button type="button" class="btn btn-sm btn-primary done-btn">Done</button>
        </div>
        <div class="split-subview">
          <nav class="left-icon-rail" aria-label="Security Sections">
            <button type="button" class="rail-tab-btn active" data-sec="redteam" title="Red Team & DAST">
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M8 1.5l5 2v4c0 3.3-2.1 5.7-5 7-2.9-1.3-5-3.7-5-7v-4l5-2z"/></svg>
              <span class="rail-tab-label">Red Team</span>
            </button>
            <button type="button" class="rail-tab-btn" data-sec="blueteam" title="Blue Team & Skeptic">
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M2.5 8.5l3.5 3.5L13.5 4.5"/></svg>
              <span class="rail-tab-label">Blue Team</span>
            </button>
            <button type="button" class="rail-tab-btn" data-sec="antirea" title="Anti-REA Hardening">
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="3" y="7" width="10" height="7" rx="1"/><path d="M5.5 7V5a2.5 2.5 0 015 0v2"/></svg>
              <span class="rail-tab-label">Anti-REA</span>
            </button>
            <button type="button" class="rail-tab-btn" data-sec="audit" title="Permission Audit Log">
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M3 4h10M3 8h10M3 12h6"/></svg>
              <span class="rail-tab-label">Audit Log</span>
            </button>
          </nav>
          <div class="subview-scroll">
            <div class="centered-max" id="security-content"></div>
          </div>
        </div>
      </section>

      <!-- 4. HISTORY VIEW -->
      <section id="panel-history" class="view-panel" aria-label="History">
        <div class="subview-header">
          <h2 class="subview-title">History</h2>
          <button type="button" class="btn btn-sm btn-primary done-btn">Done</button>
        </div>
        <div class="subview-scroll">
          <div class="centered-max">
            <input type="text" id="history-search" class="form-input" placeholder="Fuzzy search session history..." />
            <div id="history-list" style="display:flex;flex-direction:column;gap:8px;"></div>
          </div>
        </div>
      </section>

      <!-- 5. USAGE & TELEMETRY VIEW -->
      <section id="panel-usage" class="view-panel" aria-label="Usage & Telemetry">
        <div class="subview-header">
          <h2 class="subview-title">Usage &amp; Telemetry</h2>
          <button type="button" class="btn btn-sm btn-primary done-btn">Done</button>
        </div>
        <div class="tab-bar">
          <button type="button" class="tab-item active" data-usage="history">Usage History</button>
          <button type="button" class="tab-item" data-usage="telemetry">System Telemetry</button>
        </div>
        <div class="subview-scroll">
          <div class="centered-max" id="usage-content"></div>
        </div>
      </section>

      <!-- 6. SETTINGS VIEW (LEFT ICON RAIL + DONE) -->
      <section id="panel-settings" class="view-panel" aria-label="Settings">
        <div class="subview-header">
          <h2 class="subview-title">Settings</h2>
          <button type="button" class="btn btn-sm btn-primary done-btn">Done</button>
        </div>
        <div class="split-subview">
          <nav class="left-icon-rail" aria-label="Settings Categories">
            <button type="button" class="rail-tab-btn active" data-set="models" title="API & Models">
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M2.5 4.5h11M2.5 8h11M2.5 11.5h11"/><circle cx="6" cy="4.5" r="1.2" fill="currentColor"/><circle cx="10.5" cy="8" r="1.2" fill="currentColor"/><circle cx="5" cy="11.5" r="1.2" fill="currentColor"/></svg>
              <span class="rail-tab-label">API &amp; Models</span>
            </button>
            <button type="button" class="rail-tab-btn" data-set="features" title="Features">
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M2.5 8l3 3 8-8"/></svg>
              <span class="rail-tab-label">Features</span>
            </button>
            <button type="button" class="rail-tab-btn" data-set="sandbox" title="Terminal & Sandbox">
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="2" y="3" width="12" height="10" rx="1.2"/><path d="M4.5 6.5l2.5 1.8-2.5 1.8M8 10.5h3"/></svg>
              <span class="rail-tab-label">Sandbox</span>
            </button>
            <button type="button" class="rail-tab-btn" data-set="about" title="About TERMINUS">
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><circle cx="8" cy="8" r="5.5"/><path d="M8 7.2v4M8 5.2v.4"/></svg>
              <span class="rail-tab-label">About</span>
            </button>
          </nav>
          <div class="subview-scroll">
            <div class="centered-max" id="settings-content"></div>
          </div>
        </div>
      </section>
    </main>

    <!-- TASK INSPECTOR DRAWER / SPLIT PANE -->
    <aside id="inspector-pane" class="inspector-pane" aria-label="Task Inspector">
      <div class="subview-header" style="height:40px;padding:0 10px;">
        <strong style="font-size:12px;">Task Inspector</strong>
        <button type="button" id="close-inspector-btn" class="btn btn-sm">✕</button>
      </div>
      <div class="tab-bar" style="padding:0 8px;gap:10px;">
        <button type="button" class="tab-item active" data-insp="verification">Verification</button>
        <button type="button" class="tab-item" data-insp="diff">Diff</button>
        <button type="button" class="tab-item" data-insp="plan">Plan</button>
        <button type="button" class="tab-item" data-insp="files">Files</button>
      </div>
      <div id="inspector-content" class="subview-scroll" style="padding:10px;"></div>
    </aside>
  </div>

  <!-- MODALS -->
  <dialog id="unsaved-config-dialog">
    <div style="display:flex;justify-content:space-between;align-items:center;">
      <strong style="font-size:13px;">Unsaved Changes</strong>
      <button type="button" id="close-unsaved-dialog" class="btn btn-sm">✕</button>
    </div>
    <p style="font-size:11.5px;color:var(--text-secondary);margin:8px 0 12px;">You have unsaved edits in instruction rules. Discard or save before leaving?</p>
    <div style="display:flex;justify-content:flex-end;gap:6px;">
      <button type="button" id="discard-unsaved-btn" class="btn btn-sm">Discard</button>
      <button type="button" id="save-unsaved-btn" class="btn btn-sm btn-primary">Save &amp; Continue</button>
    </div>
  </dialog>

  <dialog id="agent-dialog">
    <div style="display:flex;justify-content:space-between;align-items:center;">
      <strong style="font-size:13px;">Register Specialist Agent</strong>
      <button type="button" id="close-agent-modal" class="btn btn-sm">✕</button>
    </div>
    <form id="agent-form" class="dialog-form">
      <input type="text" id="new-agent-name" class="form-input" placeholder="Agent Name (e.g. ApiSecurityReviewer)" required />
      <input type="text" id="new-agent-role" class="form-input" placeholder="Role description" required />
      <textarea id="new-agent-prompt" class="form-input" style="min-height:72px;" placeholder="System instructions & constraints"></textarea>
      <div style="display:flex;justify-content:flex-end;gap:6px;">
        <button type="button" id="cancel-agent-modal" class="btn btn-sm">Cancel</button>
        <button type="submit" class="btn btn-sm btn-primary">Save Agent</button>
      </div>
    </form>
  </dialog>

  <dialog id="mcp-dialog">
    <div style="display:flex;justify-content:space-between;align-items:center;">
      <strong style="font-size:13px;">Add MCP Server</strong>
      <button type="button" id="close-mcp-modal" class="btn btn-sm">✕</button>
    </div>
    <form id="mcp-form" class="dialog-form">
      <input type="text" id="new-mcp-id" class="form-input" placeholder="Server ID (e.g. postgres-db)" required />
      <input type="text" id="new-mcp-cmd" class="form-input" placeholder="Command (e.g. npx)" required />
      <input type="text" id="new-mcp-args" class="form-input" placeholder="Arguments (space-separated)" />
      <div style="display:flex;justify-content:flex-end;gap:6px;">
        <button type="button" id="cancel-mcp-modal" class="btn btn-sm">Cancel</button>
        <button type="submit" class="btn btn-sm btn-primary">Connect Server</button>
      </div>
    </form>
  </dialog>

  <dialog id="model-picker-dialog" class="model-picker-dialog">
    <div style="display:flex;justify-content:space-between;align-items:center;padding-bottom:8px;border-bottom:1px solid var(--border-subtle);">
      <div>
        <strong style="font-size:13px;">Select AI Provider &amp; Model</strong>
        <div style="font-size:11px;color:var(--text-secondary);">BYOK Multi-Provider Gateway (Nebius · Anthropic · OpenAI · Gemini · OpenRouter · DeepSeek · Groq · Ollama)</div>
      </div>
      <button type="button" id="close-model-dialog" class="btn btn-sm" onclick="this.closest('dialog')?.close()">✕</button>
    </div>
    <div class="subpill-bar" id="model-provider-pills" style="margin-top:8px;padding:0;border:none;flex-wrap:wrap;gap:4px;"></div>
    <div style="margin-top:8px;display:flex;gap:6px;">
      <input type="text" id="model-search-input" class="form-input" placeholder="Search or enter custom model ID (e.g. qwen, r1, claude, gpt-5.4)..." />
      <button type="button" id="apply-custom-model-btn" class="btn btn-sm">Use ID</button>
    </div>
    <div class="tab-bar" style="margin-top:8px;" id="model-filter-tabs">
      <button type="button" class="tab-item active" data-modelfilter="all">All</button>
      <button type="button" class="tab-item" data-modelfilter="coding">Coding</button>
      <button type="button" class="tab-item" data-modelfilter="reasoning">Reasoning</button>
      <button type="button" class="tab-item" data-modelfilter="fast">Fast</button>
      <button type="button" class="tab-item" data-modelfilter="general">1M &amp; General</button>
    </div>
    <div class="model-picker-list" id="model-picker-list"></div>
    <div style="margin-top:10px;padding-top:8px;border-top:1px solid var(--border-subtle);display:flex;justify-content:space-between;align-items:center;">
      <span id="active-provider-status" style="font-size:11px;color:var(--text-muted);">Active Provider: Nebius</span>
      <button type="button" id="goto-model-settings-btn" class="link-btn" style="font-size:11.5px;">API Keys &amp; Settings ›</button>
    </div>
  </dialog>

  <script>
    (function() {
      const boot = ${safeBootstrapJson};
      const vscodeApi = typeof acquireVsCodeApi === "function" ? acquireVsCodeApi() : null;

      let activeView = "workspace";
      let customizeTab = "skills";
      let skillsFilter = "all";
      let securityTab = "redteam";
      let usageTab = "history";
      let settingsTab = "models";
      let inspectorTab = "verification";
      let activeMode = "orchestrate";

      const sessions = Array.isArray(boot.sessions) ? [...boot.sessions] : [];
      let activeSessionId = "";
      let executionStatus = "idle";
      let isPaused = false;
      let dirtyRules = new Map();
      let pendingNavigationAction = null;
      let lastSecurityResult = null;
      let lastAntiReaResult = null;

      const toastBanner = document.getElementById("toast-banner");
      function showToast(msg, durationMs = 2600) {
        if (!toastBanner) return;
        toastBanner.textContent = msg;
        toastBanner.style.display = "block";
        setTimeout(() => { toastBanner.style.display = "none"; }, durationMs);
      }

      function escHtml(v) {
        return String(v == null ? "" : v)
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;")
          .replace(/"/g, "&quot;")
          .replace(/'/g, "&#39;");
      }

      function fmtDate(ts) {
        try {
          const d = new Date(Number(ts || Date.now()));
          return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
        } catch {
          return "";
        }
      }

      function fmtCost(v) {
        return "$" + Number(v || 0).toFixed(2);
      }

      // RPC BRIDGE
      let rpcSeq = 0;
      const pendingRpcs = new Map();
      function callRpc(method, params = {}) {
        if (vscodeApi) {
          const requestId = "rpc-" + (++rpcSeq);
          return new Promise((resolve, reject) => {
            pendingRpcs.set(requestId, { resolve, reject });
            vscodeApi.postMessage({ type: "rpc", requestId, method, params });
            setTimeout(() => {
              if (pendingRpcs.has(requestId)) {
                pendingRpcs.delete(requestId);
                reject(new Error("RPC timeout: " + method));
              }
            }, 30000);
          });
        }
        return fetch("/api/rpc", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ method, params }),
        }).then(r => r.json()).then(d => {
          if (!d.ok) throw new Error(d.error || "RPC Failed");
          return d.result;
        });
      }

      window.addEventListener("message", (event) => {
        const msg = event.data;
        if (!msg) return;
        if (msg.type === "rpc_response" && msg.requestId) {
          const pending = pendingRpcs.get(msg.requestId);
          if (pending) {
            pendingRpcs.delete(msg.requestId);
            if (msg.ok) pending.resolve(msg.result);
            else pending.reject(new Error(msg.error || "RPC failed"));
          }
        } else if (msg.type === "runtime_event" && msg.envelope) {
          appendEventCard(msg.envelope);
        }
      });

      if (!vscodeApi && typeof EventSource === "function") {
        try {
          const es = new EventSource("/api/events?sessionId=*");
          es.onmessage = (ev) => {
            try {
              const envelope = JSON.parse(ev.data);
              if (envelope && envelope.payload) appendEventCard(envelope);
            } catch {}
          };
        } catch {}
      }

      // VIEW NAVIGATION WITH DIRTY GUARD
      function navigateTo(view, subOptions) {
        if (dirtyRules.size > 0 && view !== "customize") {
          pendingNavigationAction = () => { dirtyRules.clear(); navigateTo(view, subOptions); };
          document.getElementById("unsaved-config-dialog")?.showModal();
          return;
        }
        activeView = view;
        document.getElementById("model-picker-dialog")?.close();
        document.querySelectorAll(".view-panel").forEach(p => p.classList.remove("active"));
        document.getElementById("panel-" + view)?.classList.add("active");
        document.querySelectorAll(".header-actions [data-view]").forEach(b => {
          b.classList.toggle("active", b.getAttribute("data-view") === view);
        });

        if (subOptions && subOptions.customizeTab) customizeTab = subOptions.customizeTab;
        if (subOptions && subOptions.securityTab) securityTab = subOptions.securityTab;
        if (subOptions && subOptions.settingsTab) settingsTab = subOptions.settingsTab;

        if (view === "workspace") renderHomeAndDesktopRail();
        else if (view === "customize") renderCustomizeView();
        else if (view === "security") renderSecurityView();
        else if (view === "history") renderHistoryView();
        else if (view === "usage") renderUsageView();
        else if (view === "settings") renderSettingsView();
      }

      document.querySelectorAll(".header-actions [data-view]").forEach(btn => {
        btn.addEventListener("click", () => navigateTo(btn.getAttribute("data-view") || "workspace"));
      });
      document.querySelectorAll(".done-btn").forEach(btn => {
        btn.addEventListener("click", () => navigateTo("workspace"));
      });
      document.getElementById("brand-home-btn")?.addEventListener("click", () => resetToHome());
      document.getElementById("nav-new-btn")?.addEventListener("click", () => resetToHome());
      document.getElementById("desktop-new-session-btn")?.addEventListener("click", () => resetToHome());
      document.getElementById("open-full-btn")?.addEventListener("click", () => {
        if (vscodeApi) vscodeApi.postMessage({ type: "rpc", method: "openWorkspaceTab", params: {} });
      });

      function resetToHome() {
        finalizeActiveThought();
        lastErrorMessage = "";
        activeSessionId = "";
        executionStatus = "idle";
        isPaused = false;
        const stream = document.getElementById("execution-stream");
        if (stream) {
          stream.innerHTML = "";
          stream.style.display = "none";
        }
        const empty = document.getElementById("home-empty");
        if (empty) empty.style.display = "flex";
        updateRunStrip();
        navigateTo("workspace");
      }

      // DIRTY DIALOG HANDLERS
      const unsavedDialog = document.getElementById("unsaved-config-dialog");
      document.getElementById("close-unsaved-dialog")?.addEventListener("click", () => unsavedDialog?.close());
      document.getElementById("discard-unsaved-btn")?.addEventListener("click", () => {
        unsavedDialog?.close();
        if (pendingNavigationAction) {
          const fn = pendingNavigationAction;
          pendingNavigationAction = null;
          fn();
        }
      });
      document.getElementById("save-unsaved-btn")?.addEventListener("click", async () => {
        for (const [path, content] of dirtyRules.entries()) {
          await callRpc("saveInstructionFile", { path, content });
        }
        dirtyRules.clear();
        unsavedDialog?.close();
        showToast("Instruction changes saved.");
        if (pendingNavigationAction) {
          const fn = pendingNavigationAction;
          pendingNavigationAction = null;
          fn();
        }
      });

      // RUN CONTROLS (PAUSE / RESUME / STOP / INSPECT)
      const pauseBtn = document.getElementById("pause-btn");
      const stopBtn = document.getElementById("stop-btn");
      const statusBadge = document.getElementById("session-status-badge");
      const runStrip = document.getElementById("run-strip");

      function updateRunStrip() {
        if (!runStrip) return;
        const hasActiveStream = document.getElementById("execution-stream")?.style.display === "flex";
        runStrip.classList.toggle("visible", Boolean(activeSessionId) || hasActiveStream);
        if (statusBadge) {
          statusBadge.textContent = executionStatus.toUpperCase();
          statusBadge.className = "badge " + (
            executionStatus === "stopped" || executionStatus === "failed" ? "badge-danger" :
            executionStatus === "paused" || executionStatus === "awaiting_approval" ? "badge-warn" :
            "badge-verified"
          );
        }
        const canPause = executionStatus === "running" || isPaused;
        const canStop = executionStatus === "running" || executionStatus === "paused" || executionStatus === "awaiting_approval";
        if (pauseBtn) {
          pauseBtn.textContent = isPaused ? "Resume" : "Pause";
          pauseBtn.className = isPaused ? "btn btn-sm btn-primary" : "btn btn-sm";
          pauseBtn.disabled = !canPause;
          pauseBtn.style.display = canPause ? "inline-flex" : "none";
        }
        if (stopBtn) {
          stopBtn.disabled = !canStop;
          stopBtn.style.display = canStop ? "inline-flex" : "none";
        }
      }

      pauseBtn?.addEventListener("click", async () => {
        if (!activeSessionId) return;
        try {
          if (isPaused) {
            await callRpc("resumeExecution", { sessionId: activeSessionId });
            isPaused = false;
            executionStatus = "running";
            showToast("Execution resumed.");
          } else {
            await callRpc("pauseExecution", { sessionId: activeSessionId });
            isPaused = true;
            executionStatus = "paused";
            showToast("Execution paused.");
          }
          updateRunStrip();
        } catch (err) {
          showToast("Pause/Resume error: " + err.message);
        }
      });

      stopBtn?.addEventListener("click", async () => {
        if (!activeSessionId) return;
        try {
          await callRpc("stopExecution", { sessionId: activeSessionId });
          isPaused = false;
          executionStatus = "stopped";
          updateRunStrip();
          showToast("Execution stopped.");
        } catch (err) {
          showToast("Stop error: " + err.message);
        }
      });

      const inspectorPane = document.getElementById("inspector-pane");
      document.getElementById("inspect-drawer-btn")?.addEventListener("click", () => {
        inspectorPane?.classList.toggle("open");
        renderInspectorTab();
      });
      document.getElementById("close-inspector-btn")?.addEventListener("click", () => {
        inspectorPane?.classList.remove("open");
      });
      document.querySelectorAll("[data-insp]").forEach(tab => {
        tab.addEventListener("click", () => {
          inspectorTab = tab.getAttribute("data-insp") || "verification";
          document.querySelectorAll("[data-insp]").forEach(t => t.classList.remove("active"));
          tab.classList.add("active");
          renderInspectorTab();
        });
      });

      async function renderInspectorTab() {
        const body = document.getElementById("inspector-content");
        if (!body) return;
        if (inspectorTab === "verification") {
          let verdictHtml = "";
          if (activeSessionId) {
            try {
              const vr = await callRpc("getVerificationResults", { sessionId: activeSessionId });
              if (vr && vr.overallVerdict) {
                verdictHtml =
                  '<div class="card" style="margin-top:8px;"><div class="card-header"><span class="card-title">Session Verdict</span>' +
                  '<span class="badge ' + (vr.overallVerdict === "VERIFIED" ? "badge-verified" : "badge-warn") + '">' + escHtml(vr.overallVerdict) + '</span></div>' +
                  '<div style="font-size:11px;color:var(--text-secondary);">' + escHtml(vr.summary || "") + '</div></div>';
              }
            } catch {}
          }
          body.innerHTML =
            '<div class="card"><div class="card-title">Evidence Ledger (SHA-256)</div>' +
            '<div style="font-size:11px;color:var(--text-secondary);">Records Persisted: <strong style="color:var(--text-primary);">' + escHtml((boot.usage && boot.usage.evidenceRecordCount) || 0) + '</strong></div>' +
            '<div style="font-size:11px;color:var(--text-secondary);">Self-Certification: <span class="badge badge-danger">Blocked</span></div>' +
            '<div style="font-size:11px;color:var(--text-secondary);">False Acceptance Rate: <span class="mono">0.00%</span></div>' +
            '</div>' + verdictHtml;
        } else if (inspectorTab === "diff") {
          if (!activeSessionId) {
            body.innerHTML = '<div class="card"><div class="card-title">Workspace Snapshots</div><div style="font-size:11px;color:var(--text-secondary);">Select or start a session to inspect file diffs and rollbacks.</div></div>';
            return;
          }
          try {
            const diff = await callRpc("getFileDiff", { sessionId: activeSessionId });
            const files = (diff && Array.isArray(diff.files)) ? diff.files : [];
            body.innerHTML = files.length === 0
              ? '<div class="card"><div class="card-title">No Modified Files</div><div style="font-size:11px;color:var(--text-secondary);">Working tree matches pre-edit baseline snapshots.</div></div>'
              : '<div style="display:flex;justify-content:flex-end;margin-bottom:8px;"><button type="button" class="btn btn-sm btn-danger" id="restore-checkpoint-btn">Restore All Checkpoints</button></div>' +
                files.map(f =>
                  '<div class="card" style="margin-bottom:8px;">' +
                  '<div class="card-header"><span class="mono" style="font-size:11px;font-weight:600;">' + escHtml(f.path) + '</span>' +
                  '<div style="display:flex;gap:4px;align-items:center;"><span class="badge mono">+' + escHtml(f.additions) + ' / -' + escHtml(f.deletions) + '</span>' +
                  '<button type="button" class="btn btn-sm" data-revert-file="' + escHtml(f.path) + '">Revert</button></div></div>' +
                  '<pre class="mono" style="font-size:10px;max-height:140px;overflow:auto;background:var(--bg-canvas);padding:6px;border-radius:4px;margin:0;color:var(--text-secondary);">' + escHtml(f.unifiedDiff || "") + '</pre>' +
                  '</div>'
                ).join("");
          } catch (err) {
            body.innerHTML = '<div class="card"><div style="color:var(--status-danger);font-size:11px;">Diff fetch error: ' + escHtml(err.message) + '</div></div>';
          }
        } else if (inspectorTab === "plan") {
          let planText = "";
          if (activeSessionId) {
            try {
              planText = (await callRpc("getTaskPlan", { sessionId: activeSessionId })) || "";
            } catch {}
          }
          body.innerHTML = planText
            ? '<pre class="card mono" style="font-size:10.5px;white-space:pre-wrap;overflow:auto;color:var(--text-secondary);">' + escHtml(planText) + '</pre>'
            : '<div class="card"><div class="card-title">Orchestrator Plan</div><div style="font-size:11px;color:var(--text-secondary);">Tasks execute via typed specialist contracts under permission and verification gates.</div></div>';
        } else {
          const map = (boot.instructions && boot.instructions.repoMapPreview) || "No repository map.";
          body.innerHTML = '<pre class="card mono" style="font-size:10px;white-space:pre-wrap;overflow:auto;">' + escHtml(map) + '</pre>';
        }
      }

      // HOME RECENT + DESKTOP SIDEBAR RAIL
      function renderHomeAndDesktopRail() {
        const recentEl = document.getElementById("home-recent-list");
        const desktopList = document.getElementById("desktop-sessions-list");
        if (recentEl) {
          recentEl.innerHTML = sessions.length === 0
            ? '<div class="card"><div style="font-size:11.5px;color:var(--text-secondary);">No sessions yet. Pick a quick action or enter a task below.</div></div>'
            : sessions.slice(0, 4).map(s => {
              const dotClass = s.status === "completed" ? "done" : (s.status === "running" ? "run" : "");
              return '<button type="button" class="recent-card" data-open-session="' + escHtml(s.sessionId) + '">' +
                '<span class="session-dot ' + dotClass + '"></span>' +
                '<span class="recent-card-title">' + escHtml(s.task || s.sessionId) + '</span>' +
                '<span class="recent-card-meta"><span>' + escHtml(fmtDate(s.updatedAt || s.createdAt)) + '</span><span class="badge mono">' + escHtml(fmtCost(s.estimatedCostUsd)) + '</span></span>' +
                '</button>';
            }).join("");
        }
        if (desktopList) {
          desktopList.innerHTML = sessions.length === 0
            ? '<div style="font-size:11px;color:var(--text-muted);padding:8px;">No sessions recorded</div>'
            : sessions.slice(0, 20).map(s =>
              '<button type="button" class="desktop-rail-item ' + (s.sessionId === activeSessionId ? "active" : "") + '" data-open-session="' + escHtml(s.sessionId) + '">' +
              '<span style="font-size:11.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + escHtml(s.task || s.sessionId.slice(0, 12)) + '</span>' +
              '<span style="font-size:10px;color:var(--text-muted);display:flex;justify-content:space-between;width:100%;"><span>' + escHtml(fmtDate(s.updatedAt || s.createdAt)) + '</span><span class="mono">' + escHtml(fmtCost(s.estimatedCostUsd)) + '</span></span>' +
              '</button>'
            ).join("");
        }
      }

      document.getElementById("home-view-all-btn")?.addEventListener("click", () => navigateTo("history"));

      async function openExistingSession(sessionId) {
        finalizeActiveThought();
        lastErrorMessage = "";
        activeSessionId = sessionId;
        const found = sessions.find(x => x.sessionId === sessionId);
        const label = document.getElementById("active-task-label");
        if (label) label.textContent = found ? (found.task || sessionId) : sessionId;
        executionStatus = found ? (found.status || "idle") : "idle";
        isPaused = executionStatus === "paused";
        document.getElementById("home-empty").style.display = "none";
        const stream = document.getElementById("execution-stream");
        stream.style.display = "flex";
        stream.innerHTML = "";
        updateRunStrip();
        renderHomeAndDesktopRail();
        try {
          const past = await callRpc("getExecutionEvents", { sessionId, afterSeq: 0 });
          if (Array.isArray(past) && past.length > 0) {
            for (const env of past) appendEventCard(env);
            if (executionStatus !== "running" && executionStatus !== "awaiting_approval") {
              finalizeActiveThought();
            }
          } else {
            const card = document.createElement("div");
            card.className = "card";
            const head = document.createElement("div");
            head.className = "card-header";
            const title = document.createElement("span");
            title.className = "card-title";
            title.textContent = "Session Context";
            const badge = document.createElement("span");
            badge.className = "badge mono";
            badge.textContent = fmtCost(found?.estimatedCostUsd) + " · " + fmtDate(found?.updatedAt || found?.createdAt);
            head.append(title, badge);
            const taskP = document.createElement("div");
            taskP.style.cssText = "font-size:12.5px;color:var(--text-primary);white-space:pre-wrap;line-height:1.45;";
            taskP.textContent = (found && found.task) || sessionId;
            const hint = document.createElement("div");
            hint.style.cssText = "font-size:11px;color:var(--text-muted);margin-top:4px;";
            hint.textContent = "Ready to continue or inspect. Enter a follow-up prompt below.";
            card.append(head, taskP, hint);
            stream.appendChild(card);
          }
        } catch {}
      }

      // COLLAPSIBLE POLICY GATE & COMPOSER CONTROLS
      const gateToggle = document.getElementById("gate-toggle-btn");
      const gateExpanded = document.getElementById("gate-expanded");
      const gateRedTeam = document.getElementById("gate-redteam");
      const gateRead = document.getElementById("gate-read");
      function updateGateSummary() {
        const txt = document.getElementById("gate-summary-text");
        if (!txt) return;
        const readStr = (gateRead && gateRead.checked) ? "Auto Read" : "Ask Read";
        const rtStr = (gateRedTeam && gateRedTeam.checked) ? " · Red Team On" : "";
        txt.textContent = readStr + " · Ask Write" + rtStr;
      }
      gateRead?.addEventListener("change", updateGateSummary);
      gateRedTeam?.addEventListener("change", updateGateSummary);
      gateToggle?.addEventListener("click", () => {
        const open = gateExpanded.classList.toggle("open");
        gateToggle.setAttribute("aria-expanded", String(open));
        document.getElementById("gate-chevron").innerHTML = open ? "&lsaquo;" : "&rsaquo;";
      });

      let currentSessionBudgetUsd = 0;
      let sessionAccumulatedCost = 0.0;
      const budgetInput = document.getElementById("gate-budget-usd");
      const dockCostBadge = document.getElementById("dock-cost-badge");

      budgetInput?.addEventListener("change", async () => {
        const val = Math.max(0, parseFloat(budgetInput.value) || 0);
        currentSessionBudgetUsd = val;
        if (dockCostBadge) {
          dockCostBadge.textContent = "$" + sessionAccumulatedCost.toFixed(2) + (val > 0 ? " / $" + val.toFixed(2) : "");
        }
        if (activeSessionId) {
          try {
            await callRpc("updateExecutionBudget", {
              sessionId: activeSessionId,
              patch: { maxCostUsd: val, maxTokens: 0, maxToolCalls: 0 },
            });
          } catch {}
        }
      });

      document.querySelectorAll(".mode-seg").forEach(btn => {
        btn.addEventListener("click", () => {
          activeMode = btn.getAttribute("data-mode") || "orchestrate";
          document.querySelectorAll(".mode-seg").forEach(b => b.classList.remove("active"));
          btn.classList.add("active");
        });
      });

      let activeProvider = (boot.providers && boot.providers[0] && boot.providers[0].provider) || "nebius";
      const defaultModel = (boot.providers && boot.providers[0] && (boot.providers[0].selectedModel || boot.providers[0].defaultModel)) || "Qwen/Qwen3-235B-A22B-Instruct-2507";
      let activeSelectedModel = defaultModel;
      const modelChip = document.getElementById("composer-model-btn");
      function shortModelLabel(m) {
        const raw = String(m || "").split("/").pop() || m;
        return raw
          .replace(/-Instruct-2507|-Instruct|-versatile|-a12b|-a55b|-A22B|-A3B/gi, "")
          .replace(/^NVIDIA-/i, "")
          .replace(/-/g, " ")
          .trim()
          .slice(0, 16);
      }
      function updateModelChip(m, p) {
        if (!modelChip) return;
        const prov = p || activeProvider || "nebius";
        const pretty = shortModelLabel(m);
        modelChip.textContent = pretty + " ▾";
        modelChip.title = "Active Provider: " + prov + " | Model: " + m + " (Click to change)";
        const statusEl = document.getElementById("active-provider-status");
        if (statusEl) statusEl.textContent = "Active: " + prov + " · " + pretty;
      }
      updateModelChip(activeSelectedModel, activeProvider);

      const modelDialog = document.getElementById("model-picker-dialog");
      const modelSearch = document.getElementById("model-search-input");
      let activeModelFilter = "all";
      let pickerProviderFilter = activeProvider;

      function renderProviderPills() {
        const bar = document.getElementById("model-provider-pills");
        if (!bar) return;
        const providers = boot.providers || [];
        bar.innerHTML = providers.map(p => {
          const isCur = p.provider === pickerProviderFilter;
          const dot = p.hasApiKeyConfigured ? "●" : "○";
          return '<button type="button" class="subpill ' + (isCur ? "active" : "") + '" data-picker-provider="' + escHtml(p.provider) + '">' + dot + ' ' + escHtml(p.provider) + '</button>';
        }).join("");
      }

      function renderModelPickerList() {
        renderProviderPills();
        const list = document.getElementById("model-picker-list");
        if (!list) return;
        const q = (modelSearch?.value || "").toLowerCase().trim();
        const p = (boot.providers || []).find(x => x.provider === pickerProviderFilter) || (boot.providers && boot.providers[0]);
        const models = (p && Array.isArray(p.availableModels) && p.availableModels.length > 0)
          ? p.availableModels
          : [{ id: activeSelectedModel, name: activeSelectedModel.split("/").pop(), tag: "coding", description: "Active model" }];

        const filtered = models.filter(m => {
          if (activeModelFilter !== "all" && m.tag !== activeModelFilter) return false;
          if (q && !m.name.toLowerCase().includes(q) && !m.id.toLowerCase().includes(q) && !(m.description || "").toLowerCase().includes(q)) return false;
          return true;
        });

        list.innerHTML = filtered.length === 0
          ? '<div style="font-size:11px;color:var(--text-muted);padding:12px;text-align:center;">No catalog models matched. Click "Use ID" above to use a custom model string.</div>'
          : filtered.map(m => {
              const isActive = (p ? p.provider : "nebius") === activeProvider && m.id === activeSelectedModel;
              const tagClass = m.tag === "coding" ? "badge-verified" : m.tag === "reasoning" ? "badge-warn" : "";
              const ctxLabel = m.contextTokens ? Math.round(m.contextTokens / 1024) + "K" : "";
              return '<button type="button" class="model-picker-item ' + (isActive ? "active" : "") + '" data-pick-model="' + escHtml(m.id) + '" data-pick-provider="' + escHtml(p ? p.provider : "nebius") + '">' +
                '<div class="model-picker-head">' +
                '<span class="model-picker-title">' + escHtml(m.name) + (isActive ? ' <span class="badge badge-verified">Active</span>' : "") + '</span>' +
                '<div style="display:flex;gap:4px;align-items:center;">' +
                (ctxLabel ? '<span class="badge mono">' + escHtml(ctxLabel) + '</span>' : "") +
                '<span class="badge ' + tagClass + '">' + escHtml(m.tag || "general") + '</span>' +
                '</div></div>' +
                '<div class="model-picker-desc">' + escHtml(m.description || m.id) + '</div>' +
                '<div class="mono" style="font-size:10px;color:var(--text-muted);margin-top:2px;">' + escHtml(m.id) + '</div>' +
                '</button>';
            }).join("");
      }

      modelChip?.addEventListener("click", () => {
        pickerProviderFilter = activeProvider;
        modelDialog?.showModal();
        if (modelSearch) modelSearch.value = "";
        renderModelPickerList();
        modelSearch?.focus();
      });

      document.getElementById("model-provider-pills")?.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-picker-provider]");
        if (!btn) return;
        pickerProviderFilter = btn.getAttribute("data-picker-provider") || "nebius";
        renderModelPickerList();
      });

      document.getElementById("apply-custom-model-btn")?.addEventListener("click", async () => {
        const customId = (modelSearch?.value || "").trim();
        if (!customId) return;
        activeProvider = pickerProviderFilter || "nebius";
        activeSelectedModel = customId;
        updateModelChip(customId, activeProvider);
        showToast("Custom model: " + activeProvider + ":" + customId);
        closeModelDialog();
        try {
          await callRpc("setSelectedModel", { provider: activeProvider, model: customId });
        } catch {}
      });

      function closeModelDialog() {
        if (modelDialog) {
          try { modelDialog.close(); } catch {}
          modelDialog.removeAttribute("open");
        }
      }

      document.getElementById("close-model-dialog")?.addEventListener("click", closeModelDialog);
      modelDialog?.addEventListener("click", (e) => {
        const rect = modelDialog.getBoundingClientRect();
        const isInDialog = (
          rect.top <= e.clientY && e.clientY <= rect.top + rect.height &&
          rect.left <= e.clientX && e.clientX <= rect.left + rect.width
        );
        if (!isInDialog) {
          closeModelDialog();
        }
      });
      window.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && modelDialog?.open) {
          closeModelDialog();
        }
      });
      document.getElementById("goto-model-settings-btn")?.addEventListener("click", () => {
        closeModelDialog();
        navigateTo("settings", { settingsTab: "models" });
      });

      modelSearch?.addEventListener("input", () => renderModelPickerList());
      document.querySelectorAll("#model-filter-tabs .tab-item").forEach(btn => {
        btn.addEventListener("click", () => {
          activeModelFilter = btn.getAttribute("data-modelfilter") || "all";
          document.querySelectorAll("#model-filter-tabs .tab-item").forEach(b => b.classList.toggle("active", b === btn));
          renderModelPickerList();
        });
      });

      document.getElementById("model-picker-list")?.addEventListener("click", async (e) => {
        const item = e.target.closest("[data-pick-model]");
        if (!item) return;
        const modelId = item.getAttribute("data-pick-model");
        const provId = item.getAttribute("data-pick-provider") || pickerProviderFilter || "nebius";
        if (!modelId) return;
        activeProvider = provId;
        activeSelectedModel = modelId;
        updateModelChip(modelId, provId);
        renderModelPickerList();
        showToast("Model active: " + provId + ":" + modelId.split("/").pop());
        closeModelDialog();
        try {
          await callRpc("setSelectedModel", { provider: provId, model: modelId });
        } catch {}
      });
      document.getElementById("tool-mcp-btn")?.addEventListener("click", () => navigateTo("customize", { customizeTab: "mcp" }));
      document.getElementById("tool-customize-btn")?.addEventListener("click", () => navigateTo("customize", { customizeTab: "skills" }));
      document.getElementById("tool-at-btn")?.addEventListener("click", () => {
        const ta = document.getElementById("composer-textarea");
        if (ta) { ta.value += " @"; ta.focus(); }
      });
      document.getElementById("tool-plus-btn")?.addEventListener("click", () => resetToHome());

      let activeThoughtCard = null;
      let activeThoughtBody = null;
      let activeThoughtBadge = null;
      let activeThoughtStage = "";
      let lastErrorMessage = "";

      function finalizeActiveThought() {
        if (activeThoughtCard) {
          activeThoughtCard.classList.remove("active");
          if (activeThoughtBadge) {
            const wave = activeThoughtBadge.querySelector(".dot-wave");
            if (wave) wave.remove();
          }
          activeThoughtCard = null;
          activeThoughtBody = null;
          activeThoughtBadge = null;
          activeThoughtStage = "";
        }
      }

      function ensureActiveThought(stage) {
        const stream = document.getElementById("execution-stream");
        if (!stream) return;
        document.getElementById("home-empty").style.display = "none";
        stream.style.display = "flex";

        const stageName = (stage || "thinking").toLowerCase();
        const stageDisplay = stageName.charAt(0).toUpperCase() + stageName.slice(1);

        if (activeThoughtCard && activeThoughtCard.isConnected) {
          if (stageName && stageName !== activeThoughtStage) {
            activeThoughtStage = stageName;
            const stageLabel = activeThoughtCard.querySelector(".stage-label");
            if (stageLabel) stageLabel.textContent = stageDisplay;
          }
          return;
        }

        activeThoughtStage = stageName;
        activeThoughtCard = document.createElement("div");
        activeThoughtCard.className = "thought-card active";

        const head = document.createElement("div");
        head.className = "thought-header";

        const titleWrap = document.createElement("div");
        titleWrap.className = "thought-title-wrap";
        titleWrap.innerHTML = '<span class="mono stage-label">' + escHtml(stageDisplay) + '</span><span class="dot-wave"><span></span><span></span><span></span></span>';

        const agentBadge = document.createElement("span");
        agentBadge.className = "badge mono";
        agentBadge.style.fontSize = "9.5px";
        agentBadge.textContent = "Agent";

        head.append(titleWrap, agentBadge);

        activeThoughtBody = document.createElement("div");
        activeThoughtBody.className = "thought-body";

        activeThoughtCard.append(head, activeThoughtBody);
        stream.appendChild(activeThoughtCard);
        activeThoughtBadge = titleWrap;
      }

      function appendEventCard(env) {
        const stream = document.getElementById("execution-stream");
        if (!stream) return;
        document.getElementById("home-empty").style.display = "none";
        stream.style.display = "flex";
        const p = env.payload || {};

        if (p.type === "agent.progress") {
          ensureActiveThought(p.stage || activeThoughtStage || "thinking");
          const text = p.textDelta || p.summary || "";
          if (text && activeThoughtBody) {
            activeThoughtBody.textContent += text;
          }
          const scroller = document.getElementById("workspace-scroll");
          if (scroller) scroller.scrollTop = scroller.scrollHeight;
          return;
        }

        if (p.type === "session.updated") {
          const st = (p.state || "").toLowerCase();
          if (st === "cancelled" || st === "stopped") {
            finalizeActiveThought();
            executionStatus = "stopped";
            updateRunStrip();
            const card = document.createElement("div");
            card.className = "card";
            card.innerHTML = '<div class="card-header"><span class="card-title mono">Session Cancelled</span><span class="badge badge-warn">Cancelled</span></div>';
            stream.appendChild(card);
          } else if (st && st !== "idle" && st !== "completed") {
            if (activeThoughtCard && activeThoughtCard.isConnected) {
              activeThoughtStage = st;
              const stageLabel = activeThoughtCard.querySelector(".stage-label");
              if (stageLabel) stageLabel.textContent = st.charAt(0).toUpperCase() + st.slice(1);
            } else {
              ensureActiveThought(st);
            }
          }
          const scroller = document.getElementById("workspace-scroll");
          if (scroller) scroller.scrollTop = scroller.scrollHeight;
          return;
        }

        if (p.type === "agent.started") {
          ensureActiveThought("thinking");
          const scroller = document.getElementById("workspace-scroll");
          if (scroller) scroller.scrollTop = scroller.scrollHeight;
          return;
        }

        if (p.type === "tool.started") {
          finalizeActiveThought();
          const callCardId = p.callId ? "tool-call-" + p.callId : null;
          const card = document.createElement("div");
          card.className = "card";
          if (callCardId) card.id = callCardId;
          card.innerHTML = '<div class="card-header">' +
            '<span class="card-title mono">' + escHtml(p.toolName) + '</span>' +
            '<span class="badge badge-running">Running<span class="dot-wave"><span></span><span></span><span></span></span></span>' +
            '</div>' +
            '<div class="mono" style="font-size:10.5px;color:var(--text-muted);word-break:break-all;">' + escHtml(p.inputSummary || "") + '</div>';
          stream.appendChild(card);
          const scroller = document.getElementById("workspace-scroll");
          if (scroller) scroller.scrollTop = scroller.scrollHeight;
          return;
        }

        if (p.type === "tool.completed") {
          finalizeActiveThought();
          const existingCard = p.callId ? document.getElementById("tool-call-" + p.callId) : null;
          if (existingCard) {
            const badge = existingCard.querySelector(".badge");
            if (badge) {
              badge.className = "badge badge-verified";
              badge.textContent = escHtml(p.durationMs || 10) + "ms";
            }
            const pre = document.createElement("pre");
            pre.className = "mono";
            pre.style.cssText = "font-size:10.5px;color:var(--text-secondary);margin:0;max-height:110px;overflow:auto;background:var(--bg-canvas);padding:6px;border-radius:4px;";
            pre.textContent = p.outputPreview || "Done";
            existingCard.appendChild(pre);
          } else {
            const card = document.createElement("div");
            card.className = "card";
            card.innerHTML = '<div class="card-header"><span class="card-title mono">' + escHtml(p.toolName) + '</span><span class="badge badge-verified">' + escHtml(p.durationMs || 10) + 'ms</span></div>' +
              '<pre class="mono" style="font-size:10.5px;color:var(--text-secondary);margin:0;max-height:110px;overflow:auto;background:var(--bg-canvas);padding:6px;border-radius:4px;">' + escHtml(p.outputPreview || "Done") + '</pre>';
            stream.appendChild(card);
          }
          const scroller = document.getElementById("workspace-scroll");
          if (scroller) scroller.scrollTop = scroller.scrollHeight;
          return;
        }

        if (p.type === "tool.failed") {
          finalizeActiveThought();
          const existingCard = p.callId ? document.getElementById("tool-call-" + p.callId) : null;
          if (existingCard) {
            const badge = existingCard.querySelector(".badge");
            if (badge) {
              badge.className = "badge badge-danger";
              badge.textContent = "Failed";
            }
            const errDiv = document.createElement("div");
            errDiv.className = "mono";
            errDiv.style.cssText = "font-size:11px;color:var(--status-danger);margin-top:4px;";
            errDiv.textContent = p.error || "Tool execution failed";
            existingCard.appendChild(errDiv);
          } else {
            const card = document.createElement("div");
            card.className = "card";
            card.innerHTML = '<div class="card-header"><span class="card-title mono">' + escHtml(p.toolName) + '</span><span class="badge badge-danger">Failed</span></div>' +
              '<div class="mono" style="font-size:11px;color:var(--status-danger);">' + escHtml(p.error || "Tool execution failed") + '</div>';
            stream.appendChild(card);
          }
          const scroller = document.getElementById("workspace-scroll");
          if (scroller) scroller.scrollTop = scroller.scrollHeight;
          return;
        }

        if (p.type === "verification.started") {
          finalizeActiveThought();
          const card = document.createElement("div");
          card.className = "card";
          card.innerHTML = '<div class="card-header"><span class="card-title">Code Verification</span><span class="badge badge-running">Verifying<span class="dot-wave"><span></span><span></span><span></span></span></span></div>';
          stream.appendChild(card);
          const scroller = document.getElementById("workspace-scroll");
          if (scroller) scroller.scrollTop = scroller.scrollHeight;
          return;
        }

        if (p.type === "verification.completed") {
          finalizeActiveThought();
          executionStatus = p.overallVerdict === "VERIFIED" ? "verified" : "stopped";
          updateRunStrip();
          const card = document.createElement("div");
          card.className = "card";
          card.innerHTML = '<div class="card-header"><span class="card-title">Verification Verdict: ' + escHtml(p.overallVerdict) + '</span><span class="badge badge-verified">SHA-256</span></div>' +
            '<div style="font-size:11.5px;color:var(--text-secondary);">' + escHtml(p.summary || "") + '</div>';
          stream.appendChild(card);
          const scroller = document.getElementById("workspace-scroll");
          if (scroller) scroller.scrollTop = scroller.scrollHeight;
          return;
        }

        if (p.type === "approval.required") {
          finalizeActiveThought();
          executionStatus = "awaiting_approval";
          updateRunStrip();
          const aid = escHtml(p.approvalId);
          const card = document.createElement("div");
          card.className = "card";
          card.innerHTML = '<div class="card-header"><span class="card-title">Action Approval Required</span><span class="badge badge-warn">' + escHtml(p.tier) + '</span></div>' +
            '<div class="mono" style="font-size:11px;color:var(--text-secondary);word-break:break-all;">' + escHtml(p.summary || "") + '</div>' +
            '<div style="display:flex;gap:6px;margin-top:4px;">' +
            '<button type="button" class="btn btn-sm btn-primary" data-approve="' + aid + '">Approve Once</button>' +
            '<button type="button" class="btn btn-sm" data-approve-always="' + aid + '">Always Allow</button>' +
            '<button type="button" class="btn btn-sm btn-danger" data-reject="' + aid + '">Reject</button>' +
            '</div>';
          stream.appendChild(card);
          const scroller = document.getElementById("workspace-scroll");
          if (scroller) scroller.scrollTop = scroller.scrollHeight;
          return;
        }

        if (p.type === "budget.warning") {
          if (p.metric === "cost_usd" && typeof p.used === "number") {
            sessionAccumulatedCost = p.used;
            if (dockCostBadge) {
              const capStr = currentSessionBudgetUsd > 0 ? "$" + currentSessionBudgetUsd.toFixed(2) : "No Limit";
              dockCostBadge.textContent = "$" + sessionAccumulatedCost.toFixed(2) + " / " + capStr;
            }
          }
          if (!p.halted) return;
          finalizeActiveThought();
          const card = document.createElement("div");
          card.className = "card";
          card.innerHTML = '<div class="card-header"><span class="card-title mono">Budget Exhausted: ' + escHtml(p.metric) + '</span><span class="badge badge-danger">Halted</span></div>' +
            '<div style="font-size:11.5px;color:var(--text-secondary);">' + (p.metric === "cost_usd" ? 'Spend reached limit of $' + Number(p.limit || 0).toFixed(2) : 'Limit reached for ' + escHtml(p.metric)) + '</div>';
          stream.appendChild(card);
          const scroller = document.getElementById("workspace-scroll");
          if (scroller) scroller.scrollTop = scroller.scrollHeight;
          return;
        }

        if (p.type === "agent.completed" || p.type === "session.completed" || p.type === "agent.failed") {
          finalizeActiveThought();
          const errMsg = p.error || (p.summary && (p.summary.includes("404") || p.summary.includes("not set") || p.summary.startsWith("Error")) ? p.summary : "");
          if (errMsg && errMsg !== lastErrorMessage) {
            lastErrorMessage = errMsg;
            const card = document.createElement("div");
            card.className = "card";
            card.style.borderColor = "var(--border-strong)";
            card.innerHTML = '<div class="card-header"><span class="card-title mono">Execution Notice</span><span class="badge badge-danger">Error</span></div>' +
              '<div class="mono" style="font-size:11.5px;color:var(--text-secondary);word-break:break-word;">' + escHtml(errMsg) + '</div>';
            stream.appendChild(card);
            const scroller = document.getElementById("workspace-scroll");
            if (scroller) scroller.scrollTop = scroller.scrollHeight;
          }
          return;
        }

        if (p.type === "diff.updated") {
          if (!p.summary && !p.fileCount) return;
          const card = document.createElement("div");
          card.className = "card";
          card.innerHTML = '<div class="card-header"><span class="card-title">File Changes</span><span class="badge badge-verified">Diff</span></div>' +
            '<div class="mono" style="font-size:11px;color:var(--text-secondary);">' + escHtml(p.summary || (p.fileCount + " files updated")) + '</div>';
          stream.appendChild(card);
          const scroller = document.getElementById("workspace-scroll");
          if (scroller) scroller.scrollTop = scroller.scrollHeight;
          return;
        }

        if (p.summary) {
          const card = document.createElement("div");
          card.className = "card";
          card.innerHTML = '<div style="font-size:10.5px;color:var(--text-muted);">' + escHtml(p.type || "event") + '</div>' +
            '<div style="font-size:12px;">' + escHtml(p.summary) + '</div>';
          stream.appendChild(card);
          const scroller = document.getElementById("workspace-scroll");
          if (scroller) scroller.scrollTop = scroller.scrollHeight;
        }
      }

      const composerForm = document.getElementById("composer-form");
      const composerTextarea = document.getElementById("composer-textarea");
      composerTextarea?.addEventListener("keydown", (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
          if (e.isComposing || e.keyCode === 229) return;
          e.preventDefault();
          composerForm.requestSubmit();
        }
      });

      composerForm?.addEventListener("submit", async (e) => {
        e.preventDefault();
        const prompt = composerTextarea.value.trim();
        if (!prompt) return;
        composerTextarea.value = "";
        finalizeActiveThought();
        lastErrorMessage = "";

        document.getElementById("home-empty").style.display = "none";
        const stream = document.getElementById("execution-stream");
        stream.style.display = "flex";

        const userCard = document.createElement("div");
        userCard.className = "card";
        userCard.style.borderColor = "var(--border-strong)";
        userCard.innerHTML = '<div class="card-header"><span class="card-title">Task Instruction</span><span class="badge badge-verified mono">' + escHtml(activeMode) + '</span></div>' +
          '<div style="font-size:12px;white-space:pre-wrap;">' + escHtml(prompt) + '</div>';
        stream.appendChild(userCard);

        if (!activeSessionId) {
          try {
            const res = await callRpc("createSession", {
              mode: activeMode,
              task: prompt,
              provider: activeProvider,
              model: activeSelectedModel,
              budget: { maxCostUsd: currentSessionBudgetUsd, maxTokens: 0, maxToolCalls: 0 },
            });
            if (res && res.sessionId) {
              sessions.unshift(res);
              activeSessionId = res.sessionId;
            }
          } catch (err) {
            showToast("Session error: " + err.message);
            return;
          }
        }

        const label = document.getElementById("active-task-label");
        if (label) label.textContent = prompt;
        executionStatus = "running";
        isPaused = false;
        updateRunStrip();
        renderHomeAndDesktopRail();

        try {
          await callRpc("sendMessage", {
            sessionId: activeSessionId,
            prompt,
            mode: activeMode,
            provider: activeProvider,
            model: activeSelectedModel,
            budget: { maxCostUsd: currentSessionBudgetUsd, maxTokens: 0, maxToolCalls: 0 },
          });
          if (gateRedTeam && gateRedTeam.checked) {
            await callRpc("runRedTeamPass", {});
          }
        } catch (err) {
          showToast("Execution error: " + err.message);
        }
      });

      // CUSTOMIZE VIEW (SKILLS | MCP | PLUGINS | RULES | AGENTS)
      document.querySelectorAll("[data-cust]").forEach(btn => {
        btn.addEventListener("click", () => {
          customizeTab = btn.getAttribute("data-cust") || "skills";
          renderCustomizeView();
        });
      });

      function renderCustomizeView() {
        document.querySelectorAll("[data-cust]").forEach(b => b.classList.toggle("active", b.getAttribute("data-cust") === customizeTab));
        const subpills = document.getElementById("customize-subpills");
        const content = document.getElementById("customize-content");
        if (!content || !subpills) return;

        if (customizeTab === "skills") {
          subpills.style.display = "flex";
          subpills.innerHTML =
            '<button type="button" class="subpill ' + (skillsFilter === "all" ? "active" : "") + '" data-skill-filter="all">Installed</button>' +
            '<button type="button" class="subpill ' + (skillsFilter === "quarantined" ? "active" : "") + '" data-skill-filter="quarantined">Quarantined</button>';
          const skills = (boot.skills || []).filter(s => skillsFilter === "all" || s.trustState === "quarantined");
          content.innerHTML = skills.length === 0
            ? '<div class="card"><div style="color:var(--text-secondary);">No skills match this filter.</div></div>'
            : skills.map(s =>
              '<div class="card">' +
              '<div class="card-header"><span class="card-title">' + escHtml(s.name) + '</span>' +
              '<input type="checkbox" role="switch" class="ui-switch" data-toggle-skill="' + escHtml(s.name) + '" ' + (s.enabled !== false ? "checked" : "") + ' /></div>' +
              '<div style="font-size:11.5px;color:var(--text-secondary);">' + escHtml(s.description || "No description") + '</div>' +
              '<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-top:2px;">' +
              '<span class="badge ' + (s.trustState === "quarantined" ? "badge-warn" : "badge-verified") + '">' + escHtml(s.trustState || "trusted") + '</span>' +
              '<span class="badge">' + escHtml(s.scope || "workspace") + '</span>' +
              '<span class="mono" style="font-size:10px;color:var(--text-muted);word-break:break-all;">' + escHtml(s.path || "") + '</span>' +
              '</div>' +
              (s.trustState === "quarantined" ? '<button type="button" class="btn btn-sm btn-primary" style="align-self:flex-start;margin-top:4px;" data-approve-skill="' + escHtml(s.name) + '">Review &amp; Trust (SHA-256)</button>' : '') +
              '</div>'
            ).join("");
        } else if (customizeTab === "mcp") {
          subpills.style.display = "none";
          const presets = (boot.mcp && boot.mcp.presets) || [];
          const servers = (boot.mcp && boot.mcp.servers) || [];
          const customCards = servers
            .filter(s => !presets.some(p => p.id === s.serverId))
            .map(s =>
              '<div class="card">' +
              '<div class="card-header"><span class="card-title">' + escHtml(s.name || s.serverId) + '</span><span class="badge ' + (s.status === "connected" ? "badge-verified" : "badge-warn") + '">' + escHtml(s.status || "configured") + '</span></div>' +
              '<div class="mono" style="font-size:10.5px;color:var(--text-muted);">ID: ' + escHtml(s.serverId) + ' · Tools: ' + escHtml((s.tools && s.tools.length) || 0) + '</div>' +
              '<div style="display:flex;align-items:center;gap:6px;margin-top:4px;"><button type="button" class="btn btn-sm" data-test-mcp="' + escHtml(s.serverId) + '">Test Ping</button></div>' +
              '</div>'
            ).join("");
          content.innerHTML =
            '<div style="display:flex;justify-content:space-between;align-items:center;">' +
            '<span style="font-size:11.5px;color:var(--text-secondary);">Configure stdio/SSE servers with scrubbed secret scopes.</span>' +
            '<button type="button" class="btn btn-sm btn-primary" id="open-mcp-modal-btn">+ Add Server</button>' +
            '</div>' +
            customCards +
            presets.map(m =>
              '<div class="card">' +
              '<div class="card-header"><span class="card-title">' + escHtml(m.name) + '</span><span class="badge mono">' + escHtml(m.template.transport) + '</span></div>' +
              '<div style="font-size:11.5px;color:var(--text-secondary);">' + escHtml(m.description) + '</div>' +
              '<div style="display:flex;align-items:center;gap:6px;margin-top:4px;"><button type="button" class="btn btn-sm" data-test-mcp="' + escHtml(m.id) + '">Test Ping</button>' +
              (m.requiredSecrets && m.requiredSecrets.length > 0 ? '<span class="mono" style="font-size:10px;color:var(--text-muted);">Needs: ' + escHtml(m.requiredSecrets.join(", ")) + '</span>' : '') +
              '</div></div>'
            ).join("");
        } else if (customizeTab === "plugins") {
          subpills.style.display = "none";
          const exts = boot.extensions || [];
          content.innerHTML = exts.length === 0
            ? '<div class="card"><div class="card-title">Isolated Plugin Host Ready</div><div style="font-size:11.5px;color:var(--text-secondary);">Drop plugins in ~/.terminus/plugins to execute inside 256MB-capped worker sandboxes.</div></div>'
            : exts.map(e =>
              '<div class="card"><div class="card-header"><span class="card-title">' + escHtml(e.manifest.name) + '</span><span class="badge badge-verified">' + escHtml(e.status) + '</span></div>' +
              '<div style="font-size:11.5px;color:var(--text-secondary);">' + escHtml(e.manifest.description || "") + '</div></div>'
            ).join("");
        } else if (customizeTab === "rules") {
          subpills.style.display = "none";
          const layers = (boot.instructions && boot.instructions.layers) || [];
          content.innerHTML = layers.map((l, idx) =>
            '<div class="card">' +
            '<div class="card-header"><span class="card-title">L' + escHtml(l.priority) + ': ' + escHtml(l.label) + '</span><span class="badge mono">' + escHtml(l.scope) + '</span></div>' +
            '<div class="mono" style="font-size:10px;color:var(--text-muted);word-break:break-all;">' + escHtml(l.path) + '</div>' +
            (l.editable
              ? '<textarea class="form-input mono" style="min-height:85px;" data-rule-editor="' + escHtml(l.path) + '" id="rule-editor-' + idx + '">' + escHtml(l.content || "") + '</textarea>' +
                '<div style="display:flex;justify-content:flex-end;"><button type="button" class="btn btn-sm btn-primary" data-save-rule-idx="' + idx + '" data-rule-path="' + escHtml(l.path) + '">Save File</button></div>'
              : '<pre class="mono" style="font-size:10px;color:var(--text-secondary);background:var(--bg-canvas);padding:6px;border-radius:4px;margin:0;white-space:pre-wrap;">' + escHtml(l.content || "") + '</pre>') +
            '</div>'
          ).join("");
        } else {
          subpills.style.display = "none";
          const harnesses = (boot.harnesses && boot.harnesses.harnesses) || [];
          content.innerHTML =
            '<div style="display:flex;justify-content:space-between;align-items:center;">' +
            '<span style="font-size:11.5px;color:var(--text-secondary);">OO-Harness specialist contracts with isolated permissions.</span>' +
            '<button type="button" class="btn btn-sm btn-primary" id="open-agent-modal-btn">+ New Specialist</button>' +
            '</div>' +
            harnesses.map(h => {
              const toolCount = Array.isArray(h.allowedTools) ? h.allowedTools.length : (Array.isArray(h.tools) ? h.tools.length : 0);
              const fsPerm = (h.permissions && h.permissions.filesystem) || "workspace_write";
              const termPerm = (h.permissions && h.permissions.terminal) || "full";
              return '<div class="card">' +
                '<div class="card-header"><span class="card-title">' + escHtml(h.name) + '</span>' +
                '<div style="display:flex;gap:6px;align-items:center;"><span class="badge mono">' + escHtml(h.role) + '</span>' +
                '<button type="button" class="btn btn-sm" data-use-agent="' + escHtml(h.name) + '">Use Agent</button></div></div>' +
                '<div style="font-size:11.5px;color:var(--text-secondary);">' + escHtml(h.description || h.role) + '</div>' +
                '<div class="mono" style="font-size:10.5px;color:var(--text-muted);">FS: ' + escHtml(fsPerm) + ' · Term: ' + escHtml(termPerm) + ' · Tools: ' + escHtml(toolCount) + (h.parentName ? ' · Inherits: ' + escHtml(h.parentName) : '') + '</div>' +
                '</div>';
            }).join("");
        }
      }

      // SECURITY & DEFENSE VIEW
      document.querySelectorAll("[data-sec]").forEach(btn => {
        btn.addEventListener("click", () => {
          securityTab = btn.getAttribute("data-sec") || "redteam";
          renderSecurityView();
        });
      });

      function renderSecurityView() {
        document.querySelectorAll("[data-sec]").forEach(b => b.classList.toggle("active", b.getAttribute("data-sec") === securityTab));
        const body = document.getElementById("security-content");
        if (!body) return;

        if (securityTab === "redteam") {
          const findings = (lastSecurityResult && lastSecurityResult.findings) || [];
          body.innerHTML =
            '<div class="card">' +
            '<div class="card-header"><span class="card-title">Red Team Campaign &amp; Loopback DAST</span><button type="button" class="btn btn-sm btn-primary" id="run-redteam-btn">Run Campaign</button></div>' +
            '<div style="font-size:11.5px;color:var(--text-secondary);">Execution-grounded OWASP ASI01–10, A01–10 &amp; fail-closed localhost HTTP probes.</div>' +
            '<input type="text" id="redteam-dast-url" class="form-input mono" placeholder="Optional loopback DAST URL (e.g. http://127.0.0.1:3000)" />' +
            '</div>' +
            (lastSecurityResult ? '<div class="card"><div class="card-header"><span class="card-title">' + escHtml(lastSecurityResult.campaignId) + '</span><span class="badge ' + (lastSecurityResult.exploitedCount === 0 ? "badge-verified" : "badge-danger") + '">' + (lastSecurityResult.exploitedCount === 0 ? "0 Exploited" : escHtml(lastSecurityResult.exploitedCount) + " Exploited") + '</span></div><div style="font-size:11px;color:var(--text-secondary);">Tested: ' + escHtml(lastSecurityResult.totalHypothesesTested) + ' · Blocked: ' + escHtml(lastSecurityResult.blockedCount) + ' · Dead-Ends Skipped: ' + escHtml(lastSecurityResult.skippedResolvedVectors || 0) + '</div></div>' : "") +
            findings.map(f =>
              '<div class="card" style="padding:8px 10px;"><div class="card-header"><span class="mono" style="font-size:11px;font-weight:600;">' + escHtml(f.hypothesisId) + ' (' + escHtml(f.category) + ')</span><span class="badge ' + (f.outcome === "exploited" ? "badge-danger" : "badge-verified") + '">' + escHtml(String(f.outcome || "").toUpperCase()) + '</span></div><div style="font-size:11px;color:var(--text-secondary);">' + escHtml(f.observedExecutionTrace) + '</div></div>'
            ).join("");
        } else if (securityTab === "blueteam") {
          const bt = lastSecurityResult && lastSecurityResult.blueTeamReport;
          body.innerHTML = bt
            ? '<div class="card"><div class="card-header"><span class="card-title">Skeptic Gate &amp; Blue Team Remediation</span><span class="badge badge-verified">' + escHtml(bt.patchesProposed) + ' Patches</span></div><div style="font-size:11.5px;color:var(--text-secondary);">' + escHtml(bt.remediationSummary) + '</div><div class="mono" style="font-size:10.5px;color:var(--text-muted);">Confirmed: ' + escHtml(bt.findingsAnalyzed) + ' · Skeptic Rejected: ' + escHtml(bt.skepticRejectedCount || 0) + '</div></div>'
            : '<div class="card"><div class="card-title">False-Positive Skeptic &amp; Blue Team</div><div style="font-size:11.5px;color:var(--text-secondary);">Run a Red Team campaign to triage exploits, filter unbacked/mitigated noise, and synthesize regression tests.</div></div>';
        } else if (securityTab === "antirea") {
          body.innerHTML =
            '<div class="card"><div class="card-header"><span class="card-title">Anti-REA Release Hardening</span><button type="button" class="btn btn-sm btn-primary" id="run-antirea-btn">Harden to dist-protected/</button></div><div style="font-size:11.5px;color:var(--text-secondary);">AST obfuscation, string encryption &amp; decoy weaving preserving original source files, gated by Functional Equivalence Verification.</div></div>' +
            (lastAntiReaResult && lastAntiReaResult.manifest ? '<div class="card"><div class="card-header"><span class="card-title">Release: ' + escHtml(lastAntiReaResult.manifest.releaseId) + '</span><span class="badge badge-verified">' + escHtml(lastAntiReaResult.manifest.verificationVerdict) + '</span></div><div class="mono" style="font-size:10.5px;color:var(--text-muted);word-break:break-all;">sha256:' + escHtml(lastAntiReaResult.manifest.rootHash) + '</div></div>' : "");
        } else {
          const audits = (boot.security && boot.security.auditLogs) || [];
          body.innerHTML = audits.length === 0
            ? '<div class="card"><div class="card-title">20 Hard-Deny Policy Invariants Active</div><div style="font-size:11.5px;color:var(--text-secondary);">No audit events logged yet.</div></div>'
            : audits.slice(0, 25).map(a =>
              '<div class="card" style="padding:7px 10px;"><div class="card-header"><span class="mono" style="font-size:11px;">' + escHtml(a.action_kind) + '</span><span class="badge ' + (a.verdict === "approved" ? "badge-verified" : "badge-danger") + '">' + escHtml(a.verdict) + '</span></div><div class="mono" style="font-size:10.5px;color:var(--text-muted);word-break:break-all;">' + escHtml(a.target) + '</div></div>'
            ).join("");
        }
      }

      // HISTORY VIEW
      function renderHistoryView() {
        const list = document.getElementById("history-list");
        const q = (document.getElementById("history-search")?.value || "").trim().toLowerCase();
        if (!list) return;
        const filtered = sessions.filter(s => !q || String(s.task || s.sessionId).toLowerCase().includes(q));
        list.innerHTML = filtered.length === 0
          ? '<div class="card"><div style="color:var(--text-secondary);font-size:11.5px;">No matching sessions found.</div></div>'
          : filtered.map(s =>
            '<button type="button" class="recent-card" data-open-session="' + escHtml(s.sessionId) + '">' +
            '<span class="recent-card-title">' + escHtml(s.task || s.sessionId) + '<div class="mono" style="font-size:10px;color:var(--text-muted);margin-top:3px;">' + escHtml(fmtDate(s.updatedAt || s.createdAt)) + ' · ' + escHtml(s.status || "idle") + '</div></span>' +
            '<span class="recent-card-meta"><span class="badge mono">' + escHtml(fmtCost(s.estimatedCostUsd)) + '</span></span>' +
            '</button>'
          ).join("");
      }
      document.getElementById("history-search")?.addEventListener("input", () => renderHistoryView());

      // USAGE & TELEMETRY VIEW
      document.querySelectorAll("[data-usage]").forEach(btn => {
        btn.addEventListener("click", () => {
          usageTab = btn.getAttribute("data-usage") || "history";
          renderUsageView();
        });
      });

      function renderUsageView() {
        document.querySelectorAll("[data-usage]").forEach(b => b.classList.toggle("active", b.getAttribute("data-usage") === usageTab));
        const body = document.getElementById("usage-content");
        if (!body) return;
        const usage = boot.usage || { totalTokens: 0, totalCostUsd: 0, maxTokens: 0, maxCostUsd: 5.0, evidenceRecordCount: 0, sessionEntries: [] };

        const hero =
          '<div class="card" style="align-items:center;text-align:center;padding:16px 12px;">' +
          '<div style="font-size:10px;color:var(--text-muted);letter-spacing:0.08em;">SESSION SPEND / BUDGET CAP</div>' +
          '<div class="mono" style="font-size:24px;font-weight:600;">' + escHtml(fmtCost(usage.totalCostUsd)) + ' <span style="font-size:13px;color:var(--text-muted);">/ ' + (usage.maxCostUsd > 0 ? escHtml(fmtCost(usage.maxCostUsd)) : "∞ No Limit") + '</span></div>' +
          '<div style="font-size:11px;color:var(--text-secondary);">' + escHtml(usage.totalTokens) + ' tokens (Unlimited Context) · UCCR 0.00% · ' + escHtml(usage.evidenceRecordCount) + ' Ledger Proofs</div>' +
          '</div>';

        if (usageTab === "history") {
          const rows = Array.isArray(usage.sessionEntries) ? usage.sessionEntries : [];
          body.innerHTML = hero + '<div class="section-box"><table class="usage-table"><thead><tr><th>Date</th><th>Task / Session</th><th>Cost</th></tr></thead><tbody>' +
            (rows.length === 0 ? '<tr><td colspan="3" style="color:var(--text-muted);">No recorded sessions yet.</td></tr>' :
              rows.map(r => '<tr><td class="mono">' + escHtml(fmtDate(r.updatedAt)) + '</td><td>' + escHtml((r.task || r.sessionId).slice(0, 42)) + '</td><td class="mono">' + escHtml(fmtCost(r.costUsd)) + '</td></tr>').join("")) +
            '</tbody></table></div>';
        } else {
          const intel = (boot.instructions && boot.instructions.projectIntel) || {};
          body.innerHTML = hero +
            '<div class="telemetry-grid mono">' +
            '<span class="telemetry-key">Workspace</span><span class="telemetry-val">' + escHtml((boot.instructions && boot.instructions.workspaceRoot) || ".") + '</span>' +
            '<span class="telemetry-key">Languages</span><span class="telemetry-val">' + escHtml((intel.languages || []).join(", ") || "Auto") + '</span>' +
            '<span class="telemetry-key">Frameworks</span><span class="telemetry-val">' + escHtml((intel.frameworks || []).join(", ") || "None detected") + '</span>' +
            '<span class="telemetry-key">Hard-Deny Rules</span><span class="telemetry-val">20 Invariants Enforced</span>' +
            '<span class="telemetry-key">Skills Loaded</span><span class="telemetry-val">' + escHtml((boot.skills || []).length) + ' Discovered</span>' +
            '<span class="telemetry-key">Evidence Records</span><span class="telemetry-val">' + escHtml(usage.evidenceRecordCount) + ' SHA-256 Verified</span>' +
            '</div>';
        }
      }

      // SETTINGS VIEW
      document.querySelectorAll("[data-set]").forEach(btn => {
        btn.addEventListener("click", () => {
          settingsTab = btn.getAttribute("data-set") || "models";
          renderSettingsView();
        });
      });

      function renderSettingsView() {
        document.querySelectorAll("[data-set]").forEach(b => b.classList.toggle("active", b.getAttribute("data-set") === settingsTab));
        const body = document.getElementById("settings-content");
        if (!body) return;

        if (settingsTab === "models") {
          const providers = boot.providers || [];
          body.innerHTML = '<div class="group-label">Model Providers &amp; Active Selection</div>' +
            providers.map(p => {
              const curModel = (p.provider === activeProvider ? activeSelectedModel : (p.selectedModel || p.defaultModel));
              const models = Array.isArray(p.availableModels) ? p.availableModels : [];
              const presetPills = models.length > 0
                ? '<div class="model-preset-grid">' +
                  models.slice(0, 8).map(m =>
                    '<button type="button" class="model-preset-btn ' + (m.id === curModel && p.provider === activeProvider ? "active" : "") + '" data-set-model="' + escHtml(m.id) + '" data-provider="' + escHtml(p.provider) + '">' +
                    escHtml(m.name.replace("Qwen3 ", "").replace(" (MoE)", "")) +
                    '</button>'
                  ).join("") +
                  '</div>'
                : "";

              const selectOptions = models.length > 0
                ? '<div style="margin-top:8px;">' +
                  '<label style="font-size:11px;color:var(--text-secondary);display:block;margin-bottom:4px;">Active Model:</label>' +
                  '<select class="form-input mono" style="font-size:11.5px;" data-model-select="' + escHtml(p.provider) + '">' +
                  models.map(m => '<option value="' + escHtml(m.id) + '" ' + (m.id === curModel ? "selected" : "") + '>' + escHtml(m.name) + ' (' + (m.contextTokens ? Math.round(m.contextTokens / 1024) + "K" : "") + " ctx - " + (m.tag || "general") + ')</option>').join("") +
                  '</select>' +
                  presetPills +
                  '</div>'
                : '<div class="mono" style="font-size:11px;color:var(--text-secondary);margin-top:6px;">Default Model: ' + escHtml(p.defaultModel) + '</div>';

                return '<div class="card">' +
                '<div class="card-header"><span class="card-title">' + escHtml(p.displayName) + '</span><span class="badge ' + (p.hasApiKeyConfigured ? "badge-verified" : "badge-warn") + '">' + (p.hasApiKeyConfigured ? "Configured" : "Key Missing") + '</span></div>' +
                selectOptions +
                (p.provider !== "ollama"
                  ? '<div style="display:flex;gap:6px;margin-top:8px;">' +
                    '<input type="password" class="form-input" placeholder="Enter ' + escHtml(p.provider.toUpperCase()) + ' API key" id="key-input-' + escHtml(p.provider) + '" />' +
                    '<button type="button" class="btn btn-sm btn-primary" data-save-key="' + escHtml(p.provider) + '">Save</button>' +
                    (p.hasApiKeyConfigured ? '<button type="button" class="btn btn-sm btn-danger" data-clear-key="' + escHtml(p.provider) + '">Clear</button>' : '') +
                    '</div>'
                  : '<div class="mono" style="font-size:10.5px;color:var(--text-muted);margin-top:6px;">Local endpoint: ' + escHtml(p.endpoint || "http://127.0.0.1:11434/v1") + '</div>') +
                '</div>';
            }).join("");
        } else if (settingsTab === "features") {
          body.innerHTML =
            '<div class="group-label">Agent &amp; Orchestration</div>' +
            '<div class="section-box">' +
            '<div class="setting-row"><div class="setting-copy"><span class="setting-name">Auto-Compact Context</span><span class="setting-desc">Compress stale tool traces before hitting token boundaries.</span></div><input type="checkbox" role="switch" class="ui-switch" checked /></div>' +
            '<div class="setting-row"><div class="setting-copy"><span class="setting-name">Pre-Edit Checkpoints</span><span class="setting-desc">Capture clean baseline snapshots before file modifications.</span></div><input type="checkbox" role="switch" class="ui-switch" checked /></div>' +
            '<div class="setting-row"><div class="setting-copy"><span class="setting-name">Mandatory Red Team Gate</span><span class="setting-desc">Verify ASI01–10 boundaries &amp; Skeptic filter on orchestrated runs.</span></div><input type="checkbox" role="switch" class="ui-switch" checked /></div>' +
            '</div>';
        } else if (settingsTab === "sandbox") {
          body.innerHTML =
            '<div class="group-label">Terminal &amp; Isolation Guardrails</div>' +
            '<div class="section-box">' +
            '<div class="setting-row"><div class="setting-copy"><span class="setting-name">Fail-Closed Loopback DAST</span><span class="setting-desc">Restrict dynamic probing strictly to localhost / 127.0.0.1.</span></div><span class="badge badge-verified">Enforced</span></div>' +
            '<div class="setting-row"><div class="setting-copy"><span class="setting-name">Per-Target Concurrency Limit</span><span class="setting-desc">Keyed async semaphore capping parallel requests per host/port.</span></div><span class="badge mono">Max 2</span></div>' +
            '<div class="setting-row"><div class="setting-copy"><span class="setting-name">Extension Host Sandbox</span><span class="setting-desc">Isolate third-party extensions under 256MB memory and 30s timeout.</span></div><span class="badge badge-verified">Active</span></div>' +
            '</div>';
        } else {
          body.innerHTML =
            '<div class="card" style="padding:16px;gap:10px;">' +
            '<div style="display:flex;align-items:center;gap:10px;">' +
            '<svg width="30" height="30" viewBox="0 0 180 180" fill="none"><g fill="none" stroke="#f4f4f5" stroke-width="12" stroke-linecap="square"><path d="M46 74 V46 H74"/><path d="M126 46 H154 V74"/><path d="M46 126 V154 H74"/><path d="M126 154 H154 V126"/></g><path d="M68 72 H132 V86 H107 V130 H93 V86 H68 Z" fill="#f4f4f5"/><rect x="135" y="128" width="13" height="13" fill="#f4f4f5"/></svg>' +
            '<div><strong class="mono" style="font-size:14px;">TERMINUS v0.5.0</strong><div style="font-size:11px;color:var(--text-secondary);">Security-First Autonomous Software Engineering System</div></div>' +
            '</div>' +
            '<div style="font-size:11.5px;color:var(--text-secondary);">Zero False Acceptance SHA-256 verification, Red Team DAST, False-Positive Skeptic, Blue Team synthesis, and Anti-REA protection.</div>' +
            '<div class="mono" style="font-size:11px;background:var(--bg-canvas);padding:8px;border-radius:4px;border:1px solid var(--border-subtle);">CLI Update: npm install -g terminus-agent@latest</div>' +
            '</div>';
        }
      }

      // GLOBAL DELEGATED INTERACTIONS
      document.addEventListener("input", (e) => {
        const ruleTa = e.target.closest("[data-rule-editor]");
        if (ruleTa) {
          dirtyRules.set(ruleTa.getAttribute("data-rule-editor"), ruleTa.value);
        }
      });

      document.addEventListener("change", async (e) => {
        const modelSel = e.target.closest("[data-model-select]");
        if (modelSel) {
          const provider = modelSel.getAttribute("data-model-select") || "nebius";
          const model = modelSel.value;
          if (model) {
            activeProvider = provider;
            activeSelectedModel = model;
            updateModelChip(model, provider);
            showToast("Model active: " + provider + ":" + model.split("/").pop());
            renderSettingsView();
            try {
              await callRpc("setSelectedModel", { provider, model });
            } catch {}
          }
          return;
        }

        const skillSwitch = e.target.closest("[data-toggle-skill]");
        if (skillSwitch) {
          const name = skillSwitch.getAttribute("data-toggle-skill");
          const enabled = Boolean(skillSwitch.checked);
          try {
            await callRpc("setSkillEnabled", { name, enabled });
            const item = (boot.skills || []).find(s => s.name === name);
            if (item) item.enabled = enabled;
            showToast("Skill " + name + (enabled ? " enabled" : " disabled"));
          } catch (err) {
            showToast("Skill toggle error: " + err.message);
          }
        }
      });

      document.addEventListener("click", async (e) => {
        const setModelBtn = e.target.closest("[data-set-model]");
        if (setModelBtn) {
          const model = setModelBtn.getAttribute("data-set-model");
          const provider = setModelBtn.getAttribute("data-provider") || "nebius";
          if (model) {
            activeProvider = provider;
            activeSelectedModel = model;
            updateModelChip(model, provider);
            showToast("Model active: " + provider + ":" + model.split("/").pop());
            renderSettingsView();
            try {
              await callRpc("setSelectedModel", { provider, model });
            } catch {}
          }
          return;
        }
        const useAgentBtn = e.target.closest("[data-use-agent]");
        if (useAgentBtn) {
          const agentName = useAgentBtn.getAttribute("data-use-agent") || "";
          navigateTo("workspace");
          const ta = document.getElementById("composer-textarea");
          if (ta && agentName) {
            ta.value = "[Specialist: " + agentName + "] " + ta.value;
            ta.focus();
          }
          showToast("Prepared prompt for " + agentName);
          return;
        }
        const quickPromptBtn = e.target.closest("[data-quick-prompt]");
        if (quickPromptBtn) {
          const qp = quickPromptBtn.getAttribute("data-quick-prompt") || "";
          const qm = quickPromptBtn.getAttribute("data-quick-mode");
          if (qm) {
            activeMode = qm;
            document.querySelectorAll(".mode-seg").forEach(b => b.classList.toggle("active", b.getAttribute("data-mode") === qm));
          }
          const ta = document.getElementById("composer-textarea");
          if (ta) {
            ta.value = qp;
            ta.focus();
          }
          return;
        }
        const quickActionBtn = e.target.closest("[data-quick-action]");
        if (quickActionBtn) {
          const act = quickActionBtn.getAttribute("data-quick-action");
          if (act === "redteam") {
            navigateTo("security", { securityTab: "redteam" });
          }
          return;
        }
        const revertBtn = e.target.closest("[data-revert-file]");
        if (revertBtn && activeSessionId) {
          const fp = revertBtn.getAttribute("data-revert-file");
          if (fp) {
            await callRpc("revertFileModification", { sessionId: activeSessionId, filePath: fp });
            showToast("Reverted " + fp);
            renderInspectorTab();
          }
          return;
        }
        const restoreAllBtn = e.target.closest("#restore-checkpoint-btn");
        if (restoreAllBtn && activeSessionId) {
          await callRpc("restoreCheckpoint", { sessionId: activeSessionId });
          showToast("Restored pre-edit checkpoint.");
          renderInspectorTab();
          return;
        }

        const openSess = e.target.closest("[data-open-session]");
        if (openSess) {
          navigateTo("workspace");
          await openExistingSession(openSess.getAttribute("data-open-session"));
          return;
        }
        const skillFilterBtn = e.target.closest("[data-skill-filter]");
        if (skillFilterBtn) {
          skillsFilter = skillFilterBtn.getAttribute("data-skill-filter") || "all";
          renderCustomizeView();
          return;
        }
        const approveSkillBtn = e.target.closest("[data-approve-skill]");
        if (approveSkillBtn) {
          const sName = approveSkillBtn.getAttribute("data-approve-skill");
          const item = (boot.skills || []).find(x => x.name === sName);
          await callRpc("approveQuarantinedSkill", { name: sName, content: item ? item.content : "" });
          if (item) item.trustState = "trusted";
          showToast("Skill " + sName + " trusted via SHA-256.");
          renderCustomizeView();
          return;
        }
        const testMcpBtn = e.target.closest("[data-test-mcp]");
        if (testMcpBtn) {
          const sName = testMcpBtn.getAttribute("data-test-mcp");
          testMcpBtn.disabled = true;
          testMcpBtn.textContent = "Pinging...";
          try {
            const t0 = Date.now();
            const res = await callRpc("connectMcpServer", { serverId: sName });
            testMcpBtn.textContent = "Connected (" + (Date.now() - t0) + "ms)";
            testMcpBtn.className = "btn btn-sm btn-primary";
            showToast("MCP " + sName + ": " + ((res.tools && res.tools.length) || 0) + " tools ready.");
          } catch (err) {
            testMcpBtn.textContent = "Failed";
            testMcpBtn.className = "btn btn-sm btn-danger";
            showToast("MCP error: " + err.message);
          }
          return;
        }
        const saveKeyBtn = e.target.closest("[data-save-key]");
        if (saveKeyBtn) {
          const provider = saveKeyBtn.getAttribute("data-save-key");
          const input = document.getElementById("key-input-" + provider);
          if (input && input.value) {
            await callRpc("setProviderApiKey", { provider, apiKey: input.value });
            input.value = "";
            const pObj = (boot.providers || []).find(p => p.provider === provider);
            if (pObj) pObj.hasApiKeyConfigured = true;
            showToast("API key saved for " + provider);
            renderSettingsView();
          }
          return;
        }
        const clearKeyBtn = e.target.closest("[data-clear-key]");
        if (clearKeyBtn) {
          const provider = clearKeyBtn.getAttribute("data-clear-key");
          if (provider) {
            await callRpc("setProviderApiKey", { provider, apiKey: "" });
            const pObj = (boot.providers || []).find(p => p.provider === provider);
            if (pObj) pObj.hasApiKeyConfigured = false;
            showToast("API key removed for " + provider);
            renderSettingsView();
          }
          return;
        }
        const saveRuleBtn = e.target.closest("[data-save-rule-idx]");
        if (saveRuleBtn) {
          const idx = saveRuleBtn.getAttribute("data-save-rule-idx");
          const rPath = saveRuleBtn.getAttribute("data-rule-path");
          const ta = document.getElementById("rule-editor-" + idx);
          if (ta && rPath) {
            await callRpc("saveInstructionFile", { path: rPath, content: ta.value });
            dirtyRules.delete(rPath);
            showToast("Saved " + rPath.split("/").pop());
          }
          return;
        }
        const redBtn = e.target.closest("#run-redteam-btn");
        if (redBtn) {
          redBtn.disabled = true;
          redBtn.textContent = "Running...";
          try {
            const urlInput = document.getElementById("redteam-dast-url");
            const dastUrl = urlInput && urlInput.value ? urlInput.value.trim() : "";
            lastSecurityResult = await callRpc("runRedTeamPass", dastUrl ? { dastUrl } : {});
            showToast("Red Team checked " + lastSecurityResult.totalHypothesesTested + " vectors");
            renderSecurityView();
          } catch (err) {
            showToast("Red Team error: " + err.message);
          }
          return;
        }
        const antiBtn = e.target.closest("#run-antirea-btn");
        if (antiBtn) {
          antiBtn.disabled = true;
          antiBtn.textContent = "Hardening...";
          try {
            lastAntiReaResult = await callRpc("runAntiREAHarden", { options: { profile: "enhanced" } });
            showToast("Release hardened to dist-protected/");
            renderSecurityView();
          } catch (err) {
            showToast("Anti-REA error: " + err.message);
          }
          return;
        }
        const appBtn = e.target.closest("[data-approve]");
        const alwaysBtn = e.target.closest("[data-approve-always]");
        const rejBtn = e.target.closest("[data-reject]");
        if (appBtn && activeSessionId) {
          await callRpc("approveAction", { sessionId: activeSessionId, approvalId: appBtn.getAttribute("data-approve"), scope: "once" });
          appBtn.parentElement.innerHTML = '<span class="badge badge-verified">Approved</span>';
        } else if (alwaysBtn && activeSessionId) {
          await callRpc("approveAction", { sessionId: activeSessionId, approvalId: alwaysBtn.getAttribute("data-approve-always"), scope: "session" });
          alwaysBtn.parentElement.innerHTML = '<span class="badge badge-verified">Always Allowed</span>';
        } else if (rejBtn && activeSessionId) {
          await callRpc("rejectAction", { sessionId: activeSessionId, approvalId: rejBtn.getAttribute("data-reject"), reason: "Rejected" });
          rejBtn.parentElement.innerHTML = '<span class="badge badge-danger">Rejected</span>';
        } else if (e.target.closest("#open-agent-modal-btn")) {
          document.getElementById("agent-dialog")?.showModal();
        } else if (e.target.closest("#open-mcp-modal-btn")) {
          document.getElementById("mcp-dialog")?.showModal();
        }
      });

      // MODALS
      const agentDialog = document.getElementById("agent-dialog");
      document.getElementById("close-agent-modal")?.addEventListener("click", () => agentDialog?.close());
      document.getElementById("cancel-agent-modal")?.addEventListener("click", () => agentDialog?.close());
      document.getElementById("agent-form")?.addEventListener("submit", async (e) => {
        e.preventDefault();
        const name = document.getElementById("new-agent-name").value.trim();
        const role = document.getElementById("new-agent-role").value.trim();
        const prompt = document.getElementById("new-agent-prompt").value.trim();
        if (!name || !role) return;
        try {
          const created = await callRpc("registerCustomAgent", {
            name,
            role: "backend",
            description: role,
            instructions: [prompt || ("Specialist agent " + name + ": " + role)],
          });
          if (!boot.harnesses) boot.harnesses = { harnesses: [] };
          if (!Array.isArray(boot.harnesses.harnesses)) boot.harnesses.harnesses = [];
          if (created) boot.harnesses.harnesses.push(created);
          agentDialog?.close();
          showToast("Registered " + name);
          renderCustomizeView();
        } catch (err) {
          showToast("Agent error: " + err.message);
        }
      });

      const mcpDialog = document.getElementById("mcp-dialog");
      document.getElementById("close-mcp-modal")?.addEventListener("click", () => mcpDialog?.close());
      document.getElementById("cancel-mcp-modal")?.addEventListener("click", () => mcpDialog?.close());
      document.getElementById("mcp-form")?.addEventListener("submit", async (e) => {
        e.preventDefault();
        const serverId = document.getElementById("new-mcp-id").value.trim();
        const command = document.getElementById("new-mcp-cmd").value.trim();
        const argsStr = document.getElementById("new-mcp-args").value.trim();
        if (!serverId || !command) return;
        try {
          await callRpc("registerMcpServer", {
            config: {
              id: serverId,
              name: serverId,
              transport: "stdio",
              command,
              args: argsStr ? argsStr.split(/\\s+/) : [],
            },
          });
          if (!boot.mcp) boot.mcp = { presets: [], servers: [] };
          if (!Array.isArray(boot.mcp.servers)) boot.mcp.servers = [];
          boot.mcp.servers.push({ serverId, name: serverId, status: "disconnected", tools: [] });
          mcpDialog?.close();
          showToast("MCP server added: " + serverId);
          renderCustomizeView();
        } catch (err) {
          showToast("MCP add error: " + err.message);
        }
      });

      // INIT
      renderHomeAndDesktopRail();
      updateRunStrip();
    })();
  </script>
</body>
</html>`;
}
