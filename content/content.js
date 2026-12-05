'use strict';
/* ============================================================
   Repodest for GitHub — content script
   Repo-page detection (soft-nav aware), floating button,
   Shadow-DOM sidebar: Health / Digest / Activity.
   Depends on: lib/core.js, lib/i18n.js, lib/api.js, lib/digest.js,
               content/sidebar.css.js
   ============================================================ */
(function () {
  if (window.__RP_LOADED__) return;
  window.__RP_LOADED__ = true;

  /* =============== constants =============== */
  const RP_RESERVED = new Set(['orgs', 'organizations', 'users', 'topics', 'notifications', 'settings',
    'marketplace', 'apps', 'sessions', 'new', 'login', 'logout', 'signup', 'explore', 'dashboard',
    'trending', 'collections', 'events', 'about', 'pricing', 'features', 'enterprise', 'security',
    'customer-stories', 'readme', 'site-policy', 'site-map', 'sponsors', 'gist', 'pulls', 'issues',
    'search', 'codespaces', 'contact', 'join', 'fightcoronavirus', 'company', 'careers', 'press',
    'atom', 'git-guide', 'open-source', 'personal', 'organizations-plan',
    'stars', 'advisories', 'copilot', 'solutions', 'resources', 'discussions', 'account', 'watching', 'edu', 'why-github']);

  const RP_ICONS = {
    logo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 3h6v4.5l3.5 7.5A2.5 2.5 0 0 1 16.2 19H7.8a2.5 2.5 0 0 1-2.3-4L9 7.5z"/><path d="M7 13h10"/><path d="M10 3v4M14 3v4"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h0a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h0a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v0a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
    refresh: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 2v6h-6M3 12a9 9 0 0 1 15-6.7L21 8M3 22v-6h6M21 12a9 9 0 0 1-15 6.7L3 16"/></svg>',
    globe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>',
    telegram: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.9 4.6c.3-1.3-.7-1.9-1.6-1.5L2.7 10.4c-1.2.5-1.2 1.4-.2 1.7l4.4 1.4 1.7 5.2c.2.6.4.8.9.8.4 0 .6-.2.9-.5l2.3-2.2 4.5 3.3c.8.5 1.5.2 1.7-.8l3-13.7zM8.8 13.6l8.7-5.5c.4-.3.8-.1.5.2l-7.2 6.5-.3 3-1.7-4.2z"/></svg>',
    github: '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z"/></svg>',
    health: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>',
    digest: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 9h8M8 13h8M8 17h5"/></svg>',
    diagram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="6" rx="1.5"/><rect x="14" y="3" width="7" height="6" rx="1.5"/><rect x="8.5" y="15" width="7" height="6" rx="1.5"/><path d="M6.5 9v3h11V9M12 12v3"/></svg>',
    prx: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="18" r="3"/><circle cx="6" cy="6" r="3"/><path d="M13 6h3a2 2 0 0 1 2 2v7M6 9v12"/></svg>',
    activity: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 20v-6M10 20V6M15 20v-9M20 20V10M3 20h18"/></svg>',
    compare: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 5L3 12l5 7M16 5l5 7-5 7"/></svg>',
    bug: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 8a4 4 0 0 1 4 4v3a4 4 0 0 1-8 0v-3a4 4 0 0 1 4-4zM9 6L7 4M15 6l2-2M4 13h4M16 13h4M5 19l3-2M19 19l-3-2M12 8V5"/></svg>',
    arch: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l9 5-9 5-9-5zM3 13l9 5 9-5M3 17.5l9 5 9-5"/></svg>',
    shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/></svg>',
    docs: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 5h7a3 3 0 0 1 3 3 3 3 0 0 1 3-3h7v14h-7a3 3 0 0 0-3 3 3 3 0 0 0-3-3H2z"/><path d="M12 8v14"/></svg>',
    files: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5"/></svg>',
    copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>',
    download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12M7 10l5 5 5-5M4 21h16"/></svg>',
    chevronRight: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>',
    chevronLeft: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>',
    chevronDown: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>',
    alert: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16h.01"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12l5 5L20 7"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    sparkles: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/></svg>',
    external: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17L17 7M9 7h8v8"/></svg>',
    trophy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 21h8M12 17v4M7 4h10v6a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 5M17 6h3a3 3 0 0 1-3 5"/></svg>',
    wide: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>',
    compact: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 14h6v6M20 10h-6V4M14 10l7-7M10 14l-7 7"/></svg>',
    bot: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="9" width="16" height="10" rx="3"/><path d="M12 9V5"/><circle cx="12" cy="4" r="1"/><path d="M9 13h.01M15 13h.01M9.5 16.5h5"/></svg>',
    chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8.5 8.5 0 0 1-8.5 8.5c-1.4 0-2.7-.3-3.9-.9L3 21l1.4-5.1A8.5 8.5 0 1 1 21 12z"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M16.5 16.5L21 21"/></svg>',
    folder: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>',
    bolt: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 2L4.5 13.5H11L10 22l8.5-11.5H12z"/></svg>'
  };

  const RP_LINKS = {
    web: 'https://mohsen-niksirat.github.io/Repodest/',
    telegram: 'https://t.me/mohsenniksirat',
    github: 'https://github.com/mohsen-niksirat'
  };

  const CODE_EXT = new Set(['js', 'ts', 'jsx', 'tsx', 'mjs', 'cjs', 'py', 'pyw', 'go', 'rs', 'java', 'kt', 'kts', 'cs', 'c', 'h', 'cpp', 'cc', 'cxx', 'hpp', 'rb', 'php', 'swift', 'dart', 'scala', 'vue', 'svelte', 'astro', 'sql', 'sh', 'bash', 'zsh', 'ps1', 'lua', 'r', 'ex', 'exs', 'hs', 'elm', 'clj']);

  const CHECK_KEYS = ['checkDescription', 'checkTopics', 'checkLicense', 'checkReadme', 'checkGitignore', 'checkCI', 'checkTests', 'checkDocs', 'checkContributing', 'checkActive'];

  /* =============== state =============== */
  const S = {
    owner: null, repo: null, key: null, ref: null, subpath: null,
    data: null, loading: false, error: null,
    activity: null, activityLoading: false, activityError: null,
    sel: new Set(), treeRoot: null, expanded: new Set(), limits: new Map(), search: '', treeFilter: 'all',
    digestParts: null, partIdx: 0, digestStats: null, digestStale: false,
    tab: 'health', open: false,
    pull: null, pullData: null, pullLoading: false, pullError: null, prxFocus: false,
    settings: null, rateShown: false,
    smellScan: null, vulnScan: null, vulnLoading: false, vulnError: null,
    fileMap: null, treeMap: null, selectableCount: 0, generating: false, health: null,
    cmpInput: '', cmpLoading: false, cmpError: null, cmpResult: null,
    recent: [], recentLoaded: false,
    _diagCache: null, _diagEdges: null, _diagTracing: false, diagView: 'svg', drawerWidth: 460,
    licOpen: false, cart: [], cartLoaded: false,
    cmdkOpen: false, cmdkQuery: '', cmdkIdx: 0
  };
  const t = function (key, args) { return RPI18N.t(key, args || {}); };

  /* =============== search result badges =============== */
  function rpIsSearchPage() {
    return location.pathname === '/search' && new URLSearchParams(location.search).get('type') === 'repositories';
  }
  let _searchScanTimer = null;
  let _lastSearchUrl = '';
  const _searchBadges = new Set(); /* repo keys already processed on current search view */
  const _badgeQueue = [];
  let _badgeActive = 0;
  const _BADGE_CONCURRENCY = 3;
  function rpScheduleSearchScan() {
    clearTimeout(_searchScanTimer);
    _searchScanTimer = setTimeout(rpScanSearch, 900);
  }
  function rpScanSearch() {
    if (!rpIsSearchPage()) return;
    const searchUrl = location.pathname + location.search;
    if (searchUrl !== _lastSearchUrl) {
      _lastSearchUrl = searchUrl;
      _searchBadges.clear();
      _badgeQueue.length = 0;
    }
    if (!S.settings || !S.settings.pat) return; /* needs a PAT — full scores require the tree API */
    const links = Array.from(document.querySelectorAll('a[href]')).filter(function (a) {
      if (a.dataset.rpBadge) return false;
      const href = a.getAttribute('href') || '';
      const m = href.match(/^\/([\w.-]+)\/([\w.-]+?)(?:$|[?#])/);
      if (!m || RP_RESERVED.has(m[1].toLowerCase())) return false;
      return !!a.closest('[data-testid="results-list"], ul.repo-list, .search-results, [class*="search-title"]');
    }).slice(0, 12);
    links.forEach(function (a) {
      const m = (a.getAttribute('href') || '').match(/^\/([\w.-]+)\/([\w.-]+?)(?:$|[?#])/);
      if (m) {
        a.dataset.rpBadge = 'queued';
        _badgeQueue.push({ owner: m[1], repo: m[2], anchor: a });
      }
    });
    rpPumpBadges();
  }
  function rpPumpBadges() {
    if (RPApi.rateRemaining === 0) { _badgeQueue.length = 0; return; }
    while (_badgeActive < _BADGE_CONCURRENCY && _badgeQueue.length) {
      if (RPApi.rateRemaining === 0) { _badgeQueue.length = 0; break; }
      const job = _badgeQueue.shift();
      _badgeActive++;
      rpInjectBadge(job.owner, job.repo, job.anchor).then(function () {
        _badgeActive--; rpPumpBadges();
      }, function () {
        _badgeActive--; rpPumpBadges();
      });
    }
  }
  async function rpInjectBadge(owner, repo, anchor) {
    if (RPApi.rateRemaining === 0) return;
    const key = (owner + '/' + repo).toLowerCase();
    if (_searchBadges.has(key)) return;
    _searchBadges.add(key);
    const token = 'p' + Math.random().toString(36).slice(2);
    anchor.dataset.rpBadge = token;
    try {
      const d = await RPApi.fetchScore(owner, repo);
      const paths = (d.tree && d.tree.tree || []).map(function (f) { return f.path; });
      const score = healthCheckPaths(paths, d.meta).score;
      const color = score >= 80 ? '#22c55e' : score >= 60 ? '#eab308' : score >= 40 ? '#f97316' : '#ef4444';
      if (anchor.dataset.rpBadge !== token || !anchor.isConnected) return; /* page changed mid-flight */
      const host = document.createElement('span');
      host.style.display = 'inline-block';
      const shadow = host.attachShadow({ mode: 'open' });
      shadow.innerHTML = '<style>.rp-sb{font:700 11px/1 -apple-system,Segoe UI,sans-serif;color:#fff;background:' + color +
        ';border-radius:4px;padding:3px 6px;margin-inline-start:6px;vertical-align:middle;display:inline-block}' +
        '.rp-sb:hover{filter:brightness(1.15)}</style>' +
        '<span class="rp-sb" title="' + esc(RPI18N.t('badgeTitle')) + '">RP ' + score + '</span>';;
      anchor.appendChild(host);
    } catch (e) {
      if (e && e.code === 'RATE_LIMIT') _badgeQueue.length = 0;
      /* private / rate-limited / gone — skip silently */
    }
  }

  /* =============== repo-page detection =============== */
  function rpDecodeSeg(s) {
    try { return decodeURIComponent(s); } catch (e) { return s; }
  }
  function rpParseRepo() {
    const m = location.pathname.match(/^\/([\w.-]+)\/([\w.-]+?)(?:\.git)?(?:$|\/(.*))/);
    if (!m) return null;
    if (RP_RESERVED.has(m[1].toLowerCase())) return null;
    const rest = m[3] || '';
    const pm = rest.match(/^pull\/(\d+)(?:$|\/)/);
    let ref = null, subpath = null;
    const tm = rest.match(/^(tree|blob)\/([^/]+)(?:\/(.*))?$/);
    if (tm) {
      ref = rpDecodeSeg(tm[2]);
      if (tm[1] === 'tree' && tm[3]) {
        subpath = tm[3].split('/').filter(Boolean).map(rpDecodeSeg).join('/');
      } else if (tm[1] === 'blob' && tm[3]) {
        const segs = tm[3].split('/').filter(Boolean).map(rpDecodeSeg);
        if (segs.length > 1) subpath = segs.slice(0, -1).join('/');
      }
    }
    return { owner: m[1], repo: m[2], pull: pm ? parseInt(pm[1], 10) : null, ref: ref, subpath: subpath };
  }

  let _routeTimer = null;
  let _lastHref = location.href;
  function rpRouteDebounced() {
    clearTimeout(_routeTimer);
    _routeTimer = setTimeout(function () {
      _lastHref = location.href;
      rpRouteSafe().catch(function () {});
    }, 250);
  }
  function rpRouteOnTitle() {
    if (location.href === _lastHref) return;
    rpRouteDebounced();
  }
  function rpRoute() {
    if (rpIsSearchPage()) { rpScheduleSearchScan(); }
    const r = rpParseRepo();
    const host = rpEls.host;
    if (!r) {
      if (host) host.style.display = 'none';
      _repoReq++; _pullReq++; _actReq++; _vulnReq++; _cmpReq++;
      S.loading = false; S.pullLoading = false; S.activityLoading = false; S.vulnLoading = false; S.cmpLoading = false;
      S.key = null; S.ref = null; S.subpath = null;
      return;
    }
    if (host) host.style.display = '';
    const key = r.owner + '/' + r.repo;
    const pull = r.pull || null;
    const ref = r.ref || null;
    const subpath = r.subpath || null;
    if (key.toLowerCase() !== (S.key || '').toLowerCase()) {
      _repoReq++; _pullReq++; _actReq++; _vulnReq++; _cmpReq++;
      S.owner = r.owner; S.repo = r.repo; S.key = key; S.ref = ref; S.subpath = subpath;
      S.data = null; S.loading = false; S.error = null;
      S.activity = null; S.activityLoading = false; S.activityError = null;
      S.sel.clear(); S.expanded.clear(); S.limits.clear(); S.search = ''; S.treeFilter = 'all';
      S.digestParts = null; S.digestStats = null; S.digestStale = false; S.smellScan = null;
      S.health = null; S.fileMap = null; S.treeMap = null; S.selectableCount = 0; S._diagCache = null; S._diagEdges = null; S._diagTracing = false; S.licOpen = false;
      S.pull = pull; S.pullData = null; S.pullLoading = false; S.pullError = null;
      S.vulnScan = null; S.vulnLoading = false; S.vulnError = null;
      S.cmpInput = ''; S.cmpLoading = false; S.cmpError = null; S.cmpResult = null;
      S.prxFocus = !!pull;
      if (S.pull) S.tab = 'prx'; else if (S.tab === 'prx') S.tab = 'health';
      rpRenderChrome();
      if (S.open) { rpRenderTabBody(); rpLoadRepo(); if (S.pull) rpLoadPull(); }
    } else {
      let needRepoReload = false;
      if (ref !== S.ref) {
        S.ref = ref;
        S.subpath = subpath;
        S._diagCache = null; S._diagEdges = null; S._diagTracing = false;
        if (S.data && ref && S.data.branch !== ref) needRepoReload = true;
      } else if (subpath !== S.subpath) {
        S.subpath = subpath;
        if (S.open && S.tab === 'digest') rpRenderTabBody();
      }
      if (pull !== S.pull) {
        _pullReq++;
        S.pull = pull; S.pullData = null; S.pullLoading = false; S.pullError = null;
        S.prxFocus = !!pull;
        if (pull) S.tab = 'prx'; else if (S.tab === 'prx') S.tab = 'health';
        rpRenderChrome();
        if (S.open) { rpRenderTabBody(); if (pull) rpLoadPull(); }
      } else if (needRepoReload && S.open) {
        rpLoadRepo();
      }
      if (S.pull && S.pullData && /\/pull\/\d+\/files/.test(location.pathname)) {
        setTimeout(rpAnnotatePrFiles, 350);
      }
    }
  }

  /* =============== theme & language =============== */
  function rpDetectTheme() {
    if (S.settings && (S.settings.theme === 'dark' || S.settings.theme === 'dark-dimmed' || S.settings.theme === 'light')) return S.settings.theme;
    const html = document.documentElement;
    const mode = html.getAttribute('data-color-mode');
    const darkTheme = (html.getAttribute('data-dark-theme') || '').toLowerCase();
    if (mode === 'light') return 'light';
    if (mode === 'dark') return darkTheme.indexOf('dimmed') !== -1 ? 'dark-dimmed' : 'dark';
    if (mode === 'auto') {
      const prefersDark = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-color-scheme: dark)').matches;
      if (!prefersDark) return 'light';
      return darkTheme.indexOf('dimmed') !== -1 ? 'dark-dimmed' : 'dark';
    }
    try {
      const bg = getComputedStyle(document.body).backgroundColor || 'rgb(255,255,255)';
      const m = bg.match(/(\d+)[,\s]+(\d+)[,\s]+(\d+)/);
      if (m) {
        const lum = (0.299 * Number(m[1]) + 0.587 * Number(m[2]) + 0.114 * Number(m[3])) / 255;
        if (lum >= 0.5) return 'light';
        return darkTheme.indexOf('dimmed') !== -1 ? 'dark-dimmed' : 'dark';
      }
    } catch (e) {}
    return 'dark';
  }

  /* =============== data loading =============== */
  let _repoReq = 0;
  let _cmpReq = 0;
  let _genReq = 0;
  async function rpLoadRepo(force) {
    if (!S.key) return;
    const req = ++_repoReq;
    S.loading = true; S.error = null;
    if (force) { S._diagCache = null; S._diagEdges = null; }
    rpRender();
    try {
      const data = await RPApi.fetchRepo(S.owner, S.repo, { force: force, ref: S.ref || undefined });
      if (req !== _repoReq) return; /* a newer navigation won */
      S.data = data;
      S.health = null;
      S._diagCache = null;
      if (force) S._diagEdges = null;
      S.treeRoot = rpBuildTree(S.data.tree);
      S.treeMap = rpBuildTreeMap(S.treeRoot, new Map());
      S.fileMap = new Map(((S.data.tree && S.data.tree.tree) || []).map(function (f) { return [f.path, f]; }));
      S.selectableCount = ((S.data.tree && S.data.tree.tree) || []).reduce(function (n, f) { return n + (RPDigest.isSelectable(f) ? 1 : 0); }, 0);
      rpRecomputeSelCounts();
      S.loading = false;
      rpRecordRecent();
      rpRender();
    } catch (e) {
      if (req !== _repoReq) return;
      S.loading = false;
      S.error = (e && e.code) ? e.code : 'UNKNOWN';
      rpRender();
    }
  }

  let _pullReq = 0;
  async function rpLoadPull(force) {
    if (!S.pull || (S.pullLoading && !force)) return;
    const req = ++_pullReq;
    S.pullLoading = true; S.pullError = null;
    rpRenderScorebar();
    rpRenderTabBody();
    try {
      const data = await RPApi.fetchPull(S.owner, S.repo, S.pull, { force: force });
      if (req !== _pullReq) return;
      S.pullData = data;
      S.pullLoading = false;
      rpRenderScorebar();
      rpRenderTabBody();
      if (/\/pull\/\d+\/files/.test(location.pathname)) setTimeout(rpAnnotatePrFiles, 250);
    } catch (e) {
      if (req !== _pullReq) return;
      S.pullLoading = false;
      S.pullError = (e && e.code) || 'UNKNOWN';
      rpRenderScorebar();
      rpRenderTabBody();
    }
  }

  let _actReq = 0;
  async function rpLoadActivity(force) {
    if (!S.key || (S.activityLoading && !force)) return;
    const req = ++_actReq;
    S.activityLoading = true; S.activityError = null;
    rpRenderTabBody();
    try {
      const data = await RPApi.fetchActivity(S.owner, S.repo, { force: force });
      if (req !== _actReq) return;
      S.activity = data;
      S.activityLoading = false;
      rpRenderTabBody();
    } catch (e) {
      if (req !== _actReq) return;
      S.activityLoading = false;
      S.activityError = (e && e.code) || 'UNKNOWN';
      rpRenderTabBody();
    }
  }

  /* =============== tree building =============== */
  function rpBuildTree(tree) {
    const root = { name: '', path: '', dirs: new Map(), files: [] };
    if (!tree || !tree.tree) return root;
    for (const f of tree.tree) {
      if (f.type !== 'blob') continue;
      const parts = f.path.split('/');
      let node = root;
      for (let i = 0; i < parts.length - 1; i++) {
        if (!node.dirs.has(parts[i])) {
          const p = node.path ? node.path + '/' + parts[i] : parts[i];
          node.dirs.set(parts[i], { name: parts[i], path: p, dirs: new Map(), files: [] });
        }
        node = node.dirs.get(parts[i]);
      }
      node.files.push(f);
    }
    rpIndexTree(root, null);
    return root;
  }
  function rpDirFiles(node, out) {
    if (!out && node._all) return node._all;
    out = out || [];
    for (const f of node.files) out.push(f);
    node.dirs.forEach(function (d) { rpDirFiles(d, out); });
    return out;
  }
  /* Pre-compute every directory's file list and sorted children once,
     using iterative pushes to avoid call-stack limits on giant repos. */
  function rpIndexTree(node, parent) {
    node._parent = parent || null;
    node._sortedDirs = Array.from(node.dirs.values()).sort(function (a, b) { return a.name.localeCompare(b.name); });
    node._sortedFiles = node.files.slice().sort(function (a, b) { return a.path.split('/').pop().localeCompare(b.path.split('/').pop()); });
    const all = [];
    for (let i = 0; i < node._sortedDirs.length; i++) {
      const sub = rpIndexTree(node._sortedDirs[i], node);
      for (let j = 0; j < sub.length; j++) all.push(sub[j]);
    }
    for (let i = 0; i < node._sortedFiles.length; i++) {
      const f = node._sortedFiles[i];
      f._dir = node;
      all.push(f);
    }
    node._all = all;
    node._sel = all.filter(function (f) { return RPDigest.isSelectable(f); });
    node._selCount = 0;
    return all;
  }
  function rpBuildTreeMap(node, map) {
    map.set(node.path, node);
    node.dirs.forEach(function (d) { rpBuildTreeMap(d, map); });
    return map;
  }

  /* =============== shadow DOM mount & drawer resize =============== */
  let rpEls = {};
  function rpLoadDrawerWidth() {
    try {
      const w = parseInt(localStorage.getItem('rp_drawer_w') || '460', 10);
      if (w >= 380 && w <= 680) S.drawerWidth = w;
    } catch (e) {}
  }
  function rpSaveDrawerWidth(w) {
    S.drawerWidth = Math.max(380, Math.min(680, Math.round(w)));
    if (rpEls.root) rpEls.root.style.setProperty('--drawer-w', S.drawerWidth + 'px');
    try { localStorage.setItem('rp_drawer_w', String(S.drawerWidth)); } catch (e) {}
    const wideBtn = rpEls.root && rpEls.root.querySelector('[data-action="wide"]');
    if (wideBtn) {
      const isWide = S.drawerWidth >= 560;
      const lbl = t(isWide ? 'drawerCompact' : 'drawerWide');
      wideBtn.innerHTML = isWide ? RP_ICONS.compact : RP_ICONS.wide;
      wideBtn.title = lbl;
      wideBtn.setAttribute('aria-label', lbl);
    }
  }
  function rpMount() {
    if (document.getElementById('repodest-ext-host')) return;
    rpLoadDrawerWidth();
    const host = document.createElement('div');
    host.id = 'repodest-ext-host';
    const shadow = host.attachShadow({ mode: 'open' });
    const style = document.createElement('style');
    style.textContent = RP_CSS;
    shadow.appendChild(style);
    const root = document.createElement('div');
    root.className = 'rp-root';
    root.setAttribute('data-theme', 'dark');
    root.style.setProperty('--drawer-w', S.drawerWidth + 'px');
    const isWide = S.drawerWidth >= 560;
    const wideLbl = t(isWide ? 'drawerCompact' : 'drawerWide');
    root.innerHTML =
      '<button class="rp-fab" data-action="toggle" aria-expanded="false" title="' + esc(t('open')) + '" aria-label="' + esc(t('open')) + '">' + RP_ICONS.logo + '</button>' +
      '<aside class="rp-panel" id="rpPanel" role="dialog" aria-hidden="true" aria-label="' + esc(t('extName')) + '" tabindex="-1">' +
      '  <div class="rp-resizer" id="rpResizer" aria-hidden="true"></div>' +
      '  <header class="rp-head">' +
      '    <div class="rp-brand"><span class="rp-logo">' + RP_ICONS.logo + '</span><span>Repodest</span><span class="rp-reponame" id="rpRepoName"></span></div>' +
      '    <button class="rp-iconbtn" data-action="cmdk" title="' + esc(t('cmdkShortcut')) + '" aria-label="' + esc(t('cmdkShortcut')) + '">' + RP_ICONS.search + '</button>' +
      '    <button class="rp-iconbtn" data-action="wide" title="' + esc(wideLbl) + '" aria-label="' + esc(wideLbl) + '">' + (isWide ? RP_ICONS.compact : RP_ICONS.wide) + '</button>' +
      '    <button class="rp-iconbtn" data-action="refresh" title="' + esc(t('refresh')) + '" aria-label="' + esc(t('refresh')) + '">' + RP_ICONS.refresh + '</button>' +
      '    <button class="rp-iconbtn" data-action="settings" title="' + esc(t('settings')) + '" aria-label="' + esc(t('settings')) + '">' + RP_ICONS.gear + '</button>' +
      '    <button class="rp-iconbtn" data-action="toggle" title="' + esc(t('close')) + '" aria-label="' + esc(t('close')) + '">' + RP_ICONS.close + '</button>' +
      '  </header>' +
      '  <div id="rpScorebar"></div>' +
      '  <nav class="rp-tabs" id="rpTabs" role="tablist" aria-label="' + esc(t('extName')) + '"></nav>' +
      '  <div class="rp-body" id="rpBody" role="region"></div>' +
      '  <footer class="rp-foot">' +
      '    <span class="rp-rate" id="rpRate" style="display:none"><span class="dot"></span><span class="rp-rateval"></span></span>' +
      '    <span style="opacity:.7">' + esc(t('noTracking')) + '</span>' +
      '    <span class="rp-links">' +
      '      <a href="' + RP_LINKS.web + '" target="_blank" rel="noopener noreferrer" title="' + esc(t('webVersion')) + '" aria-label="' + esc(t('webVersion')) + '">' + RP_ICONS.globe + '</a>' +
      '      <a href="' + RP_LINKS.telegram + '" target="_blank" rel="noopener noreferrer" title="' + esc(t('telegram')) + '" aria-label="' + esc(t('telegram')) + '">' + RP_ICONS.telegram + '</a>' +
      '      <a href="' + RP_LINKS.github + '" target="_blank" rel="noopener noreferrer" title="' + esc(t('github')) + '" aria-label="' + esc(t('github')) + '">' + RP_ICONS.github + '</a>' +
      '    </span>' +
      '  </footer>' +
      '</aside>' +
      '<div class="rp-cmdk-backdrop" id="rpCmdk" data-action="cmdkclose" hidden>' +
      '  <div class="rp-cmdk" role="dialog" aria-label="' + esc(t('cmdkTitle')) + '">' +
      '    <div class="rp-cmdk-head">' + RP_ICONS.search + '<input id="rpCmdkInput" type="text" placeholder="' + esc(t('cmdkPlaceholder')) + '" autocomplete="off" spellcheck="false"></div>' +
      '    <div class="rp-cmdk-list" id="rpCmdkList"></div>' +
      '  </div>' +
      '</div>' +
      '<div class="rp-toast" id="rpToast" role="status" aria-live="polite"></div>';
    shadow.appendChild(root);
    document.documentElement.appendChild(host);

    rpEls = {
      host: host, shadow: shadow, root: root,
      fab: root.querySelector('.rp-fab'),
      panel: root.querySelector('#rpPanel'),
      resizer: root.querySelector('#rpResizer'),
      repoName: root.querySelector('#rpRepoName'),
      scorebar: root.querySelector('#rpScorebar'),
      tabs: root.querySelector('#rpTabs'),
      body: root.querySelector('#rpBody'),
      rate: root.querySelector('#rpRate'),
      rateVal: root.querySelector('.rp-rateval'),
      cmdk: root.querySelector('#rpCmdk'),
      cmdkInput: root.querySelector('#rpCmdkInput'),
      cmdkList: root.querySelector('#rpCmdkList'),
      toast: root.querySelector('#rpToast')
    };
    rpEls.panel.inert = true; /* closed panel stays out of the tab order */

    if (rpEls.resizer) {
      rpEls.resizer.addEventListener('mousedown', function (e) {
        if (e.button !== 0) return;
        e.preventDefault();
        const startX = e.clientX;
        const startW = rpEls.panel.getBoundingClientRect().width;
        const rtl = RPI18N.isRTL();
        rpEls.panel.classList.add('rp-resizing');
        function onMove(ev) {
          const dx = rtl ? (ev.clientX - startX) : (startX - ev.clientX);
          const next = Math.max(380, Math.min(680, startW + dx));
          rpEls.root.style.setProperty('--drawer-w', Math.round(next) + 'px');
        }
        function onUp() {
          rpEls.panel.classList.remove('rp-resizing');
          document.removeEventListener('mousemove', onMove);
          document.removeEventListener('mouseup', onUp);
          rpSaveDrawerWidth(rpEls.panel.getBoundingClientRect().width);
        }
        document.addEventListener('mousemove', onMove);
        document.addEventListener('mouseup', onUp);
      });
    }

    shadow.addEventListener('click', rpClick);
    shadow.addEventListener('change', rpChange);
    shadow.addEventListener('input', rpInput);
    shadow.addEventListener('keydown', rpTabKeys);
    document.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'k' && S.open) {
        e.preventDefault();
        rpToggleCmdk(!S.cmdkOpen);
        return;
      }
      if (e.key === 'Escape') {
        if (S.cmdkOpen) { e.preventDefault(); rpToggleCmdk(false); }
        else if (S.open) rpToggle(false);
      }
    });
    RPApi.onRate(rpUpdateRate);
  }

  /* arrow-key navigation between tabs (RTL-aware) + Enter/Space on folder carets + Cmdk */
  function rpTabKeys(e) {
    if (S.cmdkOpen) {
      const items = rpCmdkFiltered();
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        S.cmdkIdx = items.length ? (S.cmdkIdx + 1) % items.length : 0;
        rpRenderCmdkList();
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        S.cmdkIdx = items.length ? (S.cmdkIdx - 1 + items.length) % items.length : 0;
        rpRenderCmdkList();
        return;
      }
      if (e.key === 'Enter') {
        e.preventDefault();
        const chosen = items[S.cmdkIdx];
        if (chosen) { rpToggleCmdk(false); chosen.run(); }
        return;
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        rpToggleCmdk(false);
        return;
      }
    }
    if (e.key === 'Enter' && e.target && e.target.id === 'rpCmpInput') { e.preventDefault(); rpCompareRun(); return; }
    if ((e.key === 'Enter' || e.key === ' ') && e.target && e.target.dataset && e.target.dataset.action === 'exp') {
      e.preventDefault();
      e.target.click();
      return;
    }
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    const tab = e.target.closest ? e.target.closest('.rp-tab') : null;
    if (!tab) return;
    const tabs = Array.from(rpEls.tabs.querySelectorAll('.rp-tab'));
    const i = tabs.indexOf(tab);
    if (i < 0) return;
    const rtl = RPI18N.isRTL();
    const dir = e.key === 'ArrowRight' ? (rtl ? -1 : 1) : (rtl ? 1 : -1);
    const next = tabs[(i + dir + tabs.length) % tabs.length];
    if (next) { next.focus(); next.click(); }
    e.preventDefault();
  }

  function rpApplyDirTheme() {
    rpEls.root.setAttribute('data-theme', rpDetectTheme());
    rpEls.root.setAttribute('dir', RPI18N.isRTL() ? 'rtl' : 'ltr');
  }

  /* =============== render: chrome (header/scorebar/footer) =============== */
  function rpRenderChrome() {
    if (!rpEls.panel) return;
    rpApplyDirTheme();
    rpEls.repoName.textContent = S.key || '';
    rpEls.tabs.innerHTML = rpTabsHtml();
    rpRenderScorebar();
  }

  function rpTabsHtml() {
    const tabs = [
      ['health', t('tabHealth'), RP_ICONS.health],
      ['digest', t('tabDigest'), RP_ICONS.digest],
      ['diagram', t('tabDiagram'), RP_ICONS.diagram]
    ];
    if (S.pull) tabs.push(['prx', t('prTab'), RP_ICONS.prx]);
    tabs.push(['activity', t('tabActivity'), RP_ICONS.activity]);
    tabs.push(['compare', t('compareTab'), RP_ICONS.compare]);
    return tabs.map(function (tb) {
      const sel = S.tab === tb[0];
      return '<button class="rp-tab' + (sel ? ' rp-active' : '') + '" role="tab" aria-selected="' + sel + '" tabindex="' + (sel ? '0' : '-1') + '" data-action="tab" data-tab="' + tb[0] + '">' + tb[2] + '<span>' + esc(tb[1]) + '</span></button>';
    }).join('');
  }

  function rpScoreColor(score) {
    return score >= 80 ? 'var(--green)' : score >= 60 ? 'var(--yellow)' : score >= 40 ? 'var(--orange)' : 'var(--red)';
  }
  function rpScoreVerdict(score) {
    return score >= 80 ? t('excellent') : score >= 60 ? t('decent') : score >= 40 ? t('needsLove') : t('needsCare');
  }

  function rpHealth() {
    if (S.health) return S.health;
    if (!S.data || !S.data.meta) return null;
    const paths = (S.data.tree && S.data.tree.tree || []).map(function (f) { return f.path; });
    S.health = healthCheckPaths(paths, S.data.meta);
    return S.health;
  }

  function rpRenderScorebar() {
    if (!rpEls.scorebar) return;
    if (S.pull) { rpRenderPRScorebar(); return; }
    if (S.loading || !S.data) { rpEls.scorebar.innerHTML = ''; rpEls.scorebar.style.display = 'none'; return; }
    const h = rpHealth();
    if (!h) { rpEls.scorebar.style.display = 'none'; return; }
    const score = h.score, color = rpScoreColor(score);
    const C = 163.36, off = C - (C * score / 100);
    rpEls.scorebar.style.display = '';
    rpEls.scorebar.innerHTML =
      '<div class="rp-scorebar">' +
      '  <div class="rp-ring">' +
      '    <svg width="64" height="64" viewBox="0 0 64 64" aria-hidden="true">' +
      '      <circle cx="32" cy="32" r="26" fill="none" stroke="var(--bg3)" stroke-width="6"/>' +
      '      <circle cx="32" cy="32" r="26" fill="none" stroke="' + color + '" stroke-width="6" stroke-linecap="round" stroke-dasharray="' + C + '" stroke-dashoffset="' + off + '"/>' +
      '    </svg>' +
      '    <div class="rp-ringnum" style="color:' + color + '">' + score + '</div>' +
      '  </div>' +
      '  <div class="rp-scoremeta">' +
      '    <div class="rp-verdict" style="color:' + color + '">' + esc(rpScoreVerdict(score)) + '</div>' +
      '    <div class="rp-scoresub">' +
      '      <span class="rp-chip"><span class="dot"></span>' + esc(t('healthScore')) + '</span>' +
      '      <span class="rp-chip">' + (S.data._cached ? esc(t('cached')) : esc(t('refreshed'))) + '</span>' +
      '      <span class="rp-chip">' + esc(S.data.branch) + '</span>' +
      '    </div>' +
      '  </div>' +
      '</div>';
  }

  function rpAnalyzePull() {
    const d = S.pullData;
    if (!d) return null;
    const an = analyzePR(d.pr, d.files);
    an.truncated = !!d.truncated; /* our 300-file cap, not core's 100 */
    if (an.truncated && d.pr) {
      /* totals for the whole PR, not just the 300 fetched files */
      if (typeof d.pr.additions === 'number') an.totals.add = d.pr.additions;
      if (typeof d.pr.deletions === 'number') an.totals.del = d.pr.deletions;
      an.totals.changes = an.totals.add + an.totals.del;
    }
    return an;
  }

  function rpRenderPRScorebar() {
    if (S.pullLoading || !S.pullData) { rpEls.scorebar.innerHTML = ''; rpEls.scorebar.style.display = 'none'; return; }
    const an = rpAnalyzePull();
    const color = an.verdict === 'low' ? 'var(--green)' : an.verdict === 'medium' ? 'var(--yellow)' : 'var(--red)';
    const verdict = an.verdict === 'low' ? t('prLow') : an.verdict === 'medium' ? t('prMedium') : t('prHigh');
    const C = 163.36, off = C - (C * an.riskScore / 10);
    rpEls.scorebar.style.display = '';
    rpEls.scorebar.innerHTML =
      '<div class="rp-scorebar">' +
      '  <div class="rp-ring">' +
      '    <svg width="64" height="64" viewBox="0 0 64 64" aria-hidden="true">' +
      '      <circle cx="32" cy="32" r="26" fill="none" stroke="var(--bg3)" stroke-width="6"/>' +
      '      <circle cx="32" cy="32" r="26" fill="none" stroke="' + color + '" stroke-width="6" stroke-linecap="round" stroke-dasharray="' + C + '" stroke-dashoffset="' + off + '"/>' +
      '    </svg>' +
      '    <div class="rp-ringnum" style="color:' + color + '">' + an.riskScore + '</div>' +
      '  </div>' +
      '  <div class="rp-scoremeta">' +
      '    <div class="rp-verdict" style="color:' + color + '">' + esc(verdict) + '</div>' +
      '    <div class="rp-scoresub">' +
      '      <span class="rp-chip">#' + S.pull + '</span>' +
      '      <span class="rp-chip">+' + fmt(an.totals.add) + ' / \u2212' + fmt(an.totals.del) + '</span>' +
      '      <span class="rp-chip">' + (S.pullData._cached ? esc(t('cached')) : esc(t('refreshed'))) + '</span>' +
      '    </div>' +
      '  </div>' +
      '</div>';
  }

  /* =============== render: tabs =============== */
  function rpRender() {
    if (!rpEls.panel) return;
    rpRenderChrome();
    rpRenderTabBody();
  }

  function rpSkeletonHtml(kind) {
    if (kind === 'activity') {
      return '<div class="rp-skel-wrap" role="status" aria-live="polite" aria-busy="true" aria-label="' + esc(t('loading')) + '">' +
        '<div class="rp-skel h-lg"></div>' +
        '<div class="rp-skel h-row"></div><div class="rp-skel h-row"></div><div class="rp-skel h-row"></div>' +
        '<div class="rp-skel h-md"></div><div class="rp-skel h-md"></div></div>';
    }
    return '<div class="rp-skel-wrap" role="status" aria-live="polite" aria-busy="true" aria-label="' + esc(t('loading')) + '">' +
      '<div class="rp-skel h-lg"></div>' +
      '<div class="rp-skel-grid">' +
      '<div class="rp-skel h-md"></div><div class="rp-skel h-md"></div>' +
      '<div class="rp-skel h-md"></div><div class="rp-skel h-md"></div>' +
      '<div class="rp-skel h-md"></div><div class="rp-skel h-md"></div>' +
      '</div>' +
      '<div class="rp-skel h-lg"></div></div>';
  }

  function rpRenderTabBody() {
    if (!rpEls.body) return;
    /* PR X-Ray is independent of the repo bundle: show it even while
       repo metadata is loading or if that request failed. */
    if (S.tab === 'prx') {
      if (S.pullError) { rpEls.body.innerHTML = rpErrorHtml(S.pullError, 'reloadpr'); return; }
      if (!S.pullData) {
        if (!S.pullLoading && S.pull) rpLoadPull();
        rpEls.body.innerHTML = rpSkeletonHtml('prx');
        return;
      }
      rpEls.body.innerHTML = rpPRHtml();
      return;
    }
    if (S.loading) {
      rpEls.body.innerHTML = rpSkeletonHtml('health');
      return;
    }
    if (S.error) { rpEls.body.innerHTML = rpErrorHtml(S.error); return; }
    if (!S.data) {
      rpEls.body.innerHTML = '<div class="rp-empty-box">' + RP_ICONS.logo + '<div>' + esc(t('tagline')) + '</div></div>';
      return;
    }
    if (S.tab === 'health') { rpEls.body.innerHTML = rpHealthHtml(); if (!S.recentLoaded) rpLoadRecent(); }
    else if (S.tab === 'digest') { rpEls.body.innerHTML = rpDigestHtml(); rpSyncDirChecks(); if (!S.cartLoaded) rpLoadCart(); }
    else if (S.tab === 'diagram') rpEls.body.innerHTML = rpDiagramHtml();
    else if (S.tab === 'activity') { rpEls.body.innerHTML = rpActivityHtml(); if (!S.activity && !S.activityError) rpLoadActivity(); }
    else if (S.tab === 'compare') rpEls.body.innerHTML = rpCompareHtml();
  }

  function rpErrorHtml(code, retryAction) {
    let msg, extra = '';
    if (code === 'NOT_FOUND') msg = t('notFound');
    else if (code === 'RATE_LIMIT') {
      msg = t('rateLimited');
      extra = '<button class="rp-btn rp-ghost rp-sm" data-action="settings">' + RP_ICONS.gear + '<span>' + esc(t('openSettings')) + '</span></button>';
    } else msg = t('networkError');
    return '<div class="rp-err" role="alert">' +
      '<span class="rp-err-ico">' + RP_ICONS.alert + '</span>' +
      '<div class="rp-err-body"><b>' + esc(t('error')) + '</b><div>' + esc(msg) + '</div>' +
      '<div class="rp-err-actions">' + extra +
      '<button class="rp-btn rp-sm" data-action="' + esc(retryAction || 'reload') + '">' + RP_ICONS.refresh + '<span>' + esc(t('retry')) + '</span></button>' +
      '</div></div></div>';
  }

  /* ---------- health tab ---------- */
  function rpHealthHtml() {
    const m = S.data.meta, h = rpHealth();
    const checks = h.items.map(function (c, i) {
      return '<div class="rp-check ' + (c.ok ? 'ok' : 'bad') + '"><span class="rp-ico">' + (c.ok ? RP_ICONS.check : RP_ICONS.x) + '</span><span>' + esc(t(CHECK_KEYS[i])) + '</span><span class="rp-w">+' + c.w + '</span></div>';
    }).join('');

    const spdxId = m.license && (m.license.spdx_id || m.license.key);
    const spdxInfo = spdxId && RepodestCore.SPDX_MAP && RepodestCore.SPDX_MAP[spdxId];
    const facts = [
      { k: t('stars'), v: fmt(m.stargazers_count) },
      { k: t('forks'), v: fmt(m.forks_count) },
      { k: t('openIssues'), v: fmt(m.open_issues_count) },
      { k: t('license'), v: spdxId ? esc(spdxId) : t('noLicense'), isLic: !!spdxInfo },
      { k: t('lastPush'), v: esc(RPI18N.timeAgo(m.pushed_at)) },
      { k: t('size'), v: fmtSize((m.size || 0) * 1024) }
    ].map(function (f) {
      if (f.isLic) {
        return '<button type="button" class="rp-fact rp-fact-btn" data-action="lictoggle" aria-expanded="' + (S.licOpen ? 'true' : 'false') + '"><div class="v">' + f.v + '</div><div class="k">' + esc(f.k) + ' ▾</div></button>';
      }
      return '<div class="rp-fact"><div class="v">' + f.v + '</div><div class="k">' + esc(f.k) + '</div></div>';
    }).join('');

    let licPop = '';
    if (S.licOpen && spdxInfo) {
      const grp = function (title, arr, cls) {
        if (!arr || !arr.length) return '';
        return '<div class="rp-lic-group"><div class="rp-lic-group-title">' + esc(title) + '</div><div class="rp-lic-tags">' +
          arr.map(function (item) { return '<span class="rp-lic-tag ' + cls + '">' + esc(item) + '</span>'; }).join('') +
          '</div></div>';
      };
      licPop = '<div class="rp-lic-pop">' +
        '<div class="rp-lic-pop-head"><span>' + esc(spdxInfo.name) + '</span><button type="button" class="rp-tokdel" data-action="lictoggle" aria-label="' + esc(t('close')) + '">' + RP_ICONS.x + '</button></div>' +
        grp(t('licPerms'), spdxInfo.perms, 'ok') +
        grp(t('licConds'), spdxInfo.conds, 'warn') +
        grp(t('licLims'), spdxInfo.lims, 'bad') +
        '</div>';
    }

    let langsHtml = '';
    const langs = Object.entries(S.data.langs || {}).sort(function (a, b) { return b[1] - a[1]; });
    if (langs.length) {
      const total = langs.reduce(function (a, c) { return a + c[1]; }, 0) || 1;
      const bar = langs.slice(0, 10).map(function (l) {
        return '<i style="width:' + (l[1] / total * 100).toFixed(2) + '%;background:' + langColor(l[0]) + '" title="' + esc(l[0]) + '"></i>';
      }).join('');
      const rows = langs.slice(0, 6).map(function (l) {
        return '<div class="rp-langrow"><span class="swatch" style="background:' + langColor(l[0]) + '"></span><span class="nm">' + esc(l[0]) + '</span><span class="pc">' + (l[1] / total * 100).toFixed(1) + '%</span></div>';
      }).join('');
      langsHtml = '<div class="rp-sec"><div class="rp-sec-title">' + esc(t('languages')) + '</div><div class="rp-langbar">' + bar + '</div>' + rows + '</div>';
    }

    let topicsHtml = '';
    if (m.topics && m.topics.length) {
      topicsHtml = '<div class="rp-sec"><div class="rp-sec-title">' + esc(t('topics')) + '</div><div class="rp-topics">' +
        m.topics.slice(0, 12).map(function (tp) { return '<span class="rp-topic">' + esc(tp) + '</span>'; }).join('') + '</div></div>';
    }

    let descHtml = '';
    if (m.description) descHtml = '<div class="rp-sec"><div style="font-size:12.5px;color:var(--text2)">' + esc(m.description) + '</div></div>';

    const treeNote = (S.data.tree && S.data.tree.truncated)
      ? '<div class="rp-sec"><div class="rp-check bad"><span class="rp-ico">' + RP_ICONS.alert + '</span><span>' + esc(t('treeTruncatedShort')) + '</span></div></div>'
      : '';

    const reportBtn = '<div class="rp-sec"><button class="rp-btn rp-ghost rp-sm" data-action="report">' + RP_ICONS.copy + '<span>' + esc(t('reportCopy')) + '</span></button></div>';
    return descHtml + treeNote + reportBtn +
      '<div class="rp-sec"><div class="rp-sec-title">' + esc(t('checks')) + '</div><div class="rp-checks">' + checks + '</div></div>' +
      '<div class="rp-sec"><div class="rp-sec-title">' + esc(t('repoFacts')) + '</div><div class="rp-facts">' + facts + '</div>' + licPop + '</div>' +
      langsHtml + topicsHtml + rpHygieneHtml() + rpVulnHtml() + rpRecentHtml();
  }

  function rpHygieneHtml() {
    const paths = ((S.data && S.data.tree && S.data.tree.tree) || []).map(function (f) { return f.path; });
    const hy = RepodestCore.securityHygieneScan(paths);
    const scColor = hy.score >= 80 ? 'var(--green)' : hy.score >= 50 ? 'var(--yellow)' : 'var(--red)';
    const rows = hy.checks.map(function (c) {
      const cls = c.found ? (c.type === 'safe' ? 'ok' : c.type === 'warn' ? 'warn' : 'bad') : (c.type === 'safe' ? 'warn' : 'ok');
      const ico = cls === 'ok' ? RP_ICONS.check : cls === 'warn' ? RP_ICONS.alert : RP_ICONS.x;
      return '<div class="rp-check ' + cls + '"><span class="rp-ico">' + ico + '</span><span>' + esc(c.name) + '</span></div>';
    }).join('');
    return '<div class="rp-sec">' +
      '<div class="rp-hygiene-head">' +
      '  <div class="rp-sec-title" style="margin-bottom:0">' + esc(t('hygieneTitle')) + '</div>' +
      '  <span class="rp-hygiene-score" style="color:' + scColor + '">' + hy.score + '/100</span>' +
      '</div>' +
      '<div style="font-size:11px;color:var(--text3);margin-bottom:7px">' + esc(t('hygieneClean', { issues: hy.dangerCount, safe: hy.safeCount, total: hy.totalSafe })) + '</div>' +
      '<div class="rp-checks">' + rows + '</div></div>';
  }

  /* ---------- security / vulnerability scan (OSV.dev) ---------- */
  let _vulnReq = 0;
  async function rpLoadVulns() {
    if (!S.data || S.vulnLoading) return;
    const req = ++_vulnReq;
    S.vulnLoading = true; S.vulnError = null;
    rpRenderTabBody();
    try {
      const scan = await RPApi.scanVulns(S.owner, S.repo, S.data.branch, S.data.tree);
      if (req !== _vulnReq) return;
      S.vulnScan = scan;
      S.vulnLoading = false;
      rpRenderTabBody();
    } catch (e) {
      if (req !== _vulnReq) return;
      S.vulnLoading = false;
      S.vulnError = true;
      rpRenderTabBody();
    }
  }

  function rpVulnHtml() {
    let inner;
    if (S.vulnLoading) {
      inner = '<div style="font-size:12px;color:var(--text2)">' + esc(t('secScanning')) + '</div>';
    } else if (S.vulnError) {
      inner = '<div class="rp-check bad"><span class="rp-ico">✗</span><span>' + esc(t('secFailed')) + '</span></div>' +
        '<button class="rp-btn rp-ghost rp-sm" data-action="vulnscan" style="margin-top:8px">' + esc(t('secScan')) + '</button>';
    } else if (!S.vulnScan) {
      return '<div class="rp-sec"><div class="rp-sec-title">' + esc(t('secTitle')) + '</div>' +
        '<button class="rp-btn rp-ghost rp-sm" data-action="vulnscan">' + esc(t('secScan')) + '</button>' +
        '<div style="font-size:11px;color:var(--text3);margin-top:6px">' + esc(t('secHint')) + '</div></div>';
    } else if (!S.vulnScan.scanned) {
      inner = '<div style="font-size:12px;color:var(--text2)">' + esc(t('secNoManifests')) + '</div>';
    } else if (!S.vulnScan.vulns.length) {
      inner = '<div class="rp-check ok"><span class="rp-ico">✓</span><span>' + esc(t('secClean', { n: S.vulnScan.scanned })) + '</span></div>';
    } else {
      const rows = S.vulnScan.vulns.map(function (v) {
        const ids = v.ids.slice(0, 4).map(function (id) {
          return '<a href="https://osv.dev/vuln/' + esc(id) + '" target="_blank" rel="noopener noreferrer" style="color:var(--red);text-decoration:none;direction:ltr">' + esc(id) + '</a>';
        }).join(' ');
        const more = v.ids.length > 4 ? ' <span style="color:var(--text3)">+' + (v.ids.length - 4) + '</span>' : '';
        return '<div class="rp-commit"><div class="m" style="direction:ltr;text-align:start"><b>' + esc(v.pkg) + '</b>@' + esc(v.version) + ' <span style="color:var(--text3)">(' + esc(v.eco) + ')</span></div>' +
          '<div class="d">' + ids + more + '</div></div>';
      }).join('');
      inner = '<div class="rp-check bad"><span class="rp-ico">⚠</span><span>' + esc(t('secVulns', { n: S.vulnScan.total, m: S.vulnScan.vulns.length, s: S.vulnScan.scanned })) + '</span></div>' + rows;
    }
    return '<div class="rp-sec"><div class="rp-sec-title">' + esc(t('secTitle')) + '</div>' + inner + '</div>';
  }

  /* ---------- digest tab ---------- */
  function rpDigestHtml() {
    const st = S.settings;
    const presetOpts = ['general', 'review', 'learn', 'migrate', 'docs', 'custom'].map(function (p) {
      return '<option value="' + p + '"' + (st.preset === p ? ' selected' : '') + '>' + esc(t('preset' + p.charAt(0).toUpperCase() + p.slice(1))) + '</option>';
    }).join('');
    const formatOpts = RPDigest.FORMATS.map(function (f) {
      return '<option value="' + f + '"' + (st.format === f ? ' selected' : '') + '>' + f.toUpperCase() + '</option>';
    }).join('');
    const modelOpts = RPDigest.MODELS.map(function (mm) {
      return '<option value="' + mm.id + '"' + (st.model === mm.id ? ' selected' : '') + '>' + esc(mm.label) + '</option>';
    }).join('');
    const tpls = Array.isArray(st.promptTemplates) ? st.promptTemplates : [];
    const tplChips = tpls.map(function (tp, idx) {
      return '<span class="rp-tpl-chip">' +
        '<button type="button" class="rp-tpl-apply" data-action="tplapply" data-idx="' + idx + '">' + esc(tp.name) + '</button>' +
        '<button type="button" class="rp-tpl-del" data-action="tpldel" data-idx="' + idx + '" aria-label="' + esc(t('excludeFile', { path: tp.name })) + '">' + RP_ICONS.x + '</button>' +
        '</span>';
    }).join('');
    const customTask = st.preset === 'custom'
      ? '<textarea class="rp-textarea" id="rpCustomTask" rows="3" style="margin-top:6px" placeholder="' + esc(t('customPlaceholder')) + '">' + esc(st.customTask) + '</textarea>' +
        '<div class="rp-tpl-wrap">' +
        '  <div class="rp-tpl-row">' +
        '    <button type="button" class="rp-btn rp-ghost rp-sm" data-action="tplsave">' + esc(t('tplSave')) + '</button>' +
        tplChips +
        '  </div>' +
        '</div>'
      : '';
    const subpathBar = S.subpath
      ? '<div class="rp-subpath-bar"><span title="' + esc(S.subpath) + '">' + esc(S.subpath) + '</span>' +
        '<button type="button" class="rp-btn rp-sm" data-action="digestfolder">' + RP_ICONS.folder + '<span>' + esc(t('digestFolder', { path: S.subpath.split('/').pop() || S.subpath })) + '</span></button></div>'
      : '';

    return '<div class="rp-sec"><div class="rp-sec-title">' + esc(t('digestTitle')) + '</div>' +
      '<div style="font-size:11.5px;color:var(--text2);margin-bottom:6px">' + esc(t('digestHint')) + '</div></div>' +
      subpathBar +

      '<div class="rp-sec">' +
      '  <label class="rp-label">' + esc(t('goalPresets')) + '</label>' +
      '  <div class="rp-goalrow">' +
      '    <button class="rp-goal" data-action="autofit">' + RP_ICONS.bolt + '<span>' + esc(t('autoFit')) + '</span></button>' +
      '    <button class="rp-goal" data-action="goal" data-goal="bug">' + RP_ICONS.bug + '<span>' + esc(t('goalBug')) + '</span></button>' +
      '    <button class="rp-goal" data-action="goal" data-goal="arch">' + RP_ICONS.arch + '<span>' + esc(t('goalArch')) + '</span></button>' +
      '    <button class="rp-goal" data-action="goal" data-goal="security">' + RP_ICONS.shield + '<span>' + esc(t('goalSecurity')) + '</span></button>' +
      '    <button class="rp-goal" data-action="goal" data-goal="docs">' + RP_ICONS.docs + '<span>' + esc(t('goalDocs')) + '</span></button>' +
      '    <button class="rp-goal" data-action="goal" data-goal="all">' + RP_ICONS.files + '<span>' + esc(t('goalAll')) + '</span></button>' +
      '    <button class="rp-goal" data-action="goal" data-goal="clear">' + RP_ICONS.x + '<span>' + esc(t('goalClear')) + '</span></button>' +
      '  </div>' +
      '</div>' +

      '<div class="rp-sec">' +
      '  <div class="rp-row">' +
      '    <div><label class="rp-label">' + esc(t('preset')) + '</label><select class="rp-select" id="rpPreset">' + presetOpts + '</select></div>' +
      '    <div><label class="rp-label">' + esc(t('format')) + '</label><select class="rp-select" id="rpFormat">' + formatOpts + '</select></div>' +
      '    <div><label class="rp-label">' + esc(t('model')) + '</label><select class="rp-select" id="rpModel">' + modelOpts + '</select></div>' +
      '  </div>' + customTask +
      '  <div class="rp-opts" style="margin-top:8px">' +
      '    <label class="rp-opt"><input type="checkbox" id="rpOptReadme"' + (st.readme ? ' checked' : '') + '>' + esc(t('optReadme')) + '</label>' +
      '    <label class="rp-opt"><input type="checkbox" id="rpOptTree"' + (st.tree ? ' checked' : '') + '>' + esc(t('optTree')) + '</label>' +
      '    <label class="rp-opt"><input type="checkbox" id="rpOptShrink"' + (st.shrink ? ' checked' : '') + '>' + esc(t('optShrink')) + '</label>' +
      '    <label class="rp-opt"><input type="checkbox" id="rpOptSig"' + (st.sigonly ? ' checked' : '') + '>' + esc(t('optSig')) + '</label>' +
      '  </div>' +
      '</div>' +

      rpTreeHtml() +
      rpTokTableHtml() +
      rpCartHtml() +
      rpOutHtml() +
      '<div class="rp-digest-dock">' +
      rpSelMetaHtml() +
      '<div class="rp-btnrow" style="margin-top:8px">' +
      '<button class="rp-btn" data-action="generate" id="rpGenBtn" style="flex:1">' + RP_ICONS.sparkles + '<span>' + esc(t('generate')) + '</span></button>' +
      '<button class="rp-btn rp-ghost" data-action="cartadd" title="' + esc(t('cartPin')) + '">' + RP_ICONS.folder + '<span>' + esc(t('cartPin')) + '</span></button>' +
      '</div>' +
      '</div>';
  }

  const RP_CART_KEY = 'rp_cart';
  let _cartPromise = null;
  function rpLoadCart() {
    if (_cartPromise) return _cartPromise;
    _cartPromise = (async function () {
      try {
        const o = await RPApi.storeGet(RP_CART_KEY);
        const list = (o && o[RP_CART_KEY]) || [];
        S.cart = Array.isArray(list) ? list.filter(function (x) { return x && x.full && x.path; }).slice(0, 100) : [];
      } catch (e) { S.cart = []; }
      S.cartLoaded = true;
      if (S.tab === 'digest' && S.data && !S.loading) rpRenderTabBody();
    })();
    return _cartPromise;
  }
  function rpSaveCart() {
    RPApi.storeSet({ [RP_CART_KEY]: S.cart.slice(0, 100) }).catch(function () {});
  }
  function rpCartHtml() {
    if (!S.cart || !S.cart.length) return '';
    const byRepo = {};
    S.cart.forEach(function (it) { byRepo[it.full] = (byRepo[it.full] || 0) + 1; });
    const chips = Object.keys(byRepo).map(function (r) {
      return '<span class="rp-chip" style="direction:ltr">' + esc(r) + ' (' + byRepo[r] + ')</span>';
    }).join('');
    return '<div class="rp-cart-box">' +
      '<div class="rp-cart-head"><span>' + esc(t('cartTitle')) + ' · ' + S.cart.length + '</span></div>' +
      '<div class="rp-cart-chips">' + chips + '</div>' +
      '<div class="rp-btnrow">' +
      '<button type="button" class="rp-btn rp-sm" data-action="cartgen" style="flex:1">' + RP_ICONS.copy + '<span>' + esc(t('cartGenerate')) + '</span></button>' +
      '<button type="button" class="rp-btn rp-ghost rp-sm" data-action="cartclear">' + esc(t('cartClear')) + '</button>' +
      '</div></div>';
  }
  async function rpGenerateCart(btn) {
    if (!S.cart.length) return;
    btn.disabled = true;
    btn.setAttribute('aria-busy', 'true');
    const items = S.cart.slice(0, 100);
    const out = new Array(items.length);
    let idx = 0;
    async function worker() {
      while (idx < items.length) {
        const i = idx++;
        const it = items[i];
        const raw = await RPApi.raw(it.full, it.branch || 'main', it.path);
        if (raw != null) out[i] = { full: it.full, path: it.path, content: raw };
      }
    }
    const pool = [];
    for (let w = 0; w < Math.min(8, items.length); w++) pool.push(worker());
    await Promise.all(pool);
    btn.disabled = false;
    btn.removeAttribute('aria-busy');
    const grouped = {};
    let count = 0;
    out.forEach(function (r) {
      if (!r) return;
      count++;
      if (!grouped[r.full]) grouped[r.full] = [];
      grouped[r.full].push(r);
    });
    const parts = ['# Multi-Repository Context (' + count + ' files)', ''];
    Object.keys(grouped).forEach(function (repoName) {
      parts.push('## Repository: ' + repoName, '');
      grouped[repoName].forEach(function (f) {
        const ext = RepodestCore.extOf(f.path);
        parts.push('### ' + f.path, '', '````' + ext, f.content, '````', '');
      });
    });
    rpCopyText(parts.join('\n'), function () { rpToast(t('cartReady', { n: count })); });
  }

  function rpTokTableHtml() {
    if (!S.sel.size || !S.data || !S.data.tree) return '<div id="rpTokTableWrap"></div>';
    const top = RPDigest.topTokenFiles(S.data.tree, S.sel, S.settings.model, 8);
    if (!top.length) return '<div id="rpTokTableWrap"></div>';
    const rows = top.map(function (r) {
      return '<div class="rp-tokrow">' +
        '<span class="rp-tokpath" title="' + esc(r.path) + '">' + esc(r.path) + '</span>' +
        '<span class="rp-tokval">~' + fmt(r.tokens) + ' (' + r.pct + '%)</span>' +
        '<button type="button" class="rp-tokdel" data-action="excludefile" data-path="' + esc(r.path) + '" title="' + esc(t('excludeFile', { path: r.path })) + '" aria-label="' + esc(t('excludeFile', { path: r.path })) + '">' + RP_ICONS.x + '</button>' +
        '</div>';
    }).join('');
    return '<div id="rpTokTableWrap" class="rp-sec">' +
      '<details class="rp-tokdetails">' +
      '  <summary>' + esc(t('heavyFiles')) + ' (' + top.length + ')</summary>' +
      '  <div class="rp-toktable">' + rows + '</div>' +
      '</details>' +
      '</div>';
  }

  function rpMatchesTreeFilter(f) {
    if (S.treeFilter === 'code') return RPDigest.isSelectable(f) && CODE_EXT.has(RepodestCore.extOf(f.path));
    if (S.treeFilter === 'notests') return RPDigest.isSelectable(f) && !/(^|\/)(tests?|specs?|__tests__)(\/|$)|\.(test|spec)\.[a-z]+$/i.test(f.path);
    if (S.treeFilter === 'selected') return S.sel.has(f.path);
    return true;
  }

  function rpTreeHtml() {
    if (!S.treeRoot) return '';
    const trunc = S.data.tree && S.data.tree.truncated
      ? '<div style="font-size:11px;color:var(--yellow);padding:6px 10px 0">' + esc(t('treeTruncated')) + '</div>'
      : '';
    const chips = [
      ['all', t('filterAll')],
      ['code', t('filterCode')],
      ['notests', t('filterNoTests')],
      ['selected', t('filterSelected') + ' (' + S.sel.size + ')']
    ].map(function (c) {
      return '<button type="button" class="rp-fchip' + (S.treeFilter === c[0] ? ' rp-active' : '') + '" data-action="tfilter" data-filter="' + c[0] + '">' + esc(c[1]) + '</button>';
    }).join('');
    return '<div class="rp-sec">' +
      '  <div class="rp-treebox">' +
      '    <div class="rp-treehead">' +
      '      <input class="rp-input" id="rpSearch" placeholder="' + esc(t('searchFiles')) + '" value="' + esc(S.search) + '">' +
      '      <button class="rp-btn rp-ghost rp-sm" data-action="selall">' + esc(t('selectAllText')) + '</button>' +
      '      <button class="rp-btn rp-ghost rp-sm" data-action="collapse">' + esc(t('collapseAll')) + '</button>' +
      '    </div>' +
      '    <div class="rp-filter-chips" id="rpFilterChips">' + chips + '</div>' + trunc +
      '    <div class="rp-tree" id="rpTree">' + rpTreeInnerHtml() + '</div>' +
      '  </div>' +
      '</div>';
  }

  function rpTreeInnerHtml() {
    const out = [];
    if (S.search || S.treeFilter !== 'all') {
      const q = (S.search || '').toLowerCase();
      const files = (S.data.tree && S.data.tree.tree) || [];
      let n = 0;
      for (const f of files) {
        if (f.type !== 'blob') continue;
        if (q && f.path.toLowerCase().indexOf(q) === -1) continue;
        if (!rpMatchesTreeFilter(f)) continue;
        out.push(rpFileNodeHtml(f, 0));
        if (++n >= 300) { out.push('<button class="rp-more">… 300+</button>'); break; }
      }
      if (!n) out.push('<div class="rp-empty" style="padding:18px">—</div>');
      return out.join('');
    }
    rpRenderDir(S.treeRoot, 0, out);
    return out.join('');
  }

  function rpRenderDir(node, depth, out) {
    const dirs = node._sortedDirs || Array.from(node.dirs.values());
    const files = node._sortedFiles || node.files;
    const totalItems = dirs.length + files.length;
    const limit = S.limits.get(node.path) || 100;
    let shown = 0;
    for (let i = 0; i < totalItems; i++) {
      if (shown >= limit) {
        out.push('<button class="rp-more" data-action="more" data-path="' + esc(node.path) + '">… +' + (totalItems - shown) + '</button>');
        break;
      }
      const it = i < dirs.length ? dirs[i] : files[i - dirs.length];
      if (it.dirs) {
        const isOpen = S.expanded.has(it.path);
        const chev = isOpen ? RP_ICONS.chevronDown : (RPI18N.isRTL() ? RP_ICONS.chevronLeft : RP_ICONS.chevronRight);
        out.push('<div class="rp-node rp-dir" data-action="dirrow" data-path="' + esc(it.path) + '" style="padding-inline-start:' + (depth * 14 + 4) + 'px">' +
          '<span class="rp-caret" role="button" tabindex="0" aria-expanded="' + isOpen + '" aria-label="' + esc(it.name) + '" data-action="exp" data-path="' + esc(it.path) + '">' + chev + '</span>' +
          '<input type="checkbox" class="rp-ck" data-dirpath="' + esc(it.path) + '"' + (rpDirAllSel(it) ? ' checked' : '') + ' aria-label="' + esc(t('selectFolder', { path: it.path || '.' })) + '">' +
          '<span class="rp-name">' + esc(it.name) + '</span></div>');
        if (isOpen) rpRenderDir(it, depth + 1, out);
      } else {
        out.push(rpFileNodeHtml(it, depth));
      }
      shown++;
    }
  }

  function rpFileNodeHtml(f, depth) {
    const selectable = RPDigest.isSelectable(f);
    return '<div class="rp-node" style="padding-inline-start:' + (depth * 14 + 22) + 'px">' +
      '<input type="checkbox" class="rp-ck" data-path="' + esc(f.path) + '"' + (S.sel.has(f.path) ? ' checked' : '') + (selectable ? '' : ' disabled') + ' aria-label="' + esc(t('selectFile', { path: f.path })) + '">' +
      '<span class="rp-name">' + esc(f.path.split('/').pop()) + '</span>' +
      '<span class="rp-sz">' + fmtSize(f.size || 0) + '</span></div>';
  }

  function rpDirAllSel(node) {
    const sel = node._sel || [];
    return sel.length > 0 && (node._selCount || 0) >= sel.length;
  }
  /* Keep per-folder selected counts in sync while walking up the tree:
     folder checkboxes become O(1) instead of O(subtree) on every tick. */
  function rpBumpDirCounts(file, delta) {
    let dir = file && file._dir;
    while (dir) {
      dir._selCount = Math.max(0, (dir._selCount || 0) + delta);
      dir = dir._parent;
    }
  }
  function rpSetFileSel(path, on) {
    const has = S.sel.has(path);
    if (on === has) return;
    if (on) S.sel.add(path); else S.sel.delete(path);
    const f = S.fileMap && S.fileMap.get(path);
    if (f) rpBumpDirCounts(f, on ? 1 : -1);
  }
  function rpRecomputeSelCounts() {
    if (!S.treeMap) return;
    S.treeMap.forEach(function (node) {
      let n = 0;
      const sel = node._sel || [];
      for (let i = 0; i < sel.length; i++) if (S.sel.has(sel[i].path)) n++;
      node._selCount = n;
    });
  }

  function rpSelMetaHtml() {
    let bytes = 0;
    const selectable = S.selectableCount || 0;
    const fmap = S.fileMap;
    S.sel.forEach(function (p) { const f = fmap && fmap.get(p); if (f) bytes += f.size || 0; });
    const model = RPDigest.modelById(S.settings.model);
    const isPrompt = !!(S.digestParts && S.digestParts.length && !S.digestStale);
    const textLen = isPrompt ? S.digestParts[S.partIdx].length : bytes;
    const toks = RPDigest.estimateTokens(textLen, S.settings.model);
    const pct = Math.min(999, Math.round(toks / model.ctx * 100));
    const ratio = Math.min(1, Math.max(0, pct / 100));
    const ctxColor = pct > 90 ? 'var(--red)' : pct > 60 ? 'var(--yellow)' : 'var(--green)';
    return '<div class="rp-selmeta">' +
      '<span><b>' + S.sel.size + '</b>/' + selectable + ' ' + esc(t('files')) + '</span>' +
      '<span><b>' + fmtSize(textLen) + '</b> ' + esc(isPrompt ? t('prompt') : t('selected')) + '</span>' +
      '<span>~<b>' + fmt(toks) + '</b> tok</span>' +
      '<span style="color:' + ctxColor + '">' + pct + '% ctx</span>' +
      '<div class="rp-ctxbar"><i style="--pct:' + ratio.toFixed(3) + ';background:' + ctxColor + '"></i></div>' +
      '</div>';
  }

  function rpOutHtml() {
    if (!S.digestParts || !S.digestParts.length) return '';
    const parts = S.digestParts;
    const prevIcon = RPI18N.isRTL() ? RP_ICONS.chevronRight : RP_ICONS.chevronLeft;
    const nextIcon = RPI18N.isRTL() ? RP_ICONS.chevronLeft : RP_ICONS.chevronRight;
    const nav = parts.length > 1
      ? '<div class="rp-partnav">' +
        '<button class="rp-btn rp-ghost rp-sm" data-action="part" data-d="-1" aria-label="' + esc(t('part')) + ' -1"' + (S.partIdx === 0 ? ' disabled' : '') + '>' + prevIcon + '</button>' +
        '<span>' + esc(t('part')) + ' <b>' + (S.partIdx + 1) + '/' + parts.length + '</b></span>' +
        '<button class="rp-btn rp-ghost rp-sm" data-action="part" data-d="1" aria-label="' + esc(t('part')) + ' +1"' + (S.partIdx === parts.length - 1 ? ' disabled' : '') + '>' + nextIcon + '</button>' +
        '</div>'
      : '';
    return '<div class="rp-out">' +
      '<textarea class="rp-textarea" id="rpOut" rows="10" readonly>' + esc(parts[S.partIdx]) + '</textarea>' +
      nav +
      '<div class="rp-outbtns">' +
      '<button class="rp-btn rp-sm" data-action="copy" style="flex:1">' + RP_ICONS.copy + '<span>' + esc(t('copy')) + '</span></button>' +
      '<button class="rp-btn rp-ghost rp-sm" data-action="download" style="flex:1">' + RP_ICONS.download + '<span>' + esc(t('download')) + '</span></button>' +
      '</div>' +
      '<div class="rp-outbtns">' +
      '<button class="rp-btn rp-ghost rp-sm" data-action="llm" data-provider="claude" style="flex:1" title="Claude">' + RP_ICONS.bot + '<span>Claude</span></button>' +
      '<button class="rp-btn rp-ghost rp-sm" data-action="llm" data-provider="chatgpt" style="flex:1" title="ChatGPT">' + RP_ICONS.chat + '<span>ChatGPT</span></button>' +
      '<button class="rp-btn rp-ghost rp-sm" data-action="llm" data-provider="gemini" style="flex:1" title="Gemini">' + RP_ICONS.sparkles + '<span>Gemini</span></button>' +
      '</div>' + rpSmellHtml() + '</div>';
  }

  /* ---------- PR X-Ray tab ---------- */
  function rpPRHtml() {
    const d = S.pullData, pr = d.pr;
    const an = rpAnalyzePull();
    const state = pr.merged_at ? 'merged' : (pr.draft ? 'draft' : (pr.state || 'open'));
    const stateColor = state === 'merged' ? 'var(--accent)' : state === 'draft' ? 'var(--text3)' : state === 'closed' ? 'var(--red)' : 'var(--green)';

    const addPct = an.totals.changes ? Math.round(an.totals.add / an.totals.changes * 100) : 50;
    const bar = '<div class="rp-langbar" style="height:8px"><i style="width:' + addPct + '%;background:var(--green)" title="+' + fmt(an.totals.add) + '"></i><i style="width:' + (100 - addPct) + '%;background:var(--red)" title="\u2212' + fmt(an.totals.del) + '"></i></div>';

    const facts = [
      { k: t('prChangedFiles'), v: String((an.truncated && pr.changed_files) || d.files.length) },
      { k: t('prAdditions'), v: '+' + fmt(an.totals.add) },
      { k: t('prDeletions'), v: '\u2212' + fmt(an.totals.del) },
      { k: t('prType'), v: esc(an.changeType) },
      { k: t('prSize'), v: esc(an.sizeClass) },
      { k: t('prTestShare'), v: an.testShare + '%' }
    ].map(function (f) { return '<div class="rp-fact"><div class="v">' + f.v + '</div><div class="k">' + esc(f.k) + '</div></div>'; }).join('');

    const risks = an.risks.length
      ? an.risks.map(function (r) {
          return '<div class="rp-check bad"><span class="rp-ico">' + RP_ICONS.alert + '</span><span>' + esc(r.label) + '</span><span class="rp-w">' + r.files.length + ' file' + (r.files.length > 1 ? 's' : '') + '</span></div>';
        }).join('')
      : '<div class="rp-check ok"><span class="rp-ico">' + RP_ICONS.check + '</span><span>' + esc(t('prNoRisks')) + '</span></div>';

    const topFiles = d.files.slice().sort(function (a, b) { return (b.changes || 0) - (a.changes || 0); }).slice(0, 12);
    const filesHtml = topFiles.map(function (f) {
      const tot = Math.max(1, (f.additions || 0) + (f.deletions || 0));
      const ap = Math.round((f.additions || 0) / tot * 100);
      return '<div class="rp-commit"><div class="m">' + esc(f.filename) + '</div>' +
        '<div class="rp-langbar" style="height:5px;margin-top:4px"><i style="width:' + ap + '%;background:var(--green)"></i><i style="width:' + (100 - ap) + '%;background:var(--red)"></i></div>' +
        '<div class="d"><span style="color:var(--green)">+' + (f.additions || 0) + '</span> <span style="color:var(--red)">\u2212' + (f.deletions || 0) + '</span></div></div>';
    }).join('');
    const moreFiles = d.files.length > 12 ? '<div class="rp-more" style="cursor:default">… +' + (d.files.length - 12) + ' ' + esc(t('files')) + '</div>' : '';

    return '<div class="rp-sec">' +
      '<div style="font-size:13.5px;font-weight:700;line-height:1.35">' + esc(pr.title || '') + '</div>' +
      '<div class="rp-scoresub" style="margin-top:5px">' +
      '<span class="rp-chip" style="color:' + stateColor + ';border-color:' + stateColor + '">' + esc(state) + '</span>' +
      '<span class="rp-chip">#' + S.pull + '</span>' +
      '<span class="rp-chip">' + esc(t('prBy')) + ' ' + esc(pr.user && pr.user.login || '?') + '</span>' +
      '<span class="rp-chip" style="direction:ltr">' + esc(pr.head && pr.head.ref || '?') + ' → ' + esc(pr.base && pr.base.ref || '?') + '</span>' +
      '</div></div>' +
      '<div class="rp-sec">' + bar + '</div>' +
      '<div class="rp-sec"><div class="rp-sec-title">' + esc(t('repoFacts')) + '</div><div class="rp-facts">' + facts + '</div></div>' +
      '<div class="rp-sec"><div class="rp-sec-title">' + esc(t('prRisk')) + ' · ' + an.riskScore + '/10</div><div class="rp-checks">' + risks + '</div></div>' +
      '<div class="rp-sec"><div class="rp-sec-title">' + esc(t('prTopFiles')) + '</div>' + filesHtml + moreFiles + '</div>' +
      (an.truncated ? '<div class="rp-sec" style="font-size:11px;color:var(--text3)">' + esc(t('prTruncated')) + '</div>' : '') +
      '<button class="rp-btn" data-action="prdigest" style="width:100%">' + RP_ICONS.copy + '<span>' + esc(t('prCopyReview')) + '</span></button>' +
      '<div class="rp-outbtns" style="margin-top:8px">' +
      '  <button class="rp-btn rp-ghost rp-sm" data-action="prllm" data-provider="claude" style="flex:1" title="Claude">' + RP_ICONS.bot + '<span>Claude</span></button>' +
      '  <button class="rp-btn rp-ghost rp-sm" data-action="prllm" data-provider="chatgpt" style="flex:1" title="ChatGPT">' + RP_ICONS.chat + '<span>ChatGPT</span></button>' +
      '  <button class="rp-btn rp-ghost rp-sm" data-action="prllm" data-provider="gemini" style="flex:1" title="Gemini">' + RP_ICONS.sparkles + '<span>Gemini</span></button>' +
      '</div>';
  }

  function rpSmellHtml() {
    const sm = S.smellScan;
    if (!sm) return '';
    if (sm.clean) {
      return '<div class="rp-check ok" style="margin-top:12px"><span class="rp-ico">' + RP_ICONS.check + '</span><span>' + esc(t('smellClean')) + '</span></div>';
    }
    const rules = Object.keys(sm.byRule).slice(0, 6).map(function (k) {
      return '<span class="rp-topic">' + esc(k) + ' ×' + sm.byRule[k] + '</span>';
    }).join('');
    const topFiles = sm.files.slice(0, 3).map(function (f) {
      return '<div class="rp-langrow"><span class="nm" style="direction:ltr">' + esc(f.path) + '</span><span class="pc">' + f.count + '</span></div>';
    }).join('');
    return '<div class="rp-sec" style="margin-top:14px">' +
      '<div class="rp-sec-title">' + esc(t('smellTitle')) + ' · ' + sm.total + ' · ' + esc(t('smellDensity', { n: sm.perKloc })) + '</div>' +
      '<div class="rp-topics">' + rules + '</div>' +
      (topFiles ? '<div style="margin-top:6px">' + topFiles + '</div>' : '') +
      '</div>';
  }

  /* ---------- activity tab ---------- */
  function rpActivityHtml() {
    if (S.activityLoading) return rpSkeletonHtml('activity');
    if (S.activityError) {
      return '<div class="rp-err" role="alert"><span class="rp-err-ico">' + RP_ICONS.alert + '</span><div class="rp-err-body"><b>' + esc(t('error')) + '</b><div>' +
        esc(S.activityError === 'RATE_LIMIT' ? t('rateLimited') : S.activityError === 'EMPTY' ? t('activityUnavailable') : t('networkError')) +
        '</div><div class="rp-err-actions"><button class="rp-btn rp-sm" data-action="reloadact">' + RP_ICONS.refresh + '<span>' + esc(t('retry')) + '</span></button></div></div></div>';
    }
    if (!S.activity) return rpSkeletonHtml('activity');
    const a = S.activity;

    let heat = '';
    if (a.weekly && a.weekly.length) {
      const max = Math.max.apply(null, a.weekly.map(function (w) { return w.total || 0; })) || 1;
      const total = a.weekly.reduce(function (s, w) { return s + (w.total || 0); }, 0);
      const cols = a.weekly.map(function (w) {
        const days = (w.days || [0, 0, 0, 0, 0, 0, 0]).map(function (d) {
          const lv = d === 0 ? 0 : Math.min(4, Math.ceil(d / max * 4));
          const bg = lv === 0 ? 'var(--bg3)' : 'rgba(34,197,94,' + (0.25 + lv * 0.19) + ')';
          return '<span class="rp-cell" style="background:' + bg + '"></span>';
        }).join('');
        return '<div class="rp-heatcol">' + days + '</div>';
      }).join('');
      heat = '<div class="rp-sec"><div class="rp-sec-title">' + esc(t('commitActivity')) + ' · <b>' + fmt(total) + '</b></div>' +
        '<div class="rp-heat">' + cols + '</div>' +
        '<div class="rp-heatlegend"><span>0</span><span class="rp-cell" style="background:var(--bg3)"></span><span class="rp-cell" style="background:rgba(34,197,94,.44)"></span><span class="rp-cell" style="background:rgba(34,197,94,.63)"></span><span class="rp-cell" style="background:rgba(34,197,94,.82)"></span><span class="rp-cell" style="background:rgba(34,197,94,1)"></span></div></div>';
    } else {
      heat = '<div class="rp-sec"><div class="rp-sec-title">' + esc(t('commitActivity')) + '</div><div class="rp-empty" style="padding:10px">' + esc(t('activityUnavailable')) + '</div></div>';
    }

    let contribs = '';
    if (a.contributors && a.contributors.length) {
      contribs = '<div class="rp-sec"><div class="rp-sec-title">' + esc(t('topContributors')) + '</div>' +
        a.contributors.map(function (c) {
          return '<div class="rp-contrib">' +
            (c.avatar_url ? '<img src="' + esc(c.avatar_url) + (c.avatar_url.indexOf('?') !== -1 ? '&' : '?') + 's=44" alt="" loading="lazy">' : '<img src="" alt="">') +
            '<span class="nm">' + esc(c.login || '') + '</span><span class="n">' + fmt(c.contributions) + ' ' + esc(t('commits')) + '</span></div>';
        }).join('') + '</div>';
    }

    let commits = '';
    if (a.commits && a.commits.length) {
      commits = '<div class="rp-sec"><div class="rp-sec-title">' + esc(t('recentCommits')) + '</div>' +
        a.commits.map(function (c) {
          const msg = ((c.commit && c.commit.message) || '').split('\n')[0];
          const date = c.commit && c.commit.author && c.commit.author.date;
          return '<div class="rp-commit"><div class="m">' + esc(msg) + '</div><div class="d">' + esc(RPI18N.timeAgo(date)) + '</div></div>';
        }).join('') + '</div>';
    }

    return heat + contribs + commits;
  }

  /* ---------- recent repos (local history, chrome.storage) ---------- */
  const RP_RECENT_KEY = 'rp_recent';
  const RP_RECENT_MAX = 12;
  let _recentPromise = null;
  async function rpRecordRecent() {
    if (!S.key) return;
    const key = S.key;
    const h = rpHealth();
    const score = h ? h.score : null;
    await rpLoadRecent();
    if (S.key !== key && !S.recent.some(function (r) { return r.full.toLowerCase() === key.toLowerCase(); })) {
      /* still safe to push visited repo */
    }
    S.recent = RepodestCore.pushRecent(S.recent, { full: key, t: Date.now(), score: score }, RP_RECENT_MAX);
    RPApi.storeSet({ [RP_RECENT_KEY]: S.recent }).catch(function () {});
  }
  function rpLoadRecent() {
    if (_recentPromise) return _recentPromise;
    _recentPromise = (async function () {
      try {
        const o = await RPApi.storeGet(RP_RECENT_KEY);
        const list = (o && o[RP_RECENT_KEY]) || [];
        S.recent = Array.isArray(list) ? list.filter(function (r) { return r && typeof r.full === 'string'; }).slice(0, RP_RECENT_MAX) : [];
      } catch (e) { S.recent = []; }
      S.recentLoaded = true;
      if (S.tab === 'health' && S.data && !S.loading) rpRenderTabBody();
    })();
    return _recentPromise;
  }
  function rpRecentHtml() {
    const list = (S.recent || []).filter(function (r) {
      return r && r.full && r.full.toLowerCase() !== (S.key || '').toLowerCase();
    }).slice(0, 8);
    if (!list.length) return '';
    const chips = list.map(function (r) {
      const title = r.full + (r.score != null ? ' — ' + r.score + '/100' : '');
      return '<button class="rp-chip rp-recent-chip" data-action="recent" data-key="' + esc(r.full) + '" title="' + esc(title) + '">' + esc(r.full) + '</button>';
    }).join('');
    return '<div class="rp-sec"><div class="rp-sec-title">' + esc(t('recentTitle')) + '</div>' +
      '<div class="rp-recent">' + chips + '</div>' +
      '<button class="rp-btn rp-ghost rp-sm" data-action="recentclear" style="margin-top:8px">' + esc(t('recentClear')) + '</button></div>';
  }

  /* ---------- compare tab (Battle mode vs any public repo) ---------- */
  function rpCompareHtml() {
    let inner = '';
    if (S.cmpError) {
      const msg = S.cmpError === 'SAME_REPO' ? t('compareSameRepo')
        : S.cmpError === 'NOT_FOUND' ? t('notFound')
        : S.cmpError === 'RATE_LIMIT' ? t('rateLimited')
        : S.cmpError === 'INVALID' ? t('invalidInput')
        : t('networkError');
      inner = '<div class="rp-err" role="alert" style="margin-top:10px"><span class="rp-err-ico">' + RP_ICONS.alert + '</span><div class="rp-err-body"><b>' + esc(t('error')) + '</b><div>' + esc(msg) + '</div></div></div>';
    }
    if (S.cmpResult) inner += rpCompareResultHtml(S.cmpResult);
    return '<div class="rp-sec">' +
      '<div class="rp-sec-title">' + esc(t('compareTab')) + '</div>' +
      '<div style="font-size:12px;color:var(--text2);margin-bottom:8px">' + esc(t('compareHint')) + '</div>' +
      '<label class="rp-label" for="rpCmpInput">' + esc(t('comparePlaceholder')) + '</label>' +
      '<input id="rpCmpInput" class="rp-input" type="text" dir="ltr" placeholder="facebook/react" value="' + esc(S.cmpInput) + '"' + (S.cmpLoading ? ' disabled' : '') + '>' +
      '<div class="rp-btnrow" style="margin-top:8px"><button class="rp-btn" data-action="compare"' + (S.cmpLoading ? ' disabled aria-busy="true"' : '') + '>' +
      (S.cmpLoading ? '<span class="rp-spin" aria-hidden="true"></span>' : RP_ICONS.compare) +
      '<span>' + esc(S.cmpLoading ? t('compareLoading') : t('compareBtn')) + '</span></button></div>' +
      inner + '</div>';
  }

  async function rpCompareRun() {
    if (!S.data || S.cmpLoading) return;
    const inputEl = rpEls.root.querySelector('#rpCmpInput');
    const raw = ((inputEl ? inputEl.value : S.cmpInput) || '').trim();
    S.cmpInput = raw;
    let m = raw.match(/github\.com[/:]([\w.-]+)\/([\w.-]+?)(?:\.git)?(?:[/\s?#]|$)/i);
    if (!m) m = raw.match(/^([\w.-]+)\/([\w.-]+)$/);
    if (!m) { S.cmpError = 'INVALID'; S.cmpResult = null; rpRenderTabBody(); return; }
    const owner = m[1], repo = m[2].replace(/\.git$/, '');
    if ((owner + '/' + repo).toLowerCase() === (S.key || '').toLowerCase()) {
      S.cmpError = 'SAME_REPO'; S.cmpResult = null; rpRenderTabBody(); return;
    }
    const req = ++_cmpReq;
    S.cmpLoading = true; S.cmpError = null;
    rpRenderTabBody();
    try {
      const other = await RPApi.fetchRepo(owner, repo, {});
      if (req !== _cmpReq) return; /* navigation or a newer compare won */
      const hA = rpHealth();
      const pathsB = (other.tree && other.tree.tree || []).map(function (f) { return f.path; });
      const hB = other.tree ? healthCheckPaths(pathsB, other.meta) : null;
      S.cmpResult = RepodestCore.compareRepos(
        { name: S.key, meta: S.data.meta, health: hA },
        { name: owner + '/' + repo, meta: other.meta, health: hB }
      );
      S.cmpResult.names = [S.key, owner + '/' + repo];
      S.cmpResult.treeMissing = !other.tree;
      S.cmpLoading = false;
      rpRenderTabBody();
    } catch (e) {
      if (req !== _cmpReq) return;
      S.cmpLoading = false;
      S.cmpError = (e && e.code) || 'NETWORK';
      S.cmpResult = null;
      rpRenderTabBody();
    }
  }

  function rpCompareResultHtml(res) {
    const nameA = (res.names && res.names[0]) || 'A';
    const nameB = (res.names && res.names[1]) || 'B';
    const verdict = res.overall === 0
      ? t('compareTie', { a: res.wins.a, b: res.wins.b })
      : t('compareWins', { name: res.overall === 1 ? nameA : nameB, a: res.wins.a, b: res.wins.b });
    const labels = {
      health: t('healthScore'), stars: t('stars'), forks: t('forks'), watchers: t('watchers'),
      issues: t('openIssues'), size: t('size'), fresh: t('cmpFresh'),
      license: t('checkLicense'), ci: t('checkCI'), tests: t('checkTests'), readme: t('checkReadme')
    };
    const cell = function (row, side) {
      const v = side === 1 ? row.a : row.b;
      const win = row.winner === side;
      let txt;
      if (v == null) txt = '—';
      else if (row.key === 'fresh') txt = v + 'd';
      else if (row.key === 'size') txt = fmtSize(v * 1024);
      else if (row.key === 'license' || row.key === 'ci' || row.key === 'tests' || row.key === 'readme') txt = v === 1 ? '✓' : '✗';
      else txt = fmt(v);
      return '<span class="rp-cmp-val' + (win ? ' rp-cmp-win' : '') + '">' + esc(String(txt)) + (win ? RP_ICONS.trophy : '') + '</span>';
    };
    const rows = res.rows.map(function (row) {
      return '<div class="rp-cmp-row"><span class="rp-cmp-k">' + esc(labels[row.key] || row.key) + '</span>' +
        cell(row, 1) + cell(row, 2) + '</div>';
    }).join('');
    const treeNote = res.treeMissing
      ? '<div style="font-size:11px;color:var(--text3);margin-top:6px">' + esc(t('compareNoTree')) + '</div>' : '';
    return '<div class="rp-sec rp-cmp" style="margin-top:12px">' +
      '<div class="rp-cmp-verdict">' + RP_ICONS.trophy + '<span>' + esc(verdict) + '</span></div>' +
      '<div class="rp-cmp-row rp-cmp-head"><span class="rp-cmp-k"></span>' +
      '<span class="rp-cmp-name" title="' + esc(nameA) + '">' + esc(nameA) + '</span>' +
      '<span class="rp-cmp-name" title="' + esc(nameB) + '">' + esc(nameB) + '</span></div>' +
      rows + treeNote + '</div>';
  }

  /* =============== Architecture Diagram tab (GitDiagram-grade, CSP-safe local SVG + List) =============== */
  function rpGetDiagram() {
    if (!S.data || !S.data.meta) return null;
    const branch = S.data.branch || (S.data.meta && S.data.meta.default_branch) || 'main';
    const key = (S.key || '') + '@' + branch + ':' + (S._diagEdges ? S._diagEdges.length : 0);
    if (S._diagCache && S._diagCache.key === key) return S._diagCache.built;
    const paths = (S.data.tree && S.data.tree.tree || []).map(function (f) { return f.path; });
    const built = RepodestCore.buildArchDiagram(paths, S.data.meta, {
      maxPerLayer: 5,
      truncated: !!(S.data.tree && S.data.tree.truncated),
      importEdges: S._diagEdges || []
    });
    S._diagCache = { key: key, built: built };
    return built;
  }

  function rpDiagramSvgHtml(graph) {
    return RepodestCore.graphToSvg(graph, { theme: rpDetectTheme() });
  }

  async function rpTraceImports() {
    if (!S.data || !S.data.tree || S._diagTracing) return;
    const req = _repoReq;
    S._diagTracing = true;
    rpRenderTabBody();
    try {
      const allPaths = (S.data.tree.tree || []).filter(function (f) { return f.type === 'blob'; }).map(function (f) { return f.path; });
      const built = rpGetDiagram();
      const diagPaths = new Set();
      if (built && built.graph && built.graph.nodes) {
        Object.keys(built.graph.nodes).forEach(function (nid) {
          const nd = built.graph.nodes[nid];
          if (nd && nd.path && !nd.isDir && !nd.isOverflow) diagPaths.add(nd.path);
        });
      }
      const codeRx = /\.(js|ts|jsx|tsx|mjs|cjs|py|go|vue|svelte)$/i;
      const candidates = (S.data.tree.tree || []).filter(function (f) {
        return f.type === 'blob' && codeRx.test(f.path) && (f.size || 0) <= 120 * 1024 && !/(^|\/)(dist|build|node_modules|vendor)\//i.test(f.path);
      }).sort(function (a, b) {
        const aD = diagPaths.has(a.path) ? 0 : 1;
        const bD = diagPaths.has(b.path) ? 0 : 1;
        if (aD !== bD) return aD - bD;
        return a.path.localeCompare(b.path);
      }).slice(0, 20);
      const branch = S.data.branch || (S.data.meta && S.data.meta.default_branch) || 'main';
      const sources = new Array(candidates.length);
      let idx = 0;
      async function worker() {
        while (idx < candidates.length) {
          const i = idx++;
          const f = candidates[i];
          const txt = await RPApi.raw(S.key, branch, f.path);
          if (txt != null) sources[i] = { path: f.path, content: txt };
        }
      }
      const pool = [];
      for (let w = 0; w < Math.min(6, candidates.length); w++) pool.push(worker());
      await Promise.all(pool);
      if (req !== _repoReq) { S._diagTracing = false; return; }
      const edges = RepodestCore.resolveImportEdges(sources.filter(Boolean), allPaths);
      S._diagEdges = edges;
      S._diagCache = null;
      S._diagTracing = false;
      rpRenderTabBody();
      rpToast(t('diagTraced', { n: candidates.length, edges: edges.length }));
    } catch (e) {
      S._diagTracing = false;
      rpRenderTabBody();
    }
  }

  function rpDownloadDiagramSvg() {
    const built = rpGetDiagram();
    if (!built) return;
    let svg = rpDiagramSvgHtml(built.graph);
    svg = svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ');
    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = (S.key || 'repo').replace('/', '-') + '-architecture.svg';
    document.documentElement.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 500);
  }

  function rpDiagramHtml() {
    const built = rpGetDiagram();
    if (!built) return '';
    const graph = built.graph;
    const fullName = (S.data.meta && S.data.meta.full_name) || S.key || '';
    const webUrl = RP_LINKS.web + '?repo=' + encodeURIComponent(fullName) + '#diagram';
    const isList = S.diagView === 'list';

    const listHtml = graph.groups.map(function (l) {
      const pills = l.nodes.map(function (nid) {
        const info = graph.nodes[nid];
        if (!info) return '';
        if (!info.url || info.isOverflow) {
          return '<span class="rp-diag-pill-muted">' + esc(info.label) + '</span>';
        }
        return '<a href="' + esc(info.url) + '" target="_blank" rel="noopener noreferrer" class="rp-diag-pill" title="' + esc(info.path) + '">' + esc(info.label) + '</a>';
      }).join('');
      return '<div class="rp-diag-card" style="border-inline-start-color:' + esc(l.color) + '">' +
        '<div class="rp-diag-head">' +
        '  <b style="font-size:12px;color:' + esc(l.color) + '">' + esc(l.title) + '</b>' +
        '  <span class="rp-diag-count">' + esc(t('diagFilesCount', { shown: l.shown, total: l.total })) + '</span>' +
        '</div>' +
        '<div>' + pills + '</div>' +
        '</div>';
    }).join('');

    return '<div class="rp-sec">' +
      '<div class="rp-diag-meta">' +
      esc(t('diagMeta', { layers: built.stats.layers, shown: built.stats.shownFiles, total: built.stats.totalFiles })) +
      (built.stats.edges ? ' · ' + built.stats.edges + ' edges' : '') +
      '</div>' +
      '<div class="rp-diag-actions">' +
      '  <button class="rp-btn rp-ghost rp-sm" data-action="diagview">' + esc(isList ? t('diagSvgView') : t('diagListView')) + '</button>' +
      '  <button class="rp-btn rp-ghost rp-sm" data-action="diagtrace"' + (S._diagTracing ? ' disabled aria-busy="true"' : '') + '>' + esc(S._diagTracing ? t('diagTracing') : t('diagTrace')) + '</button>' +
      '  <button class="rp-btn rp-sm" data-action="diagcopy">' + RP_ICONS.copy + '<span>' + esc(t('diagCopyMmd')) + '</span></button>' +
      '  <button class="rp-btn rp-ghost rp-sm" data-action="diagsvgdl">' + RP_ICONS.download + '<span>' + esc(t('diagDownloadSvg')) + '</span></button>' +
      '  <button class="rp-btn rp-ghost rp-sm" data-action="diagjson">' + esc(t('diagCopyJson')) + '</button>' +
      '  <button class="rp-btn rp-ghost rp-sm" data-action="diagprompt">' + esc(t('diagCopyPrompt')) + '</button>' +
      '  <a class="rp-btn rp-ghost rp-sm" href="' + esc(webUrl) + '" target="_blank" rel="noopener noreferrer">' + esc(t('diagOpenWeb')) + RP_ICONS.external + '</a>' +
      '</div>' +
      (isList ? listHtml : rpDiagramSvgHtml(graph)) +
      '<details style="margin-top:10px">' +
      '  <summary style="cursor:pointer;font-size:11.5px;color:var(--text3)">' + esc(t('diagViewMmd')) + '</summary>' +
      '  <pre dir="ltr" class="rp-diag-pre">' + esc(built.mermaid) + '</pre>' +
      '</details>' +
      '</div>';
  }

  /* =============== interactions =============== */
  function rpClick(e) {
    const el = e.target.closest('[data-action]');
    if (!el) return;
    const a = el.dataset.action;
    if (a === 'toggle') { e.preventDefault(); rpToggle(); }
    else if (a === 'cmdk') { e.preventDefault(); rpToggleCmdk(!S.cmdkOpen); }
    else if (a === 'cmdkclose') {
      if (e.target === rpEls.cmdk) rpToggleCmdk(false);
    }
    else if (a === 'cmdkrun') {
      const idx = Number(el.dataset.idx);
      const list = rpCmdkFiltered();
      if (list[idx]) { rpToggleCmdk(false); list[idx].run(); }
    }
    else if (a === 'wide') {
      e.preventDefault();
      rpSaveDrawerWidth(S.drawerWidth >= 560 ? 460 : 620);
    }
    else if (a === 'settings') {
      e.preventDefault();
      try {
        if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.sendMessage) {
          chrome.runtime.sendMessage({ type: 'RP_OPEN_OPTIONS' }, function (resp) {
            if (chrome.runtime.lastError || !resp || !resp.ok) window.open(RP_LINKS.web, '_blank', 'noopener');
          });
        } else {
          window.open(RP_LINKS.web, '_blank', 'noopener');
        }
      } catch (err) { window.open(RP_LINKS.web, '_blank', 'noopener'); }
    }
    else if (a === 'refresh') { e.preventDefault(); rpLoadRepo(true); }
    else if (a === 'reload') { e.preventDefault(); rpLoadRepo(); }
    else if (a === 'reloadpr') { e.preventDefault(); rpLoadPull(true); }
    else if (a === 'reloadact') { e.preventDefault(); rpLoadActivity(true); }
    else if (a === 'tab') { S.tab = el.dataset.tab; rpRenderChrome(); rpRenderTabBody(); }
    else if (a === 'lictoggle') { S.licOpen = !S.licOpen; rpRenderTabBody(); }
    else if (a === 'goal') { rpGoal(el.dataset.goal); }
    else if (a === 'vulnscan') { rpLoadVulns(); }
    else if (a === 'compare') { rpCompareRun(); }
    else if (a === 'recent') {
      const key = el.dataset.key;
      if (key && /^[\w.-]+\/[\w.-]+$/.test(key)) location.href = 'https://github.com/' + key;
    }
    else if (a === 'recentclear') {
      S.recent = [];
      RPApi.storeSet({ [RP_RECENT_KEY]: [] }).catch(function () {});
      rpRenderTabBody();
    }
    else if (a === 'report') {
      const h = rpHealth();
      if (!h || !S.data) return;
      const md = RepodestCore.healthReportMarkdown(S.data.meta, h, S.data.langs);
      rpCopyText(md, function () { rpToast(t('reportCopied')); });
    }
    else if (a === 'diagview') {
      S.diagView = S.diagView === 'list' ? 'svg' : 'list';
      rpRenderTabBody();
    }
    else if (a === 'diagtrace') { rpTraceImports(); }
    else if (a === 'diagsvgdl') { rpDownloadDiagramSvg(); }
    else if (a === 'diagcopy') {
      const built = rpGetDiagram();
      if (!built) return;
      rpCopyText(built.mermaid, function () { rpToast(t('diagCopiedMmd')); });
    }
    else if (a === 'diagjson') {
      const built = rpGetDiagram();
      if (!built) return;
      rpCopyText(JSON.stringify(built.graph, null, 2), function () { rpToast(t('diagCopiedJson')); });
    }
    else if (a === 'diagprompt') {
      if (!S.data) return;
      const paths = (S.data.tree && S.data.tree.tree || []).map(function (f) { return f.path; });
      const prompt = RepodestCore.buildDiagramPrompt(paths, S.data.meta, '');
      rpCopyText(prompt, function () { rpToast(t('diagCopiedPrompt')); });
    }
    else if (a === 'tfilter') {
      S.treeFilter = el.dataset.filter || 'all';
      rpRefreshTree();
    }
    else if (a === 'digestfolder') {
      if (!S.data || !S.data.tree || !S.subpath) return;
      const picked = RPDigest.selectBySubpath(S.data.tree, S.subpath);
      S.sel = new Set(picked);
      S.digestStale = true;
      rpRecomputeSelCounts();
      rpRenderTabBody();
      rpToast(t('folderSelected', { n: picked.length, path: S.subpath }));
    }
    else if (a === 'autofit') {
      if (!S.data || !S.data.tree) return;
      const picked = RPDigest.autoFitSelection(S.data.tree, S.settings.model);
      S.sel = new Set(picked);
      S.digestStale = true;
      rpRecomputeSelCounts();
      rpRenderTabBody();
      const model = RPDigest.modelById(S.settings.model);
      let bytes = 0;
      picked.forEach(function (p) { const f = S.fileMap && S.fileMap.get(p); if (f) bytes += f.size || 0; });
      const pct = Math.min(100, Math.round(RPDigest.estimateTokens(bytes, S.settings.model) / model.ctx * 100));
      rpToast(t('autoFitDone', { n: picked.length, pct: pct }));
    }
    else if (a === 'excludefile') {
      const p = el.dataset.path;
      if (p) {
        rpSetFileSel(p, false);
        S.digestStale = true;
        rpRefreshTree();
      }
    }
    else if (a === 'tplsave') {
      const ta = rpEls.root.querySelector('#rpCustomTask');
      const task = (ta ? ta.value : S.settings.customTask || '').trim();
      if (!task) { rpToast(t('tplEmpty')); return; }
      const name = typeof prompt === 'function' ? prompt(t('tplNamePrompt')) : 'Template';
      if (!name || !name.trim()) return;
      const list = (S.settings.promptTemplates || []).filter(function (tp) { return tp.name !== name.trim(); });
      list.unshift({ name: name.trim().slice(0, 40), task: task });
      rpSaveSettings({ customTask: task, promptTemplates: list.slice(0, 12) }).then(function () {
        rpRenderTabBody();
        rpToast(t('tplSaved'));
      });
    }
    else if (a === 'tplapply') {
      const tp = (S.settings.promptTemplates || [])[Number(el.dataset.idx)];
      if (!tp) return;
      rpSaveSettings({ customTask: tp.task }).then(function () { rpRenderTabBody(); });
    }
    else if (a === 'tpldel') {
      const idx = Number(el.dataset.idx);
      const list = (S.settings.promptTemplates || []).filter(function (_, i) { return i !== idx; });
      rpSaveSettings({ promptTemplates: list }).then(function () {
        rpRenderTabBody();
        rpToast(t('tplDeleted'));
      });
    }
    else if (a === 'selall') { S.sel = new Set(RPDigest.selectAllText(S.data.tree)); S.digestStale = true; rpRecomputeSelCounts(); rpRenderTabBody(); }
    else if (a === 'collapse') { S.expanded.clear(); rpRefreshTree(); }
    else if (a === 'exp' || a === 'dirrow') {
      if (a === 'dirrow' && e.target && e.target.tagName === 'INPUT') return;
      const p = el.dataset.path;
      if (S.expanded.has(p)) S.expanded.delete(p); else S.expanded.add(p);
      rpRefreshTree();
    }
    else if (a === 'more') { S.limits.set(el.dataset.path, (S.limits.get(el.dataset.path) || 100) + 200); rpRefreshTree(); }
    else if (a === 'generate') { rpGenerate(el); }
    else if (a === 'cartadd') {
      if (!S.sel.size) { rpToast(t('noSelection')); return; }
      const branch = (S.data && S.data.branch) || 'main';
      const seen = new Set(S.cart.map(function (c) { return c.full.toLowerCase() + ':' + c.path; }));
      let added = 0;
      S.sel.forEach(function (p) {
        if (S.cart.length >= 100) return;
        const k = S.key.toLowerCase() + ':' + p;
        if (seen.has(k)) return;
        seen.add(k);
        const f = S.fileMap && S.fileMap.get(p);
        S.cart.push({ full: S.key, branch: branch, path: p, size: f ? f.size || 0 : 0 });
        added++;
      });
      rpSaveCart();
      rpRenderTabBody();
      rpToast(t('cartPinned', { n: added }));
    }
    else if (a === 'cartgen') { rpGenerateCart(el); }
    else if (a === 'cartclear') { S.cart = []; rpSaveCart(); rpRenderTabBody(); }
    else if (a === 'copy') { rpCopy(); }
    else if (a === 'llm') {
      const ta = rpEls.root.querySelector('#rpOut');
      const text = ta ? ta.value : '';
      if (!text) return;
      rpSendToLlm(el.dataset.provider, text, t('copied'));
    }
    else if (a === 'prdigest') {
      const d = S.pullData;
      if (!d) return;
      const an = rpAnalyzePull();
      rpCopyText(buildPRDigest(d.pr, d.files, an, {}), function () { rpToast(t('prReviewReady')); });
    }
    else if (a === 'prllm') {
      const d = S.pullData;
      if (!d) return;
      const an = rpAnalyzePull();
      rpSendToLlm(el.dataset.provider, buildPRDigest(d.pr, d.files, an, {}), t('prReviewReady'));
    }
    else if (a === 'download') { rpDownload(); }
    else if (a === 'part') {
      S.partIdx = Math.max(0, Math.min(S.digestParts.length - 1, S.partIdx + Number(el.dataset.d)));
      rpRenderTabBody();
    }
  }

  function rpChange(e) {
    const el = e.target;
    if (el.id === 'rpPreset' || el.id === 'rpFormat' || el.id === 'rpModel') {
      const patch = {};
      patch[el.id === 'rpPreset' ? 'preset' : el.id === 'rpFormat' ? 'format' : 'model'] = el.value;
      rpSaveSettings(patch);
      if (el.id !== 'rpModel') S.digestStale = true;
      if (el.id === 'rpPreset') rpRenderTabBody(); /* show/hide custom-task textarea */
      else rpRefreshSelMeta();
      return;
    }
    if (el.id === 'rpOptReadme' || el.id === 'rpOptTree' || el.id === 'rpOptShrink' || el.id === 'rpOptSig') {
      const map = { rpOptReadme: 'readme', rpOptTree: 'tree', rpOptShrink: 'shrink', rpOptSig: 'sigonly' };
      const patch = {};
      patch[map[el.id]] = el.checked;
      rpSaveSettings(patch);
      S.digestStale = true;
      rpRefreshSelMeta();
      return;
    }
    if (el.dataset.path) {
      rpSetFileSel(el.dataset.path, el.checked);
      S.digestStale = true;
      rpRefreshSelMeta();
    } else if (el.dataset.dirpath) {
      const node = rpFindDir(S.treeRoot, el.dataset.dirpath);
      if (node) {
        const files = node._sel || [];
        const all = rpDirAllSel(node);
        files.forEach(function (f) { rpSetFileSel(f.path, !all); });
        S.digestStale = true;
        rpRefreshTree();
      }
    }
  }

  function rpInput(e) {
    const el = e.target;
    if (el.id === 'rpCmdkInput') {
      S.cmdkQuery = el.value;
      S.cmdkIdx = 0;
      rpRenderCmdkList();
    } else if (el.id === 'rpSearch') {
      S.search = el.value;
      clearTimeout(S._searchTimer);
      S._searchTimer = setTimeout(rpRefreshTree, 180);
    } else if (el.id === 'rpCmpInput') {
      S.cmpInput = el.value;
    } else if (el.id === 'rpCustomTask') {
      clearTimeout(S._ctTimer);
      S._ctTimer = setTimeout(function () { rpSaveSettings({ customTask: el.value }); }, 400);
    }
  }

  async function rpSaveSettings(patch) {
    S.settings = await RPApi.setSettings(patch);
  }

  function rpGoal(goal) {
    if (goal === 'clear') S.sel.clear();
    else if (goal === 'all') S.sel = new Set(RPDigest.selectAllText(S.data.tree));
    else S.sel = new Set(RPDigest.selectByGoal(S.data.tree, goal));
    S.digestStale = true;
    rpRecomputeSelCounts();
    rpRenderTabBody();
  }

  function rpFindDir(node, path) {
    if (S.treeMap) return S.treeMap.get(path) || null;
    if (node.path === path) return node;
    for (const d of node.dirs.values()) {
      const r = rpFindDir(d, path);
      if (r) return r;
    }
    return null;
  }

  function rpRefreshTree() {
    const treeEl = rpEls.root.querySelector('#rpTree');
    if (treeEl) treeEl.innerHTML = rpTreeInnerHtml();
    const chipsEl = rpEls.root.querySelector('#rpFilterChips');
    if (chipsEl) {
      chipsEl.querySelectorAll('.rp-fchip').forEach(function (c) {
        c.classList.toggle('rp-active', c.dataset.filter === S.treeFilter);
        if (c.dataset.filter === 'selected') c.textContent = t('filterSelected') + ' (' + S.sel.size + ')';
      });
    }
    rpRefreshSelMeta();
  }
  function rpRefreshSelMeta() {
    const body = rpEls.body;
    if (!body) return;
    /* selmeta is the first .rp-selmeta in the sticky dock */
    const el = body.querySelector('.rp-selmeta');
    if (el) {
      const tmp = document.createElement('div');
      tmp.innerHTML = rpSelMetaHtml();
      el.replaceWith(tmp.firstChild);
    }
    const selChip = body.querySelector('.rp-fchip[data-filter="selected"]');
    if (selChip) selChip.textContent = t('filterSelected') + ' (' + S.sel.size + ')';
    const tokWrap = body.querySelector('#rpTokTableWrap');
    if (tokWrap) {
      const wasOpen = !!(tokWrap.querySelector('details') && tokWrap.querySelector('details').open);
      const tmp = document.createElement('div');
      tmp.innerHTML = rpTokTableHtml();
      const nextEl = tmp.firstChild;
      if (wasOpen && nextEl && nextEl.querySelector) {
        const det = nextEl.querySelector('details');
        if (det) det.open = true;
      }
      if (nextEl) tokWrap.replaceWith(nextEl);
    }
    rpSyncDirChecks();
  }
  /* keep parent folder checkboxes (checked + indeterminate) in sync */
  function rpSyncDirChecks() {
    if (!rpEls.body) return;
    const boxes = rpEls.body.querySelectorAll('input[data-dirpath]');
    for (const box of boxes) {
      const node = rpFindDir(S.treeRoot, box.dataset.dirpath);
      if (node) {
        const all = rpDirAllSel(node);
        box.checked = all;
        box.indeterminate = !all && (node._selCount || 0) > 0;
      }
    }
  }

  /* =============== digest generation =============== */
  async function rpGenerate(btn) {
    if (!S.sel.size) { rpToast(t('noSelection')); return; }
    if (S.generating) return;
    const req = ++_genReq;
    const key = S.key;
    S.generating = true;
    btn.disabled = true;
    btn.setAttribute('aria-busy', 'true');
    btn.innerHTML = '<span class="rp-spin" aria-hidden="true"></span><span>' + esc(t('analyzingFiles')) + '</span>';
    const st = S.settings;
    let res;
    try {
      res = await RPDigest.generate(
        { meta: S.data.meta, branch: S.data.branch, tree: S.data.tree, sel: S.sel },
        { preset: st.preset, format: st.format, model: st.model, shrink: st.shrink, sigonly: st.sigonly, readme: st.readme, tree: st.tree, customTask: st.customTask },
        function (n, total) {
          if (req === _genReq && S.key === key) {
            btn.innerHTML = '<span class="rp-spin" aria-hidden="true"></span><span>' + esc(t('generating', { n: n, total: total })) + '</span>';
          }
        }
      );
    } catch (e) {
      S.generating = false;
      if (req === _genReq && S.key === key) {
        btn.disabled = false;
        btn.removeAttribute('aria-busy');
        btn.innerHTML = RP_ICONS.sparkles + '<span>' + esc(t('generate')) + '</span>';
        rpToast(t('networkError'));
      }
      return;
    }
    S.generating = false;
    if (req !== _genReq || S.key !== key) return;
    btn.disabled = false;
    btn.removeAttribute('aria-busy');
    btn.innerHTML = RP_ICONS.sparkles + '<span>' + esc(t('generate')) + '</span>';
    if (res.error === 'NO_SELECTION') { rpToast(t('noSelection')); return; }
    if (res.error === 'TOO_BIG') { rpToast(t('selectionTooBig')); return; }
    S.digestParts = res.parts; S.partIdx = 0; S.digestStats = res.stats; S.digestStale = false;
    S.smellScan = res.smells || RPDigest.smellScan(res.sections || []);
    rpRenderTabBody();
    rpToast(S.digestParts.length > 1 ? t('digestParts', { n: S.digestParts.length }) : t('digestReady'));
  }

  function rpSendToLlm(provider, text, fallbackToast) {
    const urls = { claude: 'https://claude.ai/new', chatgpt: 'https://chatgpt.com/', gemini: 'https://gemini.google.com/app' };
    const names = { claude: 'Claude', chatgpt: 'ChatGPT', gemini: 'Gemini' };
    rpCopyText(text, function () { rpToast(fallbackToast); });
    if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.sendMessage) {
      try {
        chrome.runtime.sendMessage({ type: 'RP_SEND_LLM', provider: provider, text: text }, function (res) {
          if (chrome.runtime.lastError || !res || !res.ok) {
            const u = urls[provider];
            if (u) window.open(u, '_blank', 'noopener');
          } else if (res.autofilled) {
            rpToast(t('llmAutofillSent', { name: names[provider] || provider }));
          }
        });
        return;
      } catch (e) {}
    }
    const u = urls[provider];
    if (u) window.open(u, '_blank', 'noopener');
  }

  function rpAnnotatePrFiles() {
    if (!S.pullData || !/\/pull\/\d+\/files/.test(location.pathname)) return;
    const an = rpAnalyzePull();
    if (!an || !an.risks || !an.risks.length) return;
    const riskByFile = new Map();
    an.risks.forEach(function (r) {
      (r.files || []).forEach(function (fp) {
        if (!riskByFile.has(fp)) riskByFile.set(fp, []);
        riskByFile.get(fp).push(r.label.split(' ')[0]);
      });
    });
    if (!riskByFile.size) return;
    document.querySelectorAll('[data-path], .file-header[data-path], .file-info a[title]').forEach(function (el) {
      if (el.dataset.rpPrBadge) return;
      const fp = el.getAttribute('data-path') || el.getAttribute('title') || '';
      const labels = riskByFile.get(fp);
      if (!labels || !labels.length) return;
      el.dataset.rpPrBadge = '1';
      const target = el.classList && el.classList.contains('file-header') ? (el.querySelector('.file-info') || el) : (el.parentElement || el);
      const host = document.createElement('span');
      host.style.display = 'inline-block';
      const sh = host.attachShadow({ mode: 'open' });
      sh.innerHTML = '<style>.rp-prb{font:700 10.5px/1 -apple-system,Segoe UI,sans-serif;color:#FEF2F2;background:#DC2626;border-radius:4px;padding:2px 6px;margin-inline-start:6px;vertical-align:middle;display:inline-block}</style>' +
        '<span class="rp-prb">' + esc(labels[0]) + '</span>';
      target.appendChild(host);
    });
  }

  function rpCopy() {
    const ta = rpEls.root.querySelector('#rpOut');
    const text = ta ? ta.value : '';
    if (!text) return;
    rpCopyText(text, function () { rpToast(t('copied')); });
  }
  function rpCopyText(text, done) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(function () { rpCopyTextFallback(text, done); });
    } else rpCopyTextFallback(text, done);
  }
  function rpCopyTextFallback(text, done) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.cssText = 'position:fixed;top:0;left:-9999px';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); done(); } catch (e) {}
    ta.remove();
  }

  function rpDownload() {
    if (!S.digestParts || !S.digestParts.length) return;
    const ext = { md: 'md', xml: 'xml', json: 'json', llmstxt: 'txt', repomix: 'xml' }[S.settings.format] || 'txt';
    const name = (S.key || 'repo').replace('/', '-') + '-repodest-digest.' + ext;
    const blob = new Blob([S.digestParts[S.partIdx]], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = name;
    document.documentElement.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 500);
  }

  /* =============== misc =============== */
  let _toastTimer = null;
  function rpToast(msg) {
    if (!rpEls.toast) return;
    rpEls.toast.textContent = msg;
    rpEls.toast.classList.add('rp-show');
    clearTimeout(_toastTimer);
    _toastTimer = setTimeout(function () { rpEls.toast.classList.remove('rp-show'); }, 2600);
  }

  function rpUpdateRate(info) {
    if (!rpEls.rate) return;
    if (info.remaining == null) return;
    rpEls.rate.style.display = '';
    rpEls.rateVal.textContent = t('apiLeft') + ': ' + info.remaining;
    const dot = rpEls.rate.querySelector('.dot');
    if (dot) dot.style.background = info.remaining <= 5 ? 'var(--red)' : info.remaining < 20 ? 'var(--yellow)' : 'var(--green)';
  }

  function rpToggle(force) {
    if (!rpEls.panel) return;
    const want = force !== undefined ? force : !S.open;
    S.open = want;
    if (want) {
      if (S.prxFocus) { S.tab = 'prx'; S.prxFocus = false; }
      if (!S.data && !S.loading) rpLoadRepo();
      rpRenderChrome();
      rpRenderTabBody();
      try { rpEls.panel.focus(); } catch (e) {}
    } else {
      if (S.cmdkOpen) rpToggleCmdk(false);
      try { rpEls.fab.focus(); } catch (e) {}
    }
    rpEls.panel.classList.toggle('rp-open', want);
    rpEls.panel.inert = !want;
    rpEls.panel.setAttribute('aria-hidden', want ? 'false' : 'true');
    rpEls.fab.setAttribute('aria-expanded', want ? 'true' : 'false');
  }

  /* =============== command palette (Ctrl+K) =============== */
  function rpCmdkCommands() {
    const goTab = function (tb) { S.tab = tb; rpRenderChrome(); rpRenderTabBody(); };
    const cmds = [
      { id: 'tab-health', label: t('tabHealth'), icon: RP_ICONS.health, run: function () { goTab('health'); } },
      { id: 'tab-digest', label: t('tabDigest'), icon: RP_ICONS.digest, run: function () { goTab('digest'); } },
      { id: 'tab-diagram', label: t('tabDiagram'), icon: RP_ICONS.diagram, run: function () { goTab('diagram'); } },
      { id: 'tab-activity', label: t('tabActivity'), icon: RP_ICONS.activity, run: function () { goTab('activity'); } },
      { id: 'tab-compare', label: t('compareTab'), icon: RP_ICONS.compare, run: function () { goTab('compare'); } }
    ];
    if (S.pull) {
      cmds.splice(3, 0, { id: 'tab-prx', label: t('prTab'), icon: RP_ICONS.prx, run: function () { goTab('prx'); } });
    }
    if (S.data) {
      cmds.push(
        {
          id: 'autofit', label: t('autoFit'), icon: RP_ICONS.bolt,
          run: function () {
            goTab('digest');
            const btn = rpEls.root.querySelector('[data-action="autofit"]');
            if (btn) btn.click();
          }
        },
        {
          id: 'vuln', label: t('secScan'), icon: RP_ICONS.shield,
          run: function () { goTab('health'); rpLoadVulns(); }
        },
        {
          id: 'report', label: t('reportCopy'), icon: RP_ICONS.copy,
          run: function () {
            const h = rpHealth();
            if (h && S.data) rpCopyText(RepodestCore.healthReportMarkdown(S.data.meta, h, S.data.langs), function () { rpToast(t('reportCopied')); });
          }
        },
        {
          id: 'mmd', label: t('diagCopyMmd'), icon: RP_ICONS.diagram,
          run: function () {
            const built = rpGetDiagram();
            if (built) rpCopyText(built.mermaid, function () { rpToast(t('diagCopiedMmd')); });
          }
        }
      );
      if (S.subpath) {
        cmds.push({
          id: 'folder', label: t('digestFolder', { path: S.subpath }), icon: RP_ICONS.folder,
          run: function () {
            goTab('digest');
            const btn = rpEls.root.querySelector('[data-action="digestfolder"]');
            if (btn) btn.click();
          }
        });
      }
    }
    cmds.push(
      { id: 'refresh', label: t('refresh'), icon: RP_ICONS.refresh, run: function () { rpLoadRepo(true); } },
      { id: 'wide', label: t(S.drawerWidth >= 560 ? 'drawerCompact' : 'drawerWide'), icon: S.drawerWidth >= 560 ? RP_ICONS.compact : RP_ICONS.wide, run: function () { rpSaveDrawerWidth(S.drawerWidth >= 560 ? 460 : 620); } },
      {
        id: 'settings', label: t('openSettings'), icon: RP_ICONS.gear,
        run: function () {
          const btn = rpEls.root.querySelector('[data-action="settings"]');
          if (btn) btn.click();
        }
      }
    );
    return cmds;
  }
  function rpCmdkFiltered() {
    const q = (S.cmdkQuery || '').trim().toLowerCase();
    const all = rpCmdkCommands();
    if (!q) return all;
    return all.filter(function (c) { return c.label.toLowerCase().indexOf(q) !== -1 || c.id.indexOf(q) !== -1; });
  }
  function rpRenderCmdkList() {
    if (!rpEls.cmdkList) return;
    const list = rpCmdkFiltered();
    if (S.cmdkIdx >= list.length) S.cmdkIdx = 0;
    if (!list.length) {
      rpEls.cmdkList.innerHTML = '<div class="rp-cmdk-empty">' + esc(t('cmdkEmpty')) + '</div>';
      return;
    }
    rpEls.cmdkList.innerHTML = list.map(function (c, i) {
      return '<button type="button" class="rp-cmdk-item' + (i === S.cmdkIdx ? ' rp-active' : '') + '" data-action="cmdkrun" data-idx="' + i + '">' + c.icon + '<span>' + esc(c.label) + '</span></button>';
    }).join('');
  }
  function rpToggleCmdk(open) {
    if (!rpEls.cmdk) return;
    S.cmdkOpen = !!open;
    rpEls.cmdk.hidden = !S.cmdkOpen;
    if (S.cmdkOpen) {
      S.cmdkQuery = '';
      S.cmdkIdx = 0;
      if (rpEls.cmdkInput) rpEls.cmdkInput.value = '';
      rpRenderCmdkList();
      setTimeout(function () { try { rpEls.cmdkInput.focus(); } catch (e) {} }, 20);
    } else {
      try { rpEls.panel.focus(); } catch (e) {}
    }
  }

  /* =============== messages & soft navigation =============== */
  if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.onMessage) {
    chrome.runtime.onMessage.addListener(function (msg) {
      if (!msg || msg.type !== 'RP_TOGGLE') return;
      if (!rpNeedsUi()) return;
      rpRouteSafe().then(function () { rpToggle(); }, function () {});
    });
  }

  if (typeof window.navigation !== 'undefined' && window.navigation.addEventListener) {
    window.navigation.addEventListener('navigatesuccess', rpRouteDebounced);
  }
  document.addEventListener('turbo:load', rpRouteDebounced);
  document.addEventListener('turbo:render', rpRouteDebounced);
  window.addEventListener('popstate', rpRouteDebounced);
  try {
    const titleEl = document.querySelector('title');
    if (titleEl) new MutationObserver(rpRouteOnTitle).observe(titleEl, { childList: true, subtree: true, characterData: true });
  } catch (e) {}

  /* =============== boot (lazy: non-repo pages stay untouched) =============== */
  let _booted = false, _booting = null;
  function rpNeedsUi() { return !!(rpParseRepo() || rpIsSearchPage()); }
  async function rpEnsureBoot() {
    if (_booted) return;
    if (!_booting) {
      _booting = (async function () {
        S.settings = await RPApi.getSettings();
        RPI18N.init(S.settings.lang);
        rpMount();
        _booted = true;
        /* re-detect theme when GitHub toggles it */
        try {
          const mo = new MutationObserver(function () {
            rpApplyDirTheme();
            if (S.tab === 'diagram' && S.data && !S.loading) rpRenderTabBody();
          });
          mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-color-mode', 'data-dark-theme', 'data-light-theme'] });
        } catch (e) {}
        /* live settings: options page or another tab changed something */
        if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.onChanged) {
          chrome.storage.onChanged.addListener(function (changes, area) {
            if (area !== 'local') return;
            if (!Object.keys(changes).some(function (k) { return k in RPApi.DEFAULT_SETTINGS; })) return;
            RPApi.getSettings({ force: true }).then(function (s) {
              S.settings = s;
              RPI18N.init(s.lang);
              rpRender();
            }, function () {});
          });
        }
        RPApi.maybePrune(14).catch(function () {});
      })();
    }
    try { await _booting; } catch (e) { _booting = null; throw e; }
  }
  async function rpRouteSafe() {
    if (!rpNeedsUi()) {
      if (rpEls.host) rpEls.host.style.display = 'none';
      _repoReq++; _pullReq++; _actReq++; _vulnReq++; _cmpReq++;
      S.loading = false; S.pullLoading = false; S.activityLoading = false; S.vulnLoading = false; S.cmpLoading = false;
      S.key = null;
      return;
    }
    await rpEnsureBoot();
    rpRoute();
  }
  rpRouteSafe().then(function () {
    /* deep link: #repodest opens the sidebar (also used by headless tests) */
    if (rpNeedsUi() && /^#repodest(-open)?$/.test(location.hash)) rpToggle(true);
  }, function () {});
})();
