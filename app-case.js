const progress = document.querySelector("[data-progress]");
const heroVisual = document.querySelector("[data-hero-visual]");
const chapterRail = document.querySelector(".chapter-rail");
const chapterSections = [...document.querySelectorAll("[data-chapter]")];
const railLinks = [...document.querySelectorAll("[data-rail]")];
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia("(pointer: fine)").matches;

const updateProgress = () => {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;

  if (chapterSections.length) {
    const first = chapterSections[0];
    const last = chapterSections[chapterSections.length - 1];
    const firstTop = first.getBoundingClientRect().top + window.scrollY;
    const lastBottom = last.getBoundingClientRect().bottom + window.scrollY;
    const inChapterRange =
      window.scrollY > firstTop - window.innerHeight * 0.6 &&
      window.scrollY < lastBottom - window.innerHeight * 0.3;
    chapterRail?.classList.toggle("is-visible", inChapterRange);
  }
};

updateProgress();
window.addEventListener("scroll", updateProgress, { passive: true });
window.addEventListener("resize", updateProgress);

if (!reduceMotion) {
  const revealItems = [...document.querySelectorAll(".reveal")];
  const boardItems = [...document.querySelectorAll(".board")];
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      });
    },
    { threshold: 0.08, rootMargin: "0px 0px -6% 0px" },
  );

  [...revealItems, ...boardItems].forEach((item) => revealObserver.observe(item));
} else {
  document.querySelectorAll(".reveal, .board").forEach((item) => item.classList.add("is-visible"));
}

document.querySelectorAll(".board img").forEach((image) => {
  const board = image.closest(".board");
  const markLoaded = () => board?.classList.add("is-loaded");
  if (image.complete && image.naturalWidth) markLoaded();
  else image.addEventListener("load", markLoaded, { once: true });
  image.addEventListener("error", markLoaded, { once: true });
});

if (heroVisual && !reduceMotion) {
  const shell = heroVisual.querySelector(".showcase-shell");

  heroVisual.addEventListener("pointermove", (event) => {
    if (!finePointer) return;
    const rect = heroVisual.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    shell.style.setProperty("--hero-rotate", `${x * 4.2}deg`);
    shell.style.setProperty("--hero-tilt", `${y * -3.2}deg`);
  });

  heroVisual.addEventListener("pointerleave", () => {
    shell.style.setProperty("--hero-rotate", "0deg");
    shell.style.setProperty("--hero-tilt", "0deg");
  });
}

if ("IntersectionObserver" in window && chapterSections.length) {
  const chapterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = entry.target.dataset.chapter;
        railLinks.forEach((link) => {
          const active = link.dataset.rail === id;
          link.classList.toggle("is-active", active);
          if (active) link.setAttribute("aria-current", "true");
          else link.removeAttribute("aria-current");
        });
      });
    },
    { rootMargin: "-35% 0px -55% 0px", threshold: 0 },
  );

  chapterSections.forEach((section) => chapterObserver.observe(section));
}
