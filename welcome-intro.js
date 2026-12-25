(() => {
    const intro = document.querySelector("#welcome-intro");
    const welcomeDurationMs = 3000;
    const fadeDurationMs = 350;
    let dismissed = false;
    let autoDismissTimer;

    function dismissIntro() {
        if (dismissed) return;
        dismissed = true;
        window.clearTimeout(autoDismissTimer);
        intro.classList.add("is-hidden");
        intro.setAttribute("aria-hidden", "true");
        window.setTimeout(() => {
            intro.hidden = true;
        }, fadeDurationMs);
    }

    autoDismissTimer = window.setTimeout(dismissIntro, welcomeDurationMs - fadeDurationMs);
})();
