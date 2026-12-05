'use strict';
/* ============================================================
   Repodest Extension — sidebar styles (injected into Shadow DOM)
   Mission Control design system: 3-tier tokens, 3 themes
   (dark / dark-dimmed / light), GPU-only motion ladder, WCAG 2.2.
   Exposes: RP_CSS
   ============================================================ */
const RP_CSS = `
*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

.rp-root {
  /* Tier 1: Primitives */
  --emerald-400: #34D399;
  --emerald-600: #059669;
  --emerald-950: #06281A;
  --cyan-300: #67E8F9;
  --cyan-600: #0891B2;

  /* Tier 2: Semantic tokens (dark default) */
  --bg: #0A0E14;
  --bg2: #0E141D;
  --bg3: #182231;
  --card: rgba(17, 24, 38, .96);
  --solid: #111826;
  --line: #212D3E;
  --line2: #2E3D52;
  --text: #E8ECF4;
  --text2: #9AA6B8;
  --text3: #8593A9;
  --accent: var(--emerald-400);
  --accent2: var(--cyan-300);
  --on-accent: var(--emerald-950);
  --accent-subtle: rgba(52, 211, 153, .12);
  --accent-border: rgba(52, 211, 153, .32);
  --ring-focus: #34D399;
  --green: #34D399;
  --yellow: #FBBF24;
  --orange: #F97316;
  --red: #F87171;
  --shadow: 0 16px 40px -12px rgba(2, 6, 12, .72);

  /* Tier 3: Component & Motion tokens */
  --radius: 12px;
  --btn-radius: 9px;
  --drawer-w: 460px;
  --font-sans: 'IBM Plex Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Vazirmatn', sans-serif;
  --font-mono: ui-monospace, SFMono-Regular, 'SF Mono', Menlo, Consolas, monospace;
  --mono: var(--font-mono);

  --ease-out-expo: cubic-bezier(0.16, 1, 0.3, 1);
  --ease-snappy: cubic-bezier(0.4, 0, 0.2, 1);
  --ease-spring: cubic-bezier(0.34, 1.56, 0.64, 1);
  --duration-fast: 150ms;
  --duration-base: 200ms;
  --duration-medium: 280ms;
  --duration-slow: 600ms;

  position: static;
  font-family: var(--font-sans);
  font-size: 13px;
  line-height: 1.5;
  font-variant-numeric: tabular-nums;
  color: var(--text);
  -webkit-font-smoothing: antialiased;
}

.rp-root[data-theme="dark-dimmed"] {
  --bg: #1C2128;
  --bg2: #22272E;
  --bg3: #2D333B;
  --card: rgba(34, 39, 46, .97);
  --solid: #22272E;
  --line: #373E47;
  --line2: #444C56;
  --text: #ADBAC7;
  --text2: #768390;
  --text3: #636E7B;
  --accent: var(--emerald-400);
  --accent2: var(--cyan-300);
  --on-accent: var(--emerald-950);
  --accent-subtle: rgba(52, 211, 153, .12);
  --accent-border: rgba(52, 211, 153, .32);
  --ring-focus: #34D399;
  --shadow: 0 16px 40px -12px rgba(1, 4, 9, .65);
}

.rp-root[data-theme="light"] {
  --bg: #F8FAFC;
  --bg2: #F1F5F9;
  --bg3: #E2E8F0;
  --card: rgba(255, 255, 255, .98);
  --solid: #FFFFFF;
  --line: #E2E8F0;
  --line2: #CBD5E1;
  --text: #0F172A;
  --text2: #475569;
  --text3: #64748B;
  --accent: var(--emerald-600);
  --accent2: var(--cyan-600);
  --on-accent: #FFFFFF;
  --accent-subtle: rgba(5, 150, 105, .10);
  --accent-border: rgba(5, 150, 105, .28);
  --ring-focus: #059669;
  --green: #059669;
  --yellow: #D97706;
  --orange: #EA580C;
  --red: #DC2626;
  --shadow: 0 14px 36px -12px rgba(15, 23, 42, .18);
}

.rp-root[dir="rtl"] { letter-spacing: 0; line-height: 1.65; }
.mono { font-family: var(--font-mono); }

/* ---------- WCAG 2.2 visible focus ---------- */
.rp-root :is(button, a, input, select, textarea, summary, [tabindex]):focus-visible {
  outline: 2px solid var(--ring-focus);
  outline-offset: 2px;
}

/* ---------- floating action button (same edge as panel) ---------- */
.rp-fab {
  position: fixed;
  right: 0; left: auto; top: 50%;
  transform: translate3d(0, -50%, 0);
  z-index: 2147483000;
  width: 36px; height: 64px;
  border: 1px solid var(--line); border-right: none;
  border-radius: 10px 0 0 10px;
  background: var(--card);
  backdrop-filter: blur(10px);
  color: var(--accent);
  cursor: pointer;
  display: flex; align-items: center; justify-content: center;
  box-shadow: var(--shadow);
  transition: transform var(--duration-fast) var(--ease-spring), background-color var(--duration-fast) var(--ease-snappy), border-color var(--duration-fast) var(--ease-snappy);
}
.rp-fab:hover { transform: translate3d(-4px, -50%, 0); background: var(--solid); border-color: var(--accent-border); }
.rp-fab svg { width: 18px; height: 18px; }
.rp-root[dir="rtl"] .rp-fab {
  left: 0; right: auto;
  border-radius: 0 10px 10px 0;
  border-left: none; border-right: 1px solid var(--line);
}
.rp-root[dir="rtl"] .rp-fab:hover { transform: translate3d(4px, -50%, 0); }

/* ---------- panel ---------- */
.rp-panel {
  position: fixed; top: 0; right: 0; bottom: 0;
  z-index: 2147483001;
  width: min(var(--drawer-w, 460px), 100vw);
  background: var(--bg);
  border-inline-start: 1px solid var(--line);
  box-shadow: var(--shadow);
  display: flex; flex-direction: column;
  transform: translate3d(100%, 0, 0);
  transition: transform var(--duration-medium) var(--ease-out-expo);
}
.rp-panel.rp-open { transform: translate3d(0, 0, 0); }
.rp-panel.rp-resizing { transition: none; user-select: none; }
.rp-root[dir="rtl"] .rp-panel {
  right: auto; left: 0;
  transform: translate3d(-100%, 0, 0);
  border-inline-start: none;
  border-inline-end: 1px solid var(--line);
}
.rp-root[dir="rtl"] .rp-panel.rp-open { transform: translate3d(0, 0, 0); }

.rp-resizer {
  position: absolute; top: 0; bottom: 0; left: -3px; width: 6px;
  cursor: ew-resize; z-index: 10;
  background: transparent;
  transition: background-color var(--duration-fast) var(--ease-snappy);
}
.rp-resizer:hover, .rp-panel.rp-resizing .rp-resizer { background: var(--accent); opacity: .55; }
.rp-root[dir="rtl"] .rp-resizer { left: auto; right: -3px; }

/* ---------- header ---------- */
.rp-head {
  display: flex; align-items: center; gap: 6px;
  padding: 10px 14px;
  border-bottom: 1px solid var(--line);
  background: var(--bg2);
}
.rp-brand { display: flex; align-items: center; gap: 8px; font-weight: 700; font-size: 14px; min-width: 0; flex: 1; }
.rp-brand .rp-logo { width: 22px; height: 22px; flex: none; color: var(--accent); display: inline-flex; align-items: center; justify-content: center; }
.rp-brand .rp-logo svg { width: 20px; height: 20px; }
.rp-brand .rp-reponame { font-weight: 500; font-size: 12px; color: var(--text2); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; direction: ltr; }
.rp-iconbtn {
  width: 32px; height: 32px; flex: none;
  border: 1px solid var(--line); border-radius: 8px;
  background: var(--bg3); color: var(--text2);
  cursor: pointer; display: inline-flex; align-items: center; justify-content: center;
  transition: color var(--duration-fast) var(--ease-snappy), border-color var(--duration-fast) var(--ease-snappy), background-color var(--duration-fast) var(--ease-snappy);
}
.rp-iconbtn:hover { color: var(--text); border-color: var(--line2); background: var(--solid); }
.rp-iconbtn svg { width: 15px; height: 15px; }

/* ---------- score strip ---------- */
.rp-scorebar {
  display: flex; align-items: center; gap: 12px;
  padding: 12px 14px; border-bottom: 1px solid var(--line);
}
.rp-ring { width: 64px; height: 64px; flex: none; position: relative; }
.rp-ring svg { transform: rotate(-90deg); }
.rp-ring .rp-ringnum {
  position: absolute; inset: 0; display: flex; align-items: center; justify-content: center;
  font-size: 17px; font-weight: 800;
}
.rp-scoremeta { flex: 1; min-width: 0; }
.rp-verdict { font-weight: 700; font-size: 14px; }
.rp-scoresub { color: var(--text2); font-size: 11.5px; margin-top: 3px; display: flex; gap: 6px; flex-wrap: wrap; }
.rp-chip {
  display: inline-flex; align-items: center; gap: 4px;
  font-size: 10.5px; padding: 2px 8px; border-radius: 20px;
  border: 1px solid var(--line); color: var(--text2); background: var(--bg2);
}
.rp-chip .dot { width: 6px; height: 6px; border-radius: 50%; background: var(--green); }

/* ---------- tabs (scrollable icon + label rail) ---------- */
.rp-tabs {
  display: flex; gap: 2px; padding: 0 8px;
  border-bottom: 1px solid var(--line);
  background: var(--bg2);
  overflow-x: auto; scrollbar-width: none;
}
.rp-tabs::-webkit-scrollbar { display: none; }
.rp-tab {
  flex: 0 0 auto; padding: 9px 10px;
  display: inline-flex; align-items: center; gap: 5px;
  white-space: nowrap;
  font-size: 12px; font-weight: 600; color: var(--text2);
  background: none; border: none; border-bottom: 2px solid transparent;
  cursor: pointer;
  transition: color var(--duration-fast) var(--ease-snappy), border-color var(--duration-fast) var(--ease-snappy), background-color var(--duration-fast) var(--ease-snappy);
}
.rp-tab svg { width: 13px; height: 13px; flex: none; opacity: .8; }
.rp-tab:hover { color: var(--text); background: var(--accent-subtle); }
.rp-tab.rp-active { color: var(--accent); border-bottom-color: var(--accent); }
.rp-tab.rp-active svg { opacity: 1; }

/* ---------- body ---------- */
.rp-body {
  flex: 1; overflow-y: auto; padding: 14px;
  scrollbar-width: thin;
  scroll-padding-top: 16px;
  scroll-padding-bottom: 84px;
}
.rp-body::-webkit-scrollbar { width: 8px; }
.rp-body::-webkit-scrollbar-thumb { background: var(--line); border-radius: 4px; }

.rp-empty-box {
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  text-align: center; gap: 8px; padding: 36px 20px;
  border: 1px dashed var(--line2); border-radius: var(--radius);
  background: var(--bg2); color: var(--text2); font-size: 12.5px;
}
.rp-empty-box svg { width: 28px; height: 28px; color: var(--text3); }
.rp-empty { color: var(--text2); text-align: center; padding: 32px 18px; font-size: 12.5px; }

/* ---------- skeletons ---------- */
.rp-skel-wrap { display: grid; gap: 10px; }
.rp-skel-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
.rp-skel {
  position: relative; overflow: hidden;
  border-radius: 8px; background: var(--bg3);
  height: 14px;
}
.rp-skel.h-lg { height: 56px; border-radius: 10px; }
.rp-skel.h-md { height: 32px; border-radius: 8px; }
.rp-skel.h-row { height: 26px; }
.rp-skel::after {
  content: ''; position: absolute; inset: 0;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, .07), transparent);
  transform: translate3d(-100%, 0, 0);
  animation: rpskel 1.3s var(--ease-snappy) infinite;
}
.rp-root[data-theme="light"] .rp-skel::after {
  background: linear-gradient(90deg, transparent, rgba(15, 23, 42, .06), transparent);
}
@keyframes rpskel { to { transform: translate3d(100%, 0, 0); } }

.rp-spin {
  width: 14px; height: 14px; display: inline-block; flex: none;
  border: 2px solid currentColor; border-top-color: transparent;
  border-radius: 50%; animation: rpspin .7s linear infinite;
}
@keyframes rpspin { to { transform: rotate(360deg); } }

/* ---------- error alert ---------- */
.rp-err {
  display: flex; gap: 10px; align-items: flex-start;
  border: 1px solid rgba(248, 113, 113, .45);
  background: rgba(248, 113, 113, .08);
  border-radius: var(--radius); padding: 12px; font-size: 12.5px;
}
.rp-err-ico { color: var(--red); flex: none; margin-top: 2px; display: inline-flex; }
.rp-err-ico svg { width: 16px; height: 16px; }
.rp-err-body { flex: 1; min-width: 0; }
.rp-err b { display: block; margin-bottom: 3px; color: var(--red); font-size: 13px; }
.rp-err-actions { display: flex; gap: 7px; flex-wrap: wrap; margin-top: 9px; }

/* ---------- buttons & inputs ---------- */
.rp-btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 6px;
  min-height: 36px; padding: 7px 14px;
  border-radius: var(--btn-radius); border: 1px solid transparent;
  background: var(--accent); color: var(--on-accent);
  font-family: inherit; font-weight: 700; font-size: 12.5px;
  cursor: pointer; text-decoration: none;
  transition: transform var(--duration-fast) var(--ease-snappy), opacity var(--duration-fast) var(--ease-snappy), background-color var(--duration-fast) var(--ease-snappy), border-color var(--duration-fast) var(--ease-snappy);
}
.rp-btn svg { width: 14px; height: 14px; flex: none; }
.rp-btn:hover:not(:disabled) { opacity: .92; }
.rp-btn:active:not(:disabled) { transform: scale(.985); }
.rp-btn:disabled { opacity: .55; cursor: default; }
.rp-btn.rp-ghost {
  background: var(--bg3); color: var(--text);
  border-color: var(--line); font-weight: 600;
}
.rp-btn.rp-ghost:hover:not(:disabled) { border-color: var(--line2); opacity: 1; background: var(--solid); }
.rp-btn.rp-sm { min-height: 30px; padding: 4px 10px; font-size: 11.5px; border-radius: 7px; }
.rp-btnrow { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }

.rp-select, .rp-input, .rp-textarea {
  width: 100%; padding: 7px 10px;
  background: var(--bg2); color: var(--text);
  border: 1px solid var(--line); border-radius: 8px;
  font-size: 12.5px; font-family: inherit;
  transition: border-color var(--duration-fast) var(--ease-snappy);
}
.rp-select:hover, .rp-input:hover, .rp-textarea:hover { border-color: var(--line2); }
.rp-textarea { font-family: var(--font-mono); font-size: 11.5px; resize: vertical; }

.rp-label { display: block; font-size: 11px; font-weight: 700; color: var(--text2); text-transform: uppercase; letter-spacing: .4px; margin: 10px 0 5px; }

/* ---------- sections ---------- */
.rp-sec { margin-bottom: 16px; }
.rp-sec-title { font-size: 12px; font-weight: 700; color: var(--text2); margin-bottom: 8px; display: flex; align-items: center; gap: 6px; }
.rp-sec-title::before { content: ''; width: 3px; height: 12px; border-radius: 2px; background: var(--accent); }

.rp-checks { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
.rp-check {
  display: flex; align-items: center; gap: 6px;
  font-size: 11.5px; padding: 6px 8px;
  background: var(--bg2); border: 1px solid var(--line); border-radius: 8px;
}
.rp-check .rp-ico { flex: none; font-weight: 800; display: inline-flex; align-items: center; }
.rp-check .rp-ico svg { width: 13px; height: 13px; }
.rp-check.ok .rp-ico { color: var(--green); }
.rp-check.bad .rp-ico { color: var(--red); }
.rp-check.bad { opacity: .82; }
.rp-check .rp-w { margin-inline-start: auto; color: var(--text3); font-size: 10px; }

.rp-facts { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; }
.rp-fact { background: var(--bg2); border: 1px solid var(--line); border-radius: 9px; padding: 8px 9px; }
.rp-fact .v { font-weight: 800; font-size: 13.5px; }
.rp-fact .k { color: var(--text3); font-size: 10px; margin-top: 1px; }

.rp-langbar { display: flex; height: 10px; border-radius: 5px; overflow: hidden; border: 1px solid var(--line); margin-bottom: 8px; }
.rp-langbar i { height: 100%; }
.rp-langrow { display: flex; align-items: center; gap: 8px; padding: 3px 0; font-size: 12px; }
.rp-langrow .swatch { width: 9px; height: 9px; border-radius: 3px; flex: none; }
.rp-langrow .nm { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.rp-langrow .pc { color: var(--text2); font-size: 11px; direction: ltr; }

.rp-topics { display: flex; flex-wrap: wrap; gap: 5px; }
.rp-topic {
  font-size: 10.5px; padding: 2px 9px; border-radius: 20px;
  background: var(--accent-subtle); color: var(--accent);
  border: 1px solid var(--accent-border);
}

/* ---------- digest controls & filter chips ---------- */
.rp-row { display: flex; gap: 7px; }
.rp-row > * { flex: 1; min-width: 0; }
.rp-goalrow { display: flex; flex-wrap: wrap; gap: 5px; }
.rp-goal {
  display: inline-flex; align-items: center; gap: 5px;
  font-size: 11.5px; min-height: 28px; padding: 4px 10px; border-radius: 20px;
  border: 1px solid var(--line); background: var(--bg2); color: var(--text2);
  cursor: pointer; font-weight: 600; font-family: inherit;
  transition: border-color var(--duration-fast) var(--ease-snappy), color var(--duration-fast) var(--ease-snappy), background-color var(--duration-fast) var(--ease-snappy);
}
.rp-goal svg { width: 12px; height: 12px; flex: none; }
.rp-goal:hover { border-color: var(--accent-border); color: var(--accent); background: var(--accent-subtle); }

.rp-opts { display: grid; gap: 6px; }
.rp-opt { display: flex; align-items: center; gap: 7px; font-size: 12px; color: var(--text2); cursor: pointer; min-height: 24px; }
.rp-opt input { accent-color: var(--accent); width: 14px; height: 14px; }

/* ---------- file tree ---------- */
.rp-treebox {
  border: 1px solid var(--line); border-radius: var(--radius);
  background: var(--bg2); overflow: hidden; display: flex; flex-direction: column;
}
.rp-treehead { display: flex; align-items: center; gap: 6px; padding: 8px; border-bottom: 1px solid var(--line); }
.rp-treehead .rp-input { padding: 5px 8px; font-size: 11.5px; }
.rp-treehead .rp-btn { flex: none; }
.rp-filter-chips {
  display: flex; gap: 5px; flex-wrap: wrap;
  padding: 6px 8px; border-bottom: 1px solid var(--line); background: var(--bg);
}
.rp-fchip {
  font-size: 10.5px; padding: 3px 9px; border-radius: 14px;
  border: 1px solid var(--line); background: var(--bg2); color: var(--text2);
  cursor: pointer; font-weight: 600; font-family: inherit;
  transition: border-color var(--duration-fast) var(--ease-snappy), color var(--duration-fast) var(--ease-snappy), background-color var(--duration-fast) var(--ease-snappy);
}
.rp-fchip:hover { border-color: var(--line2); color: var(--text); }
.rp-fchip.rp-active { background: var(--accent-subtle); border-color: var(--accent-border); color: var(--accent); }

.rp-tree { max-height: 280px; overflow: auto; padding: 5px 4px; scrollbar-width: thin; }
.rp-tree::-webkit-scrollbar { width: 8px; }
.rp-tree::-webkit-scrollbar-thumb { background: var(--line); border-radius: 4px; }
.rp-node { display: flex; align-items: center; gap: 5px; min-height: 26px; padding: 2px 6px; border-radius: 6px; font-size: 12px; white-space: nowrap; }
.rp-node:hover { background: var(--bg3); }
.rp-node.rp-dir { cursor: pointer; }
.rp-node .rp-caret {
  width: 22px; height: 22px; flex: none; cursor: pointer; color: var(--text2);
  display: inline-flex; align-items: center; justify-content: center;
  border-radius: 4px;
}
.rp-node .rp-caret svg { width: 12px; height: 12px; }
.rp-node .rp-ck { accent-color: var(--accent); width: 14px; height: 14px; flex: none; margin: 0; cursor: pointer; }
.rp-node .rp-name { overflow: hidden; text-overflow: ellipsis; direction: ltr; }
.rp-node .rp-sz { color: var(--text3); font-size: 10px; margin-inline-start: auto; padding-inline-start: 8px; }
.rp-node.rp-dir .rp-name { font-weight: 600; }
.rp-more { display: block; width: 100%; padding: 6px; font-size: 11px; color: var(--accent); background: none; border: none; cursor: pointer; }

/* ---------- sticky digest dock & GPU token bar ---------- */
.rp-digest-dock {
  position: sticky; bottom: -14px;
  margin: 10px -14px -14px;
  padding: 10px 14px 12px;
  background: var(--bg2);
  border-top: 1px solid var(--line);
  z-index: 5;
}
.rp-selmeta {
  display: flex; align-items: center; gap: 10px; flex-wrap: wrap;
  padding: 7px 10px;
  background: var(--bg); border: 1px solid var(--line); border-radius: 9px;
  font-size: 11.5px; color: var(--text2);
}
.rp-selmeta b { color: var(--text); }
.rp-ctxbar { height: 4px; border-radius: 2px; background: var(--line); overflow: hidden; margin-top: 4px; flex-basis: 100%; }
.rp-ctxbar i {
  display: block; width: 100%; height: 100%; border-radius: 2px;
  background: var(--green);
  transform-origin: left center;
  transform: scaleX(var(--pct, 0));
  transition: transform var(--duration-base) var(--ease-snappy);
}
.rp-root[dir="rtl"] .rp-ctxbar i { transform-origin: right center; }

.rp-out { margin-top: 14px; }
.rp-partnav { display: flex; align-items: center; gap: 8px; margin-top: 7px; font-size: 11.5px; color: var(--text2); }
.rp-partnav .rp-btn { flex: none; }
.rp-outbtns { display: flex; gap: 7px; margin-top: 7px; }

/* ---------- diagram tab ---------- */
.rp-diag-meta { font-size: 11px; color: var(--text3); margin-bottom: 8px; }
.rp-diag-actions { display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 10px; }
.rp-diag-card {
  border-inline-start: 3px solid var(--accent);
  background: var(--bg2); border-radius: 8px;
  padding: 8px 10px; margin-bottom: 8px;
  border-top: 1px solid var(--line);
  border-right: 1px solid var(--line);
  border-bottom: 1px solid var(--line);
}
.rp-root[dir="rtl"] .rp-diag-card { border-right: none; border-left: 1px solid var(--line); }
.rp-diag-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px; }
.rp-diag-count { font-size: 10.5px; color: var(--text3); }
.rp-diag-pill {
  display: inline-block; margin: 3px 4px 3px 0; padding: 3px 8px; border-radius: 6px;
  background: var(--bg3); border: 1px solid var(--line);
  color: var(--text); font-family: var(--font-mono); font-size: 11px; text-decoration: none;
  transition: border-color var(--duration-fast) var(--ease-snappy), color var(--duration-fast) var(--ease-snappy);
}
.rp-diag-pill:hover { border-color: var(--accent-border); color: var(--accent); }
.rp-diag-pill-muted {
  display: inline-block; margin: 3px 4px 3px 0; padding: 3px 8px; border-radius: 6px;
  background: var(--bg); border: 1px dashed var(--line);
  color: var(--text3); font-family: var(--font-mono); font-size: 11px;
}
.rp-diag-pre {
  margin-top: 8px; padding: 10px; border-radius: 8px;
  background: var(--bg2); border: 1px solid var(--line);
  font-family: var(--font-mono); font-size: 10.5px;
  overflow-x: auto; white-space: pre-wrap; color: var(--text2);
}

/* ---------- activity ---------- */
.rp-heat { display: flex; gap: 2px; overflow-x: auto; padding: 4px 0; scrollbar-width: thin; direction: ltr; }
.rp-heatcol { display: flex; flex-direction: column; gap: 2px; }
.rp-cell { width: 9px; height: 9px; border-radius: 2px; background: var(--bg3); }
.rp-heatlegend { display: flex; align-items: center; gap: 4px; font-size: 10.5px; color: var(--text3); margin-top: 6px; }

.rp-contrib { display: flex; align-items: center; gap: 9px; padding: 4px 0; }
.rp-contrib img { width: 22px; height: 22px; border-radius: 50%; }
.rp-contrib .nm { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; direction: ltr; font-size: 12px; }
.rp-contrib .n { color: var(--text2); font-size: 11px; }

.rp-commit { padding: 6px 0; border-bottom: 1px solid var(--line); }
.rp-commit:last-child { border-bottom: none; }
.rp-commit .m { font-size: 12px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; direction: ltr; text-align: start; }
.rp-commit .d { color: var(--text3); font-size: 10.5px; margin-top: 2px; }

/* ---------- footer ---------- */
.rp-foot {
  display: flex; align-items: center; gap: 10px;
  padding: 8px 14px; border-top: 1px solid var(--line);
  background: var(--bg2); font-size: 11px; color: var(--text3);
}
.rp-rate { display: inline-flex; align-items: center; gap: 5px; }
.rp-rate .dot { width: 6px; height: 6px; border-radius: 50%; background: var(--green); }
.rp-links { margin-inline-start: auto; display: flex; align-items: center; gap: 10px; }
.rp-links a { color: var(--text2); text-decoration: none; display: inline-flex; align-items: center; gap: 3px; padding: 4px; border-radius: 6px; }
.rp-links a:hover { color: var(--accent); }
.rp-links svg { width: 13px; height: 13px; }

/* ---------- compare (Battle mode) ---------- */
.rp-cmp-verdict {
  font-size: 13.5px; font-weight: 800; color: var(--accent);
  margin-bottom: 10px; line-height: 1.5; display: flex; align-items: center; gap: 6px;
}
.rp-cmp-verdict svg { width: 15px; height: 15px; flex: none; }
.rp-cmp-row {
  display: grid; grid-template-columns: 1.1fr 1fr 1fr; gap: 6px;
  align-items: center; padding: 5px 0;
  border-bottom: 1px solid var(--line);
  font-size: 12px;
}
.rp-cmp-row:last-of-type { border-bottom: none; }
.rp-cmp-k { color: var(--text2); font-weight: 600; }
.rp-cmp-val { text-align: center; direction: ltr; color: var(--text2); font-variant-numeric: tabular-nums; display: inline-flex; align-items: center; justify-content: center; gap: 4px; }
.rp-cmp-win { color: var(--green); font-weight: 800; }
.rp-cmp-win svg { width: 12px; height: 12px; color: var(--yellow); flex: none; }
.rp-cmp-head { border-bottom: 1px solid var(--line2); padding-bottom: 7px; }
.rp-cmp-name {
  text-align: center; font-weight: 700; font-size: 11px; color: var(--text);
  direction: ltr; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}

/* ---------- recent repos ---------- */
.rp-recent { display: flex; flex-wrap: wrap; gap: 6px; }
.rp-recent-chip {
  cursor: pointer; direction: ltr; font-family: inherit;
  transition: border-color var(--duration-fast) var(--ease-snappy), color var(--duration-fast) var(--ease-snappy);
}
.rp-recent-chip:hover { border-color: var(--accent-border); color: var(--accent); }

/* ---------- toast ---------- */
.rp-toast {
  position: fixed; bottom: 18px; left: 50%;
  transform: translate3d(-50%, 8px, 0);
  z-index: 2147483002;
  background: var(--solid); color: var(--text);
  border: 1px solid var(--line2); border-radius: 10px;
  padding: 9px 16px; font-size: 12.5px; font-weight: 600;
  box-shadow: var(--shadow);
  opacity: 0; pointer-events: none;
  transition: opacity var(--duration-base) var(--ease-snappy), transform var(--duration-base) var(--ease-out-expo);
}
.rp-toast.rp-show { opacity: 1; transform: translate3d(-50%, 0, 0); }

/* ---------- subfolder scope banner, token table & prompt templates ---------- */
.rp-subpath-bar {
  display: flex; align-items: center; justify-content: space-between; gap: 8px;
  padding: 7px 10px; border-radius: 9px;
  background: var(--accent-subtle); border: 1px solid var(--accent-border);
  margin-bottom: 10px; font-size: 11.5px; color: var(--text);
}
.rp-subpath-bar span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; direction: ltr; font-family: var(--font-mono); }
.rp-subpath-bar .rp-btn { flex: none; }

.rp-tokdetails summary { cursor: pointer; font-size: 11.5px; font-weight: 600; color: var(--text2); padding: 4px 0; }
.rp-toktable { margin-top: 6px; border: 1px solid var(--line); border-radius: 9px; background: var(--bg2); padding: 4px 8px; }
.rp-tokrow {
  display: flex; align-items: center; gap: 6px; padding: 4px 0;
  border-bottom: 1px solid var(--line); font-size: 11.5px;
}
.rp-tokrow:last-child { border-bottom: none; }
.rp-tokrow .rp-tokpath { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; direction: ltr; font-family: var(--font-mono); color: var(--text); }
.rp-tokrow .rp-tokval { flex: none; color: var(--text2); font-size: 10.5px; }
.rp-tokdel {
  width: 24px; height: 24px; flex: none;
  border: 1px solid var(--line); border-radius: 6px;
  background: var(--bg3); color: var(--text2);
  cursor: pointer; display: inline-flex; align-items: center; justify-content: center;
  transition: color var(--duration-fast) var(--ease-snappy), border-color var(--duration-fast) var(--ease-snappy);
}
.rp-tokdel:hover { color: var(--red); border-color: rgba(248, 113, 113, .45); }
.rp-tokdel svg { width: 12px; height: 12px; }

.rp-tpl-wrap { margin-top: 7px; }
.rp-tpl-row { display: flex; flex-wrap: wrap; gap: 5px; align-items: center; margin-top: 5px; }
.rp-tpl-chip {
  display: inline-flex; align-items: center; gap: 4px;
  font-size: 11px; padding: 2px 8px; border-radius: 16px;
  border: 1px solid var(--line); background: var(--bg2); color: var(--text2);
}
.rp-tpl-apply {
  background: none; border: none; color: inherit; font: inherit; cursor: pointer; padding: 2px 0;
}
.rp-tpl-apply:hover { color: var(--accent); }
.rp-tpl-del {
  background: none; border: none; color: var(--text3); cursor: pointer;
  display: inline-flex; align-items: center; padding: 2px; border-radius: 4px;
}
.rp-tpl-del:hover { color: var(--red); }
.rp-tpl-del svg { width: 11px; height: 11px; }

/* ---------- command palette (Ctrl+K) ---------- */
.rp-cmdk-backdrop {
  position: fixed; inset: 0; z-index: 2147483003;
  background: rgba(2, 6, 12, .56);
  backdrop-filter: blur(4px);
  display: flex; align-items: flex-start; justify-content: center;
  padding: 14vh 14px 20px;
}
.rp-cmdk-backdrop[hidden] { display: none; }
.rp-cmdk {
  width: 100%; max-width: 420px;
  background: var(--solid); border: 1px solid var(--line2);
  border-radius: 14px; box-shadow: var(--shadow);
  overflow: hidden;
  animation: rpcmdk var(--duration-fast) var(--ease-out-expo);
}
@keyframes rpcmdk {
  from { opacity: 0; transform: translate3d(0, -6px, 0) scale(.98); }
  to { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }
}
.rp-cmdk-head { display: flex; align-items: center; gap: 8px; padding: 10px 12px; border-bottom: 1px solid var(--line); }
.rp-cmdk-head svg { width: 15px; height: 15px; color: var(--accent); flex: none; }
.rp-cmdk-head input {
  flex: 1; min-width: 0; background: transparent; border: none; color: var(--text);
  font-size: 13px; font-family: inherit; outline: none;
}
.rp-cmdk-list { max-height: 290px; overflow-y: auto; padding: 6px; }
.rp-cmdk-item {
  width: 100%; text-align: start;
  display: flex; align-items: center; gap: 8px;
  padding: 8px 10px; border-radius: 8px;
  background: none; border: none; color: var(--text);
  font-family: inherit; font-size: 12.5px; cursor: pointer;
}
.rp-cmdk-item svg { width: 14px; height: 14px; color: var(--text2); flex: none; }
.rp-cmdk-item:hover, .rp-cmdk-item.rp-active { background: var(--accent-subtle); color: var(--accent); }
.rp-cmdk-item.rp-active svg { color: var(--accent); }
.rp-cmdk-empty { padding: 18px 12px; text-align: center; color: var(--text3); font-size: 12px; }

/* ---------- SPDX license popover, hygiene & multi-repo cart ---------- */
.rp-fact-btn {
  cursor: pointer; text-align: start; font-family: inherit; width: 100%; color: inherit;
  transition: border-color var(--duration-fast) var(--ease-snappy), background-color var(--duration-fast) var(--ease-snappy);
}
.rp-fact-btn:hover { border-color: var(--accent-border); background: var(--accent-subtle); }
.rp-fact-btn .v { color: var(--accent); }

.rp-lic-pop {
  margin-top: 8px; padding: 10px 12px;
  border: 1px solid var(--accent-border); border-radius: 10px;
  background: var(--bg2); font-size: 11.5px;
}
.rp-lic-pop-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px; font-weight: 700; color: var(--text); }
.rp-lic-group { margin-top: 6px; }
.rp-lic-group-title { font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: .4px; color: var(--text3); margin-bottom: 4px; }
.rp-lic-tags { display: flex; flex-wrap: wrap; gap: 4px; }
.rp-lic-tag { font-size: 10.5px; padding: 2px 7px; border-radius: 12px; border: 1px solid var(--line); background: var(--bg3); color: var(--text2); }
.rp-lic-tag.ok { border-color: rgba(52, 211, 153, .35); color: var(--green); }
.rp-lic-tag.warn { border-color: rgba(251, 191, 36, .35); color: var(--yellow); }
.rp-lic-tag.bad { border-color: rgba(248, 113, 113, .35); color: var(--red); }

.rp-hygiene-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 8px; font-size: 12px; }
.rp-hygiene-score { font-weight: 800; font-size: 13px; }
.rp-check.warn .rp-ico { color: var(--yellow); }

.rp-cart-box {
  margin-top: 10px; padding: 10px 12px;
  border: 1px solid var(--accent-border); border-radius: var(--radius);
  background: var(--bg2);
}
.rp-cart-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 6px; font-size: 12px; font-weight: 700; }
.rp-cart-chips { display: flex; flex-wrap: wrap; gap: 5px; margin-bottom: 8px; }

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
`;
