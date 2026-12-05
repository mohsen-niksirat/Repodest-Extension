'use strict';
/* ============================================================
   Repodest for GitHub — background service worker (MV3)
   Toolbar click / Alt+R → toggle the sidebar in the active tab.
   If the content script is not injected yet (page was open
   before install), inject it via activeTab + scripting, then
   toggle. No broad host permissions required.
   ============================================================ */
const CONTENT_FILES = [
  'lib/core.js',
  'lib/i18n.js',
  'lib/api.js',
  'lib/digest.js',
  'content/sidebar.css.js',
  'content/content.js'
];

async function toggleInTab(tab) {
  if (!tab || tab.id == null) return;
  try {
    await chrome.tabs.sendMessage(tab.id, { type: 'RP_TOGGLE' });
  } catch (e) {
    /* receiver missing → content script not injected; inject only on GitHub pages */
    if (!tab.url || !/^https:\/\/github\.com\//.test(tab.url)) return;
    try {
      await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: CONTENT_FILES });
      await chrome.tabs.sendMessage(tab.id, { type: 'RP_TOGGLE' });
    } catch (e2) {
      /* not a page we can touch (chrome://, web store, etc.) — ignore */
    }
  }
}

chrome.action.onClicked.addListener(toggleInTab);

const LLM_PROVIDERS = {
  claude: { url: 'https://claude.ai/new', origin: 'https://claude.ai/*' },
  chatgpt: { url: 'https://chatgpt.com/', origin: 'https://chatgpt.com/*' },
  gemini: { url: 'https://gemini.google.com/app', origin: 'https://gemini.google.com/*' }
};

function rpWaitTabComplete(tabId, timeoutMs) {
  return new Promise(function (resolve) {
    let done = false;
    function finish() {
      if (done) return;
      done = true;
      clearTimeout(timer);
      chrome.tabs.onUpdated.removeListener(onUpd);
      resolve();
    }
    function onUpd(id, info) {
      if (id === tabId && info.status === 'complete') finish();
    }
    const timer = setTimeout(finish, timeoutMs || 15000);
    chrome.tabs.onUpdated.addListener(onUpd);
  });
}

function rpAutofillLlmPage(text) {
  const SELECTORS = [
    'div.ProseMirror[contenteditable="true"]',
    '#prompt-textarea',
    'rich-textarea .ql-editor',
    'div[contenteditable="true"][role="textbox"]',
    'textarea'
  ];
  let tries = 0;
  function attempt() {
    let el = null;
    for (let i = 0; i < SELECTORS.length; i++) {
      const candidate = document.querySelector(SELECTORS[i]);
      if (candidate && candidate.offsetParent !== null) { el = candidate; break; }
    }
    if (!el) {
      if (++tries < 12) setTimeout(attempt, 400);
      return;
    }
    el.focus();
    if (text.length > 35000 && typeof DataTransfer !== 'undefined' && typeof ClipboardEvent !== 'undefined') {
      try {
        const dt = new DataTransfer();
        dt.items.add(new File([text], 'repodest-digest.md', { type: 'text/markdown' }));
        el.dispatchEvent(new ClipboardEvent('paste', { bubbles: true, cancelable: true, clipboardData: dt }));
        return;
      } catch (e) {}
    }
    if (el.tagName === 'TEXTAREA') {
      const desc = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value');
      if (desc && desc.set) desc.set.call(el, text);
      else el.value = text;
      el.dispatchEvent(new Event('input', { bubbles: true }));
    } else {
      el.textContent = text;
      el.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText', data: text }));
    }
  }
  attempt();
}

/* ---------- OSV.dev, LLM autofill & options bridge ----------
   The content script asks the service worker to POST to
   api.osv.dev (page-CSP-safe), open the options page, or
   open & autofill an LLM tab when optional permission is granted. */
chrome.runtime.onMessage.addListener(function (msg, sender, sendResponse) {
  if (msg && msg.type === 'RP_ENSURE_APP') {
    const tab = sender && sender.tab;
    if (!tab || tab.id == null || !tab.url || !/^https:\/\/github\.com\//.test(tab.url)) {
      sendResponse({ ok: false });
      return false;
    }
    chrome.scripting.executeScript({ target: { tabId: tab.id }, files: CONTENT_FILES })
      .then(function () { sendResponse({ ok: true }); })
      .catch(function () { sendResponse({ ok: false }); });
    return true;
  }
  if (msg && msg.type === 'RP_OPEN_OPTIONS') {
    try {
      chrome.runtime.openOptionsPage();
      sendResponse({ ok: true });
    } catch (e) {
      sendResponse({ ok: false });
    }
    return false;
  }
  if (msg && msg.type === 'RP_SEND_LLM') {
    const prov = LLM_PROVIDERS[msg.provider];
    if (!prov) { sendResponse({ ok: false, autofilled: false }); return false; }
    (async function () {
      let granted = false;
      try {
        granted = !!(chrome.permissions && await chrome.permissions.contains({ origins: [prov.origin] }));
      } catch (e) { granted = false; }
      const tab = await chrome.tabs.create({ url: prov.url });
      if (!granted || !tab || tab.id == null || !msg.text) {
        sendResponse({ ok: true, autofilled: false });
        return;
      }
      await rpWaitTabComplete(tab.id, 15000);
      try {
        await chrome.scripting.executeScript({
          target: { tabId: tab.id },
          func: rpAutofillLlmPage,
          args: [String(msg.text)]
        });
        sendResponse({ ok: true, autofilled: true });
      } catch (e) {
        sendResponse({ ok: true, autofilled: false });
      }
    })().catch(function () { sendResponse({ ok: false, autofilled: false }); });
    return true;
  }
  if (msg && msg.type === 'RP_OSV') {
    const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 20000) : null;
    fetch('https://api.osv.dev/v1/querybatch', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: msg.body,
      signal: ctrl ? ctrl.signal : undefined
    })
      .then(function (r) {
        if (!r.ok) {
          sendResponse({ ok: false, results: null, code: 'HTTP_' + r.status });
          return;
        }
        return r.json().then(function (j) {
          sendResponse({ ok: true, results: j && j.results ? j.results : null, code: null });
        }, function () {
          sendResponse({ ok: false, results: null, code: 'BAD_JSON' });
        });
      })
      .catch(function () { sendResponse({ ok: false, code: 'NETWORK' }); })
      .then(function () { if (timer) clearTimeout(timer); });
    return true;
  }
});
