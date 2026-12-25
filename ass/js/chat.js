(function () {
    "use strict";

    var NAME_KEY = "mellotech_chat_name";
    var MSG_KEY = "mellotech_chat_messages";
    var CLEAR_KEY = "mellotech_chat_cleared_at";
    var CDN = "https://www.gstatic.com/firebasejs/11.6.0/";
    var MAX_MESSAGES = 120;
    var WELCOME = {
        name: "mellotech",
        text: "welcome to the chat. drop your name and a message.",
        time: "system"
    };

    var log = document.getElementById("chat-log");
    var form = document.getElementById("chat-form");
    var nameInput = document.getElementById("chat-name");
    var msgInput = document.getElementById("chat-message");
    var identity = document.getElementById("chat-identity");
    var identityName = document.getElementById("chat-identity-name");
    var changeBtn = document.getElementById("chat-change-name");
    var statusEl = document.querySelector(".chat-status");

    /* Zvuky */
    var clickSound = new Audio("ass/snd/click.mp3");
    clickSound.preload = "auto";
    clickSound.volume = 0.55;
    var bgSound = new Audio("ass/snd/background.mp3");
    bgSound.preload = "auto";
    bgSound.loop = true;
    bgSound.volume = 0.2;
    var bgStarted = false;
    var soundOn = true;
    var lastClickAt = 0;

    function playClick() {
        if (!soundOn) return;
        var t = Date.now();
        if (t - lastClickAt < 60) return; /* neklikej dvakrát za sebou */
        lastClickAt = t;
        try {
            clickSound.currentTime = 0;
            var p = clickSound.play();
            if (p && p.catch) p.catch(function () {});
        } catch (e) { /* autoplay/format blocked */ }
    }

    function startBgSound() {
        if (!soundOn || bgStarted) return;
        bgStarted = true;
        try {
            var p = bgSound.play();
            if (p && p.catch) p.catch(function () { bgStarted = false; });
        } catch (e) { bgStarted = false; }
    }

    /* Kdyby prohlížeč při cvaknutí background pozastavil, hned ho zase spustíme */
    clickSound.addEventListener("play", function () {
        if (soundOn && bgSound.paused) startBgSound();
    });

    /* Background se snaží hrát hned při načtení; prohlížeč ho může povolit až po prvním kliknutí */
    startBgSound();
    ["pointerdown", "keydown", "touchstart", "click"].forEach(function (ev) {
        document.addEventListener(ev, startBgSound, { passive: true });
    });

    /* Cvaknutí při jakémkoliv kliknutí na stránku */
    document.addEventListener("click", playClick, { passive: true });

    if (!log || !form) return;

    var name = "";
    var localMessages = [];
    var pending = [];
    var mode = "local"; /* "local" | "connecting" | "firebase" */
    var dbRef = null;    /* dotaz pro čtení (limitToLast) */
    var writeRef = null; /* reference pro zápis (push) */
    var sending = false;
    var clearedAt = 0;
    var serverOffset = 0;

    function nowMs() {
        return Date.now() + (mode === "firebase" ? serverOffset : 0);
    }

    try {
        name = localStorage.getItem(NAME_KEY) || "";
        localMessages = JSON.parse(localStorage.getItem(MSG_KEY) || "[]");
        if (!Array.isArray(localMessages)) localMessages = [];
        clearedAt = parseInt(localStorage.getItem(CLEAR_KEY) || "0", 10) || 0;
    } catch (e) {
        localMessages = [];
        clearedAt = 0;
    }

    function saveName() {
        try {
            if (name) localStorage.setItem(NAME_KEY, name);
            else localStorage.removeItem(NAME_KEY);
        } catch (e) {
            /* storage might be unavailable */
        }
    }

    function saveLocal() {
        try {
            localStorage.setItem(MSG_KEY, JSON.stringify(localMessages.slice(-100)));
        } catch (e) {
            /* storage might be unavailable */
        }
    }

    function timeNow() {
        var d = new Date();
        return String(d.getHours()).padStart(2, "0") + ":" +
               String(d.getMinutes()).padStart(2, "0");
    }

    function fmtTime(ts) {
        if (typeof ts === "number") {
            var d = new Date(ts);
            if (!isNaN(d.getTime())) {
                return String(d.getHours()).padStart(2, "0") + ":" +
                       String(d.getMinutes()).padStart(2, "0");
            }
        }
        return "--:--";
    }

    function setStatus(label) {
        if (!statusEl) return;
        statusEl.textContent = "";
        var dot = document.createElement("span");
        dot.className = "status-dot";
        dot.setAttribute("aria-hidden", "true");
        statusEl.appendChild(dot);
        statusEl.appendChild(document.createTextNode(label));
    }

    function appendMessage(m) {
        var p = document.createElement("p");
        p.className = "chat-msg";

        var time = document.createElement("span");
        time.className = "chat-time";
        time.textContent = "[" + (m.time || "--:--") + "]";

        var who = document.createElement("span");
        who.className = "chat-name";
        who.textContent = (m.name || "?") + ": ";

        p.appendChild(time);
        p.appendChild(who);
        p.appendChild(document.createTextNode(m.text || ""));
        log.appendChild(p);
        while (log.children.length > MAX_MESSAGES) {
            log.removeChild(log.firstChild);
        }
        log.scrollTop = log.scrollHeight;
    }

    function showWelcome() {
        log.textContent = "";
        appendMessage(WELCOME);
    }

    function clearConversation() {
        clearedAt = nowMs();
        pending = [];
        try { localStorage.setItem(CLEAR_KEY, String(clearedAt)); } catch (e) {}
        localMessages = [];
        saveLocal();
        showWelcome();
        appendMessage({ name: "system", text: "chat cleared. (/clear clear chat, /help commands)", time: timeNow() });
    }

    function runCommand(raw) {
        var cmd = raw.trim().toLowerCase();
        if (cmd === "/clear" || cmd === "clear" || cmd === "/cls") {
            clearConversation();
            return true;
        }
        if (cmd === "/mute") {
            soundOn = false;
            bgSound.pause();
            appendMessage({ name: "system", text: "sound off", time: timeNow() });
            return true;
        }
        if (cmd === "/sound") {
            soundOn = true;
            startBgSound();
            appendMessage({ name: "system", text: "sound on", time: timeNow() });
            return true;
        }
        if (cmd === "/help") {
            appendMessage({ name: "system", text: "commands: /clear, /mute, /sound, /help", time: timeNow() });
            return true;
        }
        return false;
    }

    function updateIdentity() {
        if (name) {
            nameInput.hidden = true;
            identity.hidden = false;
            identityName.textContent = name;
            msgInput.placeholder = "write a message, " + name + "... (/help)";
            msgInput.focus();
        } else {
            nameInput.hidden = false;
            identity.hidden = true;
            msgInput.placeholder = "write a message... (/help)";
        }
    }

    changeBtn.addEventListener("click", function () {
        playClick();
        name = "";
        saveName();
        updateIdentity();
        nameInput.focus();
    });

    function pushRemote(msg) {
        if (!writeRef) return;
        var fb = window.firebase;
        sending = true;
        writeRef.push({
            name: msg.name,
            text: msg.text,
            time: msg.time,
            ts: fb.database.ServerValue.TIMESTAMP
        }).then(function () {
            sending = false;
        }, function (err) {
            sending = false;
            console.error("chat send failed:", err);
            setStatus("offline");
            if (msgInput.value.trim() === "") {
                msgInput.value = msg.text;
            }
        });
    }

    form.addEventListener("submit", function (e) {
        e.preventDefault();

        var text = msgInput.value.trim();
        if (!name) {
            var typedName = nameInput.value.trim().slice(0, 24);
            if (!typedName) {
                nameInput.focus();
                return;
            }
            name = typedName;
            saveName();
            updateIdentity();
        }
        if (!text || sending) {
            msgInput.focus();
            return;
        }

        if (runCommand(text)) {
            playClick();
            msgInput.value = "";
            msgInput.focus();
            return;
        }

        var msg = { name: name, text: text.slice(0, 240), time: timeNow(), ts: nowMs() };
        msgInput.value = "";
        playClick();

        if (mode === "firebase") {
            pushRemote(msg);
        } else if (mode === "connecting") {
            pending.push(msg);
        } else {
            localMessages.push(msg);
            saveLocal();
            appendMessage(msg);
        }
        msgInput.focus();
    });

    function loadScript(src) {
        return new Promise(function (resolve, reject) {
            var s = document.createElement("script");
            s.src = src;
            s.onload = resolve;
            s.onerror = reject;
            document.head.appendChild(s);
        });
    }

    function startLocal() {
        mode = "local";
        dbRef = null;
        writeRef = null;
        localMessages = localMessages.filter(function (m) {
            return (m.ts || 0) > clearedAt;
        });
        if (localMessages.length === 0) {
            localMessages = [WELCOME];
        }
        pending.forEach(function (msg) {
            localMessages.push(msg);
        });
        pending = [];
        saveLocal();
        log.textContent = "";
        localMessages.forEach(appendMessage);
        setStatus("local");
    }

    function startFirebase(cfg) {
        mode = "connecting";
        showWelcome();
        setStatus("connecting...");

        return Promise.all([
            loadScript(CDN + "firebase-app-compat.js"),
            loadScript(CDN + "firebase-auth-compat.js"),
            loadScript(CDN + "firebase-database-compat.js")
        ]).then(function () {
            var fb = window.firebase;
            if (!fb) throw new Error("Firebase SDK failed to load");
            if (!fb.apps.length) fb.initializeApp(cfg);

            return fb.auth().signInAnonymously().then(function () {
                fb.database().ref(".info/serverTimeOffset").on("value", function (s) {
                    serverOffset = Number(s.val()) || 0;
                });
                writeRef = fb.database().ref("messages");
                return writeRef.orderByChild("ts").limitToLast(100);
            }).then(function (query) {
                mode = "firebase";
                dbRef = query;
                query.on("value", function (snap) {
                    showWelcome();
                    snap.forEach(function (child) {
                        var m = child.val() || {};
                        if (clearedAt && !(typeof m.ts === "number" && m.ts > clearedAt)) return;
                        appendMessage({
                            name: String(m.name || "?").slice(0, 24),
                            text: String(m.text || "").slice(0, 240),
                            time: m.time || fmtTime(m.ts)
                        });
                    });
                }, function (err) {
                    console.error("chat read failed:", err);
                    setStatus("offline");
                });
                setStatus("online");
                pending.forEach(pushRemote);
                pending = [];
            });
        }).catch(function (err) {
            console.error("firebase chat unavailable, falling back to local:", err);
            startLocal();
        });
    }

    updateIdentity();

    var cfg = window.MELLOTECH_FIREBASE_CONFIG || {};
    if (cfg.apiKey && cfg.databaseURL && cfg.projectId) {
        startFirebase(cfg);
    } else {
        startLocal();
    }
})();
