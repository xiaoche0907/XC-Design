const progress = document.querySelector("[data-progress]");
const heroPhoto = document.querySelector("[data-hero-photo]");
const chapterRail = document.querySelector(".chapter-rail");
const chapterSections = [...document.querySelectorAll("[data-chapter]")];
const railLinks = [...document.querySelectorAll("[data-rail]")];
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia("(pointer: fine)").matches;

const updateProgress = () => {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;

  if (!chapterSections.length) return;
  const first = chapterSections[0];
  const last = chapterSections[chapterSections.length - 1];
  const firstTop = first.getBoundingClientRect().top + window.scrollY;
  const lastBottom = last.getBoundingClientRect().bottom + window.scrollY;
  const inChapterRange =
    window.scrollY > firstTop - window.innerHeight * 0.6 &&
    window.scrollY < lastBottom - window.innerHeight * 0.3;
  chapterRail?.classList.toggle("is-visible", inChapterRange);
};

updateProgress();
window.addEventListener("scroll", updateProgress, { passive: true });
window.addEventListener("resize", updateProgress);

if (!reduceMotion) {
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

  document.querySelectorAll(".reveal, .web-board").forEach((item) => revealObserver.observe(item));
} else {
  document.querySelectorAll(".reveal, .web-board").forEach((item) => item.classList.add("is-visible"));
}

document.querySelectorAll(".web-board img").forEach((image) => {
  const board = image.closest(".web-board");
  const markLoaded = () => board?.classList.add("is-loaded");
  if (image.complete && image.naturalWidth) markLoaded();
  else image.addEventListener("load", markLoaded, { once: true });
  image.addEventListener("error", markLoaded, { once: true });
});

if (heroPhoto && finePointer && !reduceMotion) {
  const heroImage = heroPhoto.querySelector("img");

  heroPhoto.addEventListener("pointermove", (event) => {
    const rect = heroPhoto.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    heroPhoto.style.setProperty("--hero-scale", `${Math.abs(x) * 0.006 + Math.abs(y) * 0.004}`);
    heroImage.style.objectPosition = `${66 - x * 2}% ${50 - y * 2}%`;
  });

  heroPhoto.addEventListener("pointerleave", () => {
    heroPhoto.style.setProperty("--hero-scale", "0");
    heroImage.style.objectPosition = "";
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
