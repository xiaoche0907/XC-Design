(() => {
  const nav = document.getElementById("nav");
  const menuButton = document.getElementById("menu-toggle");
  const menu = document.getElementById("mobile-menu");
  const desktop = window.matchMedia("(min-width: 981px)");

  const updateNavigation = () => nav.classList.toggle("is-scrolled", window.scrollY > 22);
  updateNavigation();
  window.addEventListener("scroll", updateNavigation, { passive: true });

  function setMenu(open) {
    menu.hidden = !open;
    menuButton.setAttribute("aria-expanded", String(open));
    document.body.classList.toggle("menu-open", open);
  }

  menuButton.addEventListener("click", () => setMenu(menu.hidden));
  menu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setMenu(false));
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !menu.hidden) {
      setMenu(false);
      menuButton.focus();
    }
  });
  desktop.addEventListener("change", ({ matches }) => {
    if (matches && !menu.hidden) setMenu(false);
  });

  const dialog = document.getElementById("showreel-dialog");
  const video = document.getElementById("showreel-video");
  const showreelButton = document.querySelector("[data-showreel-open]");

  showreelButton.addEventListener("click", () => {
    if (dialog.open) return;
    dialog.showModal();
    video.muted = true;
    if (!video.hasAttribute("src")) video.src = video.dataset.src;
    video.play().catch(() => {
      // The built-in controls remain available if autoplay is unavailable.
    });
  });
  document.getElementById("dialog-close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener("close", () => {
    video.pause();
    if (video.readyState > 0) video.currentTime = 0;
    showreelButton.focus({ preventScroll: true });
  });

  const hero = document.getElementById("top");
  const hud = document.querySelector(".xc-hud-rail");
  const hudObserver = new IntersectionObserver(([entry]) => {
    hud.hidden = !entry.isIntersecting;
  });
  hudObserver.observe(hero);
})();
