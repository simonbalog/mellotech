(function () {
    "use strict";

    var NAME_KEY = "mellotech_chat_name";
    var MSG_KEY = "mellotech_chat_messages";

    var log = document.getElementById("chat-log");
    var form = document.getElementById("chat-form");
    var nameInput = document.getElementById("chat-name");
    var msgInput = document.getElementById("chat-message");
    var identity = document.getElementById("chat-identity");
    var identityName = document.getElementById("chat-identity-name");
    var changeBtn = document.getElementById("chat-change-name");

    if (!log || !form) return;

    var name = "";
    var messages = [];

    try {
        name = localStorage.getItem(NAME_KEY) || "";
        messages = JSON.parse(localStorage.getItem(MSG_KEY) || "[]");
        if (!Array.isArray(messages)) messages = [];
    } catch (e) {
        messages = [];
    }

    if (messages.length === 0) {
        messages = [{
            name: "mellotech",
            text: "welcome to the chat. drop your name and a message.",
            time: "system"
        }];
    }

    function save() {
        try {
            localStorage.setItem(MSG_KEY, JSON.stringify(messages.slice(-100)));
            if (name) localStorage.setItem(NAME_KEY, name);
        } catch (e) {
            /* storage might be unavailable */
        }
    }

    function timeNow() {
        var d = new Date();
        return String(d.getHours()).padStart(2, "0") + ":" +
               String(d.getMinutes()).padStart(2, "0");
    }

    function render() {
        log.textContent = "";
        messages.forEach(function (m) {
            var p = document.createElement("p");
            p.className = "chat-msg";

            var time = document.createElement("span");
            time.className = "chat-time";
            time.textContent = "[" + (m.time || "--:--") + "]";

            var who = document.createElement("span");
            who.className = "chat-name";
            who.textContent = m.name + ": ";

            p.appendChild(time);
            p.appendChild(who);
            p.appendChild(document.createTextNode(m.text));
            log.appendChild(p);
        });
        log.scrollTop = log.scrollHeight;
    }

    function updateIdentity() {
        if (name) {
            nameInput.hidden = true;
            identity.hidden = false;
            identityName.textContent = name;
            msgInput.placeholder = "write a new message, " + name + "...";
            msgInput.focus();
        } else {
            nameInput.hidden = false;
            identity.hidden = true;
            msgInput.placeholder = "write a message...";
        }
    }

    changeBtn.addEventListener("click", function () {
        name = "";
        try { localStorage.removeItem(NAME_KEY); } catch (e) {}
        updateIdentity();
        nameInput.focus();
    });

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
            save();
            updateIdentity();
        }
        if (!text) {
            msgInput.focus();
            return;
        }

        messages.push({ name: name, text: text.slice(0, 240), time: timeNow() });
        save();
        render();
        msgInput.value = "";
        msgInput.focus();
    });

    updateIdentity();
    render();
})();
