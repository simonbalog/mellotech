/* Přechod mezi stránkami bez nového načtení, aby se nepřerušila hudba.
   Vymění se jen obsah (.page), třída <html>, titulek a vložené styly.
   Navštívené stránky zůstávají v paměti, takže chat běží dál i s rozepsanou
   zprávou. Když se cokoli nepovede, odkaz se otevře normálně. */
(function () {
    "use strict";

    if (!window.fetch || !window.DOMParser || !history.pushState) return;

    var pages = {};
    var loaded = {};
    var current = key(location.href);
    var request = 0;

    function key(href) {
        var u = new URL(href, location.href);
        return u.origin + u.pathname.replace(/index\.html$/, "");
    }

    function read(doc) {
        return {
            el: doc.querySelector(".page"),
            cls: doc.documentElement.className,
            title: doc.title,
            styles: Array.prototype.slice.call(doc.head.querySelectorAll("style")),
            scripts: Array.prototype.map.call(doc.querySelectorAll("script[src]"), function (s) {
                return s.getAttribute("src");
            })
        };
    }

    /* skripty stránky (chat) spustit jen jednou a v pořadí */
    function runScripts(list) {
        return list.reduce(function (prev, src) {
            return prev.then(function () {
                if (loaded[src]) return;
                loaded[src] = true;
                return new Promise(function (done) {
                    var s = document.createElement("script");
                    s.src = src;
                    s.onload = s.onerror = done;
                    document.body.appendChild(s);
                });
            });
        }, Promise.resolve());
    }

    function show(k, page) {
        var old = pages[current];
        old.scroll = window.scrollY;
        old.styles.forEach(function (s) { s.remove(); });
        page.styles.forEach(function (s) { document.head.appendChild(s); });
        document.documentElement.className = page.cls;
        document.title = page.title;
        old.el.replaceWith(page.el);
        current = k;
        var chatLog = document.getElementById("chat-log");
        if (chatLog) chatLog.scrollTop = chatLog.scrollHeight;
        return runScripts(page.scripts);
    }

    function go(href, push) {
        var k = key(href);
        var id = ++request;
        if (k === current) return;
        var ready = pages[k] ? Promise.resolve(pages[k]) : fetch(href).then(function (r) {
            if (!r.ok) throw new Error("HTTP " + r.status);
            return r.text();
        }).then(function (html) {
            var page = read(new DOMParser().parseFromString(html, "text/html"));
            if (!page.el) throw new Error("no .page");
            pages[k] = page;
            return page;
        });
        ready.then(function (page) {
            if (id !== request) return; /* mezitím se kliklo jinam */
            if (push) history.pushState(null, "", href);
            show(k, page);
            window.scrollTo(0, push ? 0 : page.scroll || 0);
        }).catch(function () {
            if (id === request) location.href = href;
        });
    }

    pages[current] = read(document);
    pages[current].scripts.forEach(function (src) { loaded[src] = true; });

    document.addEventListener("click", function (e) {
        var a = e.target.closest && e.target.closest("a[href]");
        if (!a || e.defaultPrevented || e.button !== 0 || a.target || a.hasAttribute("download") ||
            e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
        var u = new URL(a.href, location.href);
        if (u.origin !== location.origin || u.hash || !/(\/|\.html)$/.test(u.pathname)) return;
        e.preventDefault();
        go(a.href, true);
    });

    window.addEventListener("popstate", function () { go(location.href, false); });
})();
