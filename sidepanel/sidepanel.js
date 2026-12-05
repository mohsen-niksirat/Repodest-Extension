'use strict';
/* ============================================================
   Repodest for GitHub — Native Side Panel / Firefox Sidebar
   Syncs with active GitHub tab or manual owner/repo lookup.
   ============================================================ */
(function () {
  const S = { owner: null, repo: null, ref: null, pull: null, data: null, loading: false, error: null, recent: [], settings: null };
  const esc = RepodestCore.esc;
  const fmt = RepodestCore.fmt;
  const fmtSize = RepodestCore.fmtSize;
  const t = function (k, args) { return RPI18N.t(k, args || {}); };

  const elRepo = document.getElementById('spRepo');
  const elMain = document.getElementById('spMain');
  const elInput = document.getElementById('spInput');
  const elToast = document.getElementById('spToast');
  let toastTimer = null;

  function showToast(msg) {
    elToast.textContent = msg;
    elToast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { elToast.classList.remove('show'); }, 2400);
  }

  function applyThemeAndLang(s) {
    RPI18N.init(s.lang);
    document.documentElement.lang = RPI18N.isRTL() ? 'fa' : 'en';
    document.documentElement.dir = RPI18N.isRTL() ? 'rtl' : 'ltr';
    let theme = s.theme;
    if (theme !== 'dark' && theme !== 'dark-dimmed' && theme !== 'light') {
      const prefersLight = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-color-scheme: light)').matches;
      theme = prefersLight ? 'light' : 'dark';
    }
    document.documentElement.setAttribute('data-theme', theme);
  }

  function parseGitHubTabUrl(raw) {
    if (!raw || !/^https:\/\/github\.com\//i.test(raw)) return null;
    try {
      const u = new URL(raw);
      const m = u.pathname.match(/^\/([\w.-]+)\/([\w.-]+?)(?:\.git)?(?:$|\/(.*))/);
      if (!m) return null;
      const reserved = new Set(['orgs', 'organizations', 'users', 'topics', 'notifications', 'settings', 'marketplace', 'apps', 'explore', 'dashboard', 'search', 'pulls', 'issues']);
      if (reserved.has(m[1].toLowerCase())) return null;
      const rest = m[3] || '';
      const pm = rest.match(/^pull\/(\d+)(?:$|\/)/);
      const tm = rest.match(/^(?:tree|blob)\/([^/]+)/);
      return { owner: m[1], repo: m[2], pull: pm ? parseInt(pm[1], 10) : null, ref: tm ? decodeURIComponent(tm[1]) : null };
    } catch (e) { return null; }
  }

  async function loadRecent() {
    try {
      const o = await RPApi.storeGet('rp_recent');
      S.recent = Array.isArray(o && o.rp_recent) ? o.rp_recent : [];
    } catch (e) { S.recent = []; }
  }

  async function loadTarget(owner, repo, ref, pull, force) {
    S.owner = owner; S.repo = repo; S.ref = ref || null; S.pull = pull || null;
    S.loading = true; S.error = null; S.data = null;
    elRepo.textContent = owner + '/' + repo + (S.ref ? ' @ ' + S.ref : '');
    render();
    try {
      S.data = await RPApi.fetchRepo(owner, repo, { force: !!force, ref: S.ref || undefined });
      S.loading = false;
    } catch (e) {
      S.loading = false;
      S.error = (e && e.code) || 'NETWORK';
    }
    render();
  }

  async function syncActiveTab() {
    if (typeof chrome === 'undefined' || !chrome.tabs || !chrome.tabs.query) return;
    try {
      const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
      const parsed = tabs && tabs[0] && parseGitHubTabUrl(tabs[0].url);
      if (parsed && (parsed.owner !== S.owner || parsed.repo !== S.repo || parsed.ref !== S.ref || parsed.pull !== S.pull)) {
        await loadTarget(parsed.owner, parsed.repo, parsed.ref, parsed.pull, false);
      } else if (!S.owner) {
        render();
      }
    } catch (e) { render(); }
  }

  function render() {
    if (S.loading) {
      elMain.innerHTML = '<div class="sp-card">' + esc(t('loading')) + '</div>';
      return;
    }
    if (S.error) {
      elMain.innerHTML = '<div class="sp-card"><b>' + esc(t('error')) + '</b><p style="margin-top:4px;color:var(--text2)">' + esc(S.error === 'NOT_FOUND' ? t('notFound') : S.error === 'RATE_LIMIT' ? t('rateLimited') : t('networkError')) + '</p></div>';
      return;
    }
    if (!S.data || !S.data.meta) {
      const chips = S.recent.slice(0, 8).map(function (r) {
        return '<button type="button" class="sp-chip" data-repo="' + esc(r.full) + '">' + esc(r.full) + (r.score != null ? ' · ' + r.score : '') + '</button>';
      }).join('');
      elMain.innerHTML = '<div class="sp-empty"><div>' + esc(t('tagline')) + '</div>' +
        (chips ? '<div class="sp-chips" style="justify-content:center;margin-top:12px">' + chips + '</div>' : '') +
        '</div>';
      return;
    }

    const m = S.data.meta;
    const paths = (S.data.tree && S.data.tree.tree || []).map(function (f) { return f.path; });
    const h = RepodestCore.healthCheckPaths(paths, m);
    const hy = RepodestCore.securityHygieneScan(paths);
    const color = h.score >= 80 ? 'var(--green)' : h.score >= 60 ? 'var(--yellow)' : 'var(--red)';
    const C = 144.51, off = C - (C * h.score / 100);
    const checkKeys = ['checkDescription', 'checkTopics', 'checkLicense', 'checkReadme', 'checkGitignore', 'checkCI', 'checkTests', 'checkDocs', 'checkContributing', 'checkActive'];

    const checksHtml = h.items.map(function (c, i) {
      return '<div class="sp-chk ' + (c.ok ? 'ok' : 'bad') + '"><span>' + esc(t(checkKeys[i])) + '</span><b>' + (c.ok ? '✓' : '✗') + '</b></div>';
    }).join('');

    const webUrl = 'https://mohsen-niksirat.github.io/Repodest/?repo=' + encodeURIComponent(m.full_name);

    elMain.innerHTML =
      '<section class="sp-card">' +
      '  <div class="sp-scorebar">' +
      '    <div class="sp-ring">' +
      '      <svg width="58" height="58" viewBox="0 0 58 58"><circle cx="29" cy="29" r="23" fill="none" stroke="var(--bg3)" stroke-width="5"/><circle cx="29" cy="29" r="23" fill="none" stroke="' + color + '" stroke-width="5" stroke-linecap="round" stroke-dasharray="' + C + '" stroke-dashoffset="' + off + '"/></svg>' +
      '      <div class="sp-ringnum" style="color:' + color + '">' + h.score + '</div>' +
      '    </div>' +
      '    <div>' +
      '      <div class="sp-verdict" style="color:' + color + '">' + esc(h.score >= 80 ? t('excellent') : h.score >= 60 ? t('decent') : t('needsLove')) + '</div>' +
      '      <div class="sp-sub">' + esc(S.data.branch) + ' · ' + esc(t('hygieneTitle')) + ': ' + hy.score + '/100</div>' +
      '    </div>' +
      '  </div>' +
      '  <div class="sp-facts">' +
      '    <div class="sp-fact"><b>' + fmt(m.stargazers_count) + '</b><span>' + esc(t('stars')) + '</span></div>' +
      '    <div class="sp-fact"><b>' + fmt(m.forks_count) + '</b><span>' + esc(t('forks')) + '</span></div>' +
      '    <div class="sp-fact"><b>' + fmtSize((m.size || 0) * 1024) + '</b><span>' + esc(t('size')) + '</span></div>' +
      '  </div>' +
      '  <div class="sp-checks">' + checksHtml + '</div>' +
      '</section>' +
      '<section class="sp-card sp-actions">' +
      '  <button type="button" id="spAutoDigest" class="btn">' + esc(t('autoFit')) + ' + ' + esc(t('copy')) + '</button>' +
      '  <button type="button" id="spCopyReport" class="btn ghost">' + esc(t('reportCopy')) + '</button>' +
      '  <a class="btn ghost" style="text-decoration:none" href="' + esc(webUrl) + '" target="_blank" rel="noopener noreferrer">' + esc(t('webVersion')) + ' ↗</a>' +
      '</section>';
  }

  document.getElementById('spForm').addEventListener('submit', function (e) {
    e.preventDefault();
    const parsed = RepodestCore.parseRepoInput(elInput.value.trim());
    if (!parsed) { showToast(t('invalidInput')); return; }
    loadTarget(parsed.owner, parsed.repo, null, null, false);
  });

  document.getElementById('spRefresh').addEventListener('click', function () {
    if (S.owner && S.repo) loadTarget(S.owner, S.repo, S.ref, S.pull, true);
    else syncActiveTab();
  });

  document.getElementById('openSettings').addEventListener('click', function () {
    if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.openOptionsPage) chrome.runtime.openOptionsPage();
  });

  document.getElementById('openDrawer').addEventListener('click', async function () {
    if (typeof chrome === 'undefined' || !chrome.tabs || !chrome.tabs.query) return;
    try {
      const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
      const tab = tabs && tabs[0];
      if (!tab || tab.id == null) return;
      chrome.tabs.sendMessage(tab.id, { type: 'RP_TOGGLE' }, function () {
        if (chrome.runtime.lastError) showToast(t('tagline'));
      });
    } catch (e) {}
  });

  elMain.addEventListener('click', async function (e) {
    const chip = e.target.closest('[data-repo]');
    if (chip) {
      const parts = chip.dataset.repo.split('/');
      if (parts.length === 2) loadTarget(parts[0], parts[1], null, null, false);
      return;
    }
    if (e.target.id === 'spCopyReport' && S.data) {
      const paths = (S.data.tree && S.data.tree.tree || []).map(function (f) { return f.path; });
      const h = RepodestCore.healthCheckPaths(paths, S.data.meta);
      const md = RepodestCore.healthReportMarkdown(S.data.meta, h, S.data.langs);
      await navigator.clipboard.writeText(md);
      showToast(t('reportCopied'));
      return;
    }
    if (e.target.id === 'spAutoDigest' && S.data) {
      const btn = e.target;
      btn.disabled = true;
      const st = S.settings || await RPApi.getSettings();
      const picked = RPDigest.autoFitSelection(S.data.tree, st.model);
      const res = await RPDigest.generate(
        { meta: S.data.meta, branch: S.data.branch, tree: S.data.tree, sel: new Set(picked) },
        { preset: st.preset, format: st.format, model: st.model, shrink: st.shrink, sigonly: st.sigonly, readme: st.readme, tree: st.tree, customTask: st.customTask }
      );
      btn.disabled = false;
      if (res && res.parts && res.parts.length) {
        await navigator.clipboard.writeText(res.parts[0]);
        showToast(t('digestReady'));
      }
    }
  });

  if (typeof chrome !== 'undefined' && chrome.tabs) {
    if (chrome.tabs.onActivated) chrome.tabs.onActivated.addListener(syncActiveTab);
    if (chrome.tabs.onUpdated) chrome.tabs.onUpdated.addListener(function (_, info) {
      if (info.url || info.status === 'complete') syncActiveTab();
    });
  }

  (async function init() {
    S.settings = await RPApi.getSettings();
    applyThemeAndLang(S.settings);
    await loadRecent();
    await syncActiveTab();
  })();
})();
