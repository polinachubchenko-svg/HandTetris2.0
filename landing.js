/**
 * Стартовый экран: игра скрыта в #gameShell до «Перейти к игре».
 */
(function landingInit() {
  const landing = document.getElementById("landing");
  const about = document.getElementById("landingAbout");
  const gameShell = document.getElementById("gameShell");

  if (!landing || !gameShell) return;

  document.body.classList.add("landing-open");

  const goGameBtns = document.querySelectorAll("[data-action='landing-go-game']");
  const openAboutBtn = document.getElementById("landingAboutOpen");
  const aboutBackBtn = document.getElementById("landingAboutBack");
  const landingLangBtn = document.getElementById("landingLangBtn");
  const landingLangMenu = document.getElementById("landingLangMenu");

  landingLangBtn?.addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();
    landingLangMenu?.classList.toggle("hidden");
    const open = !!(landingLangMenu && !landingLangMenu.classList.contains("hidden"));
    landingLangBtn.setAttribute("aria-expanded", open ? "true" : "false");
  });

  document.querySelectorAll(".landing-langItem").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const lang = btn.getAttribute("data-lang") || "en";
      window.dispatchEvent(new CustomEvent("blockblast:set-lang", { detail: { lang } }));
      landingLangMenu?.classList.add("hidden");
      landingLangBtn?.setAttribute("aria-expanded", "false");
    });
  });

  function closeAboutImmediate() {
    if (!about) return;
    about.classList.remove("is-open");
    about.classList.add("hidden");
    about.removeAttribute("aria-modal");
    about.setAttribute("aria-hidden", "true");
  }

  function enterGame() {
    closeAboutImmediate();

    landing.classList.add("landing--leave");

    const done = () => {
      landing.classList.add("hidden");
      landing.classList.remove("landing--leave");
      gameShell.classList.remove("hidden");
      document.body.classList.remove("landing-open");
      landing.removeEventListener("transitionend", onEnd);
      window.clearTimeout(fallbackTimer);
    };

    let fallbackTimer;
    function onEnd(e) {
      if (e.target !== landing) return;
      if (e.propertyName !== "opacity") return;
      done();
    }

    landing.addEventListener("transitionend", onEnd);
    fallbackTimer = window.setTimeout(done, 800);
  }

  function openAbout() {
    if (!about) return;
    about.classList.remove("hidden");
    about.setAttribute("aria-hidden", "false");
    about.setAttribute("aria-modal", "true");
    window.requestAnimationFrame(() => about.classList.add("is-open"));
  }

  function closeAboutAnimated() {
    if (!about) return;
    about.classList.remove("is-open");
    window.setTimeout(() => {
      about.classList.add("hidden");
      about.removeAttribute("aria-modal");
      about.setAttribute("aria-hidden", "true");
    }, 320);
  }

  goGameBtns.forEach((btn) => btn.addEventListener("click", enterGame));
  openAboutBtn?.addEventListener("click", openAbout);
  aboutBackBtn?.addEventListener("click", closeAboutAnimated);

  function returnToLanding() {
    closeAboutImmediate();
    landing.classList.remove("hidden", "landing--leave");
    landing.style.removeProperty("opacity");
    landing.style.removeProperty("visibility");
    landing.style.removeProperty("pointer-events");
    gameShell.classList.add("hidden");
    document.body.classList.remove("camera-on");
    document.body.classList.add("landing-open");
    window.dispatchEvent(new CustomEvent("blockblast:returned-home"));
  }

  window.bbReturnToLanding = returnToLanding;
})();
