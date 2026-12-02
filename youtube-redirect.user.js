// ==UserScript==
// @name         YouTube Auto Redirect
// @version      1.1.1
// @description  Instantly skips YouTube's external link warning page.
// @downloadURL  https://raw.githubusercontent.com/richrdb/userscripts/main/youtube-redirect.user.js
// @updateURL    https://raw.githubusercontent.com/richrdb/userscripts/main/youtube-redirect.user.js
// @match        *://*.youtube.com/redirect*
// @run-at       document-start
// @grant        none
// ==/UserScript==

(() => {
    'use strict';
    const target = new URLSearchParams(location.search).get('q');
    if (!target) return;
    try {
        const url = new URL(target);
        if (url.protocol === 'http:' || url.protocol === 'https:') location.replace(url.href);
    } catch { /* ignore invalid URLs */ }
})();
