const root = document.documentElement;
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const header = document.querySelector(".case-header");

function updateProgress() {
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  const progress = maxScroll > 0 ? window.scrollY / maxScroll : 0;
  root.style.setProperty("--progress", String(progress));
  header.classList.toggle("is-scrolled", window.scrollY > 12);
}

window.addEventListener("scroll", updateProgress, { passive: true });
updateProgress();

const revealItems = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window && !reduceMotion) {
  root.classList.add("motion-ready");
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.06 },
  );
  revealItems.forEach((item) => revealObserver.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("is-visible"));
}

const colorStage = document.querySelector("[data-color-stage]");
const colorButtons = [...document.querySelectorAll(".color-swatches button")];
colorButtons.forEach((button) => {
  button.addEventListener("click", () => {
    colorButtons.forEach((item) => {
      const active = item === button;
      item.classList.toggle("is-active", active);
      item.setAttribute("aria-pressed", String(active));
    });
    colorStage.style.setProperty("--color-current", button.dataset.color);
    colorStage.style.setProperty("--color-ink", button.dataset.ink);
    colorStage.querySelector("[data-color-index]").textContent = button.dataset.index;
    colorStage.querySelector("[data-color-name]").textContent = button.dataset.name;
    colorStage.querySelector("[data-color-description]").textContent = button.dataset.description;
  });
});

const dialog = document.querySelector(".lightbox");
const dialogImage = dialog.querySelector("img");
const dialogCaption = dialog.querySelector("#lightbox-caption");
let dialogTrigger = null;

function openLightbox(figure, image) {
  if (dialog.open) return;
  dialogTrigger = figure;
  dialogImage.src = image.currentSrc || image.src;
  dialogImage.alt = image.alt;
  dialogCaption.textContent = image.alt;
  dialog.showModal();
  document.body.classList.add("dialog-open");
}

document.querySelectorAll(".media-zoom").forEach((figure) => {
  const image = figure.querySelector("img");
  figure.setAttribute("tabindex", "0");
  figure.setAttribute("role", "button");
  figure.setAttribute("aria-label", `放大查看：${image.alt}`);
  figure.addEventListener("click", () => openLightbox(figure, image));
  figure.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    openLightbox(figure, image);
  });
});

function closeLightbox() {
  if (!dialog.open) return;
  dialog.close();
  document.body.classList.remove("dialog-open");
  dialogTrigger?.focus();
}

dialog.querySelector(".lightbox-close").addEventListener("click", closeLightbox);
dialog.addEventListener("cancel", (event) => {
  event.preventDefault();
  closeLightbox();
});
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) closeLightbox();
});
