'use strict';
/* ============================================================
   Repodest for GitHub — tiny lazy boot loader (~1.5 KB)
   Runs on https://github.com/* and requests full bundle injection
   only when the user lands on a repo, PR, or repo-search route.
   ============================================================ */
(function () {
  if (window.__RP_BOOT_LOADED__) return;
  window.__RP_BOOT_LOADED__ = true;

  const RESERVED = new Set(['orgs', 'organizations', 'users', 'topics', 'notifications', 'settings',
    'marketplace', 'apps', 'sessions', 'new', 'login', 'logout', 'signup', 'explore', 'dashboard',
    'trending', 'collections', 'events', 'about', 'pricing', 'features', 'enterprise', 'security',
    'customer-stories', 'readme', 'site-policy', 'site-map', 'sponsors', 'gist', 'pulls', 'issues',
    'search', 'codespaces', 'contact', 'join', 'fightcoronavirus', 'company', 'careers', 'press',
    'atom', 'git-guide', 'open-source', 'personal', 'organizations-plan',
    'stars', 'advisories', 'copilot', 'solutions', 'resources', 'discussions', 'account', 'watching', 'edu', 'why-github']);

  function needsApp() {
    if (location.pathname === '/search' && new URLSearchParams(location.search).get('type') === 'repositories') {
      return true;
    }
    const m = location.pathname.match(/^\/([\w.-]+)\/([\w.-]+?)(?:\.git)?(?:$|\/)/);
    return !!(m && !RESERVED.has(m[1].toLowerCase()));
  }

  let requested = false;
  function maybeBoot() {
    if (window.__RP_LOADED__ || requested || !needsApp()) return;
    if (typeof chrome === 'undefined' || !chrome.runtime || !chrome.runtime.sendMessage) return;
    requested = true;
    try {
      chrome.runtime.sendMessage({ type: 'RP_ENSURE_APP' }, function (res) {
        if (chrome.runtime.lastError || !res || !res.ok) requested = false;
      });
    } catch (e) {
      requested = false;
    }
  }

  if (typeof window.navigation !== 'undefined' && window.navigation.addEventListener) {
    window.navigation.addEventListener('navigatesuccess', maybeBoot);
  }
  document.addEventListener('turbo:load', maybeBoot);
  document.addEventListener('turbo:render', maybeBoot);
  window.addEventListener('popstate', maybeBoot);
  maybeBoot();
})();
