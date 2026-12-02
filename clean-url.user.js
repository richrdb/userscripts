// ==UserScript==
// @name         Clean URL
// @version      2.2.1
// @description  Shortens shareable URLs and strips leftover query junk.
// @downloadURL  https://raw.githubusercontent.com/richrdb/userscripts/main/clean-url.user.js
// @updateURL    https://raw.githubusercontent.com/richrdb/userscripts/main/clean-url.user.js
// @match        *://*/*
// @run-at       document-idle
// @grant        none
// @noframes
// ==/UserScript==

(() => {
    'use strict';

    // [host, pathRegex, replacement, keepParams, skipIfParam?] or [host, stripParams]
    const RULES = [
        [/(^|\.)amazon\.(com|[a-z]{2}|co\.[a-z]{2}|com\.[a-z]{2})$/, /^.*\/(?:dp|gp\/product|gp\/aw\/d|o\/ASIN)\/([A-Z0-9]{10})(?:\/.*)?$/, '/dp/$1', []],
        [/(^|\.)ebay\.(com|[a-z]{2}|co\.[a-z]{2}|com\.[a-z]{2})$/, /^\/itm\/(?:[^/]+\/)?(\d{9,})\/?$/, '/itm/$1', ['var']],
        [/(^|\.)aliexpress\.(com|us|ru)$/, /^\/(?:item|i)\/\d+\.html$/, '$&', []],
        [/(^|\.)etsy\.com$/, /^\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?listing\/(\d+)(?:\/.*)?$/, '/listing/$1', []],
        [/(^|\.)youtube(?:-nocookie)?\.com$/, ['si', 'pp', 'feature']],
        [/(^|\.)reddit\.com$/, /^\/(?:r|u|user)\/[^/]+\/comments\/([a-z0-9]+)\/[^/]*\/([a-z0-9]+)\/?$/, '/comments/$1/_/$2', ['context']],
        [/(^|\.)reddit\.com$/, /^\/(?:r|u|user)\/[^/]+\/comments\/([a-z0-9]+)(?:\/[^/]*)?\/?$/, '/comments/$1', []],
        [/(^|\.)reddit\.com$/, ['share_id', 'rdt']],
        [/(^|\.)(stackoverflow|stackexchange|superuser|serverfault|askubuntu)\.com$/, /^\/questions\/\d+\/[^/]+\/(\d+)\/?$/, '/a/$1', []],
        [/(^|\.)(stackoverflow|stackexchange|superuser|serverfault|askubuntu)\.com$/, /^\/questions\/(\d+)(?:\/[^/]*)?\/?$/, '/q/$1', [], 'page'],
        [/(^|\.)(x|twitter)\.com$/, /^\/\w+\/status\/\d+(?:\/(?:photo|video)\/\d+)?\/?$/, '$&', []],
        [/^store\.steampowered\.com$/, /^\/(app|sub|bundle)\/(\d+)(?:\/[^/]*)?\/?$/, '/$1/$2', []],
        [/^apps\.apple\.com$/, /^\/([a-z]{2})\/app\/[^/]+\/(id\d+)$/, '/$1/app/$2', []],
        [/^play\.google\.com$/, /^\/store\/apps\/details$/, '$&', ['id']],
        [/(^|\.)linkedin\.com$/, /^\/jobs\/view\/(?:[^/]*-)?(\d+)\/?$/, '/jobs/view/$1', []],
        [/(^|\.)goodreads\.com$/, /^\/book\/show\/(\d+)[^/]*$/, '/book/show/$1', []],
        [/(^|\.)tiktok\.com$/, /^\/@[^/]+\/(?:video|photo)\/\d+\/?$/, '$&', []],
        [/^open\.spotify\.com$/, ['si']],
        [/(^|\.)instagram\.com$/, ['igsh']],
    ];

    const rules = RULES.filter(([host]) => host.test(location.hostname));
    if (!rules.length) return;

    function filterQuery(search, keepFn) {
        if (search.length < 2) return search;
        const parts = search.slice(1).split('&');
        const kept = parts.filter((part) => {
            if (!part) return true;
            let name = part.split('=')[0].replace(/\+/g, ' ');
            try { name = decodeURIComponent(name); } catch { /* compare as is */ }
            return keepFn(name.toLowerCase());
        });
        if (kept.length === parts.length) return search;
        return kept.length ? `?${kept.join('&')}` : '';
    }

    let busy = false;
    function update() {
        if (busy) return;
        try {
            const url = new URL(location.href);
            let path = url.pathname;
            let search = url.search;

            for (const [, match, repl, keep, skipParam] of rules) {
                if (Array.isArray(match)) {
                    search = filterQuery(search, (name) => !match.includes(name));
                    continue;
                }
                if (!match.test(path) || (skipParam && url.searchParams.has(skipParam))) continue;
                path = path.replace(match, repl);
                search = filterQuery(search, (name) => keep.includes(name));
                break;
            }

            if (path === url.pathname && search === url.search) return;
            busy = true;
            history.replaceState(history.state, '', url.origin + path + search + url.hash);
        } catch { /* ignore */ } finally {
            busy = false;
        }
    }

    update();
    if (window.navigation) navigation.addEventListener('currententrychange', update);
    else addEventListener('popstate', update);
})();
