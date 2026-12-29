/* Hudba na pozadí a zvuk kliknutí – společné pro všechny stránky.
   Přechod mezi stránkami řeší nav.js bez nového načtení, takže hudba hraje dál.
   Po obnovení stránky (F5) se naváže tam, kde skončila. */
(function () {
    "use strict";

    var POS_KEY = "mellotech_music_pos";
    var CLICK_SRC = "assets/audio/click.mp3";
    var bgSound = new Audio("assets/audio/background.mp3");
    bgSound.preload = "auto";
    bgSound.loop = true;
    bgSound.volume = 0.2;
    var bgStarted = false;
    var soundOn = true;
    var lastClickAt = 0;

    try {
        var pos = parseFloat(sessionStorage.getItem(POS_KEY));
        if (pos > 0) bgSound.currentTime = pos;
    } catch (e) { /* storage might be unavailable */ }

    window.addEventListener("pagehide", function () {
        try { sessionStorage.setItem(POS_KEY, String(bgSound.currentTime)); } catch (e) {}
    });

    function startBgSound() {
        if (!soundOn || bgStarted) return;
        bgStarted = true;
        try {
            var p = bgSound.play();
            if (p && p.catch) p.catch(function () { bgStarted = false; });
        } catch (e) { bgStarted = false; }
    }

    function playClick() {
        if (!soundOn) return;
        var t = Date.now();
        if (t - lastClickAt < 60) return; /* neklikej dvakrát za sebou */
        lastClickAt = t;
        /* Každé cvaknutí hraje z čerstvého prvku, aby se nikdy nezasekl */
        try {
            var a = new Audio(CLICK_SRC);
            a.volume = 0.55;
            var p = a.play();
            if (p && p.catch) p.catch(function () {});
        } catch (e) { /* autoplay/format blocked */ }
        if (bgSound.paused) {
            bgStarted = false;
            startBgSound();
        }
    }

    function setSound(on) {
        soundOn = on;
        if (on) {
            bgStarted = false;
            lastClickAt = 0;
            startBgSound();
        } else {
            bgSound.pause();
        }
    }

    window.mellotechSound = { playClick: playClick, set: setSound, music: bgSound };

    /* Background se snaží hrát hned při načtení; prohlížeč ho může povolit až po prvním kliknutí */
    startBgSound();
    ["pointerdown", "keydown", "touchstart", "click"].forEach(function (ev) {
        document.addEventListener(ev, startBgSound, { passive: true });
    });

    /* Cvaknutí při jakémkoliv kliknutí na stránku */
    document.addEventListener("click", playClick, { passive: true });
})();
