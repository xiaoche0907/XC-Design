const data = window.CATEGORY_PAGE;

if (data) {
  document.documentElement.style.setProperty("--accent", data.accent);
  document.title = `${data.title} — ${data.english} / IMGUIYU`;

  const app = document.querySelector("#category-app");
  const items = data.items || [];
  const flipbook = data.flipbook;
  const bookPages = flipbook?.pages || [];
  const cover = items[0] || { src: "", title: data.title };
  const secondary = items[1] || cover;
  const phone = data.phone;
  const phoneScreens = phone?.screens || [];
  const firstPhoneScreen = phoneScreens[0];
  const tablet = data.tablet;
  const packaging = data.packaging;
  const packagingOverlap = items[1] || secondary;
  const editorial = data.editorial;
  const ending = data.ending;
  const bookUnit = data.bookUnit || "PAGES";

  app.innerHTML = `
    <div class="category-page${packaging ? " category-page--packaging" : ""}">
      <div class="category-progress" data-progress aria-hidden="true"></div>
      <header class="category-header">
        <a class="category-brand" href="index.html" aria-label="返回小彻 首页">
          <strong>XC/</strong>
          <span>VISUAL DESIGN<br />PORTFOLIO 2026</span>
        </a>
        <span class="category-header-center"><i></i>CATEGORY ${data.index} / ${data.total}</span>
        <nav class="category-header-actions" aria-label="分类页导航">
          <a href="index.html#signal">ALL CATEGORIES</a>
          <a href="index.html#contact">CONTACT ↗</a>
        </nav>
      </header>

      <main>
        <section class="category-hero${phone ? " category-hero--phone" : ""}${packaging ? " category-hero--packaging" : ""}">
          <div class="category-hero-copy">
            <div>
              <p class="category-kicker">${data.tag}</p>
              <h1 class="category-title">
                ${data.title}
                <span class="category-title-en">${data.english}</span>
              </h1>
              <p class="category-lede">${data.lede}</p>
              <p class="category-description">${data.description}</p>
            </div>

            <div class="category-meta">
              <div><span>DISCIPLINE</span><strong>${data.discipline}</strong></div>
              <div><span>PERIOD</span><strong>${data.period}</strong></div>
              <div><span>FORMAT</span><strong>${data.format}</strong></div>
            </div>
          </div>

          <div class="category-hero-visual${phone ? " category-hero-visual--phone" : ""}${packaging ? " category-hero-visual--packaging" : ""}" data-hero-visual>
            ${
              packaging
                ? `
                  <div class="category-packaging-hero">
                    <span class="category-packaging-badge">${packaging.eyebrow}</span>
                    <figure class="category-packaging-main">
                      <img
                        src="${cover.src}"
                        alt="${cover.title}"
                        width="${cover.width}"
                        height="${cover.height}"
                        loading="eager"
                        decoding="async"
                      />
                    </figure>
                    <figure class="category-packaging-overlap">
                      <img
                        src="${packagingOverlap.src}"
                        alt="${packagingOverlap.title}"
                        width="${packagingOverlap.width}"
                        height="${packagingOverlap.height}"
                        loading="eager"
                        decoding="async"
                      />
                    </figure>
                    <div class="category-packaging-palette" aria-label="包装系列辅助色">
                      <span>COLOR<br />SYSTEM</span>
                      ${packaging.palette.map((color) => `<i style="--swatch: ${color}"></i>`).join("")}
                    </div>
                    <span class="category-packaging-statement" aria-hidden="true">${packaging.statement}</span>
                  </div>
                `
                : phone
                ? `
                  <div class="category-phone-stage">
                    <span class="category-phone-note">LIVE DETAIL PAGE / 按住上下拖动浏览</span>
                    <div class="category-phone-shell">
                      <div
                        class="category-phone-screen"
                        tabindex="0"
                        role="region"
                        aria-label="${firstPhoneScreen.alt}，可在手机内上下滚动"
                      >
                        <img
                          src="${firstPhoneScreen.src}"
                          alt="${firstPhoneScreen.alt}"
                          width="${firstPhoneScreen.width}"
                          height="${firstPhoneScreen.height}"
                          loading="eager"
                          decoding="async"
                          draggable="false"
                        />
                      </div>
                      <img
                        class="category-phone-frame"
                        src="${phone.frame}"
                        alt=""
                        width="658"
                        height="1363"
                        aria-hidden="true"
                        draggable="false"
                      />
                    </div>
                    <div class="category-phone-switcher" role="group" aria-label="切换商品详情页">
                      <button
                        class="category-phone-arrow"
                        type="button"
                        data-phone-direction="-1"
                        aria-label="查看上一个详情页"
                      >←</button>
                      <div class="category-phone-position" aria-live="polite">
                        <span>
                          DETAIL
                          <b data-phone-current>01</b>
                          /
                          <span data-phone-total>${String(phoneScreens.length).padStart(2, "0")}</span>
                        </span>
                        <strong data-phone-label>${firstPhoneScreen.label}</strong>
                      </div>
                      <button
                        class="category-phone-arrow"
                        type="button"
                        data-phone-direction="1"
                        aria-label="查看下一个详情页"
                      >→</button>
                    </div>
                    <span class="category-phone-scroll" aria-hidden="true">
                      <span>DRAG / 上下拖动 <i>↓</i></span>
                    </span>
                  </div>
                `
                : `
                  <div class="category-orbit" aria-hidden="true"></div>
                  <figure class="category-cover">
                    <img src="${cover.src}" alt="${cover.title}" loading="eager" decoding="async" />
                  </figure>
                  <figure class="category-cover-secondary">
                    <img src="${secondary.src}" alt="${secondary.title}" loading="eager" decoding="async" />
                  </figure>
                  <span class="category-count">${String(bookPages.length || items.length).padStart(2, "0")}</span>
                `
            }
          </div>
        </section>

        ${
          tablet
            ? `
        <section class="category-tablet-section" aria-labelledby="category-tablet-title">
          <div class="category-section-head category-tablet-head">
            <h2 id="category-tablet-title">TABLET<br />DETAIL</h2>
            <p>${tablet.description}<br /><span>SCROLL INSIDE THE DEVICE / 从顶部开始浏览</span></p>
          </div>

          <div class="category-tablet-stage">
            <div class="category-tablet-copy">
              <span>${tablet.eyebrow}</span>
              <h3>${tablet.title}</h3>
              <div class="category-tablet-progress" aria-hidden="true">
                <span>TOP</span>
                <i><b data-tablet-progress-bar></b></i>
                <span>END</span>
              </div>
              <strong data-tablet-percent>0%</strong>
              <small>按住画面向上拖动<br />或使用滚轮浏览</small>
            </div>

            <div class="category-tablet-device">
              <div class="category-tablet-shell">
                <div class="category-tablet-bezel">
                  <div
                    class="category-tablet-screen"
                    tabindex="0"
                    role="region"
                    aria-label="${tablet.alt}，可在平板内上下滚动"
                    data-tablet-viewport
                  >
                    <img
                      src="${tablet.src}"
                      alt="${tablet.alt}"
                      width="${tablet.width}"
                      height="${tablet.height}"
                      loading="lazy"
                      decoding="async"
                      draggable="false"
                    />
                  </div>
                </div>
              </div>
              <span class="category-tablet-hint" aria-hidden="true">DRAG UP <i>↑</i></span>
            </div>
          </div>
        </section>
        `
            : ""
        }

        ${
          packaging
            ? `
        <section class="category-packaging-gallery" aria-labelledby="category-packaging-title">
          <div class="category-packaging-gallery-head">
            <div>
              <span>SELECTED WORKS / 01—${String(items.length).padStart(2, "0")}</span>
              <h2 id="category-packaging-title">PACKAGING<br /><em>ARCHIVE</em></h2>
            </div>
            <p>${data.galleryNote}<br /><span>点击作品查看完整版面</span></p>
          </div>

          <div class="category-packaging-grid">
            ${items
              .map(
                (item, index) => `
                  <button
                    class="category-packaging-card reveal"
                    type="button"
                    style="--art-ratio: ${item.width} / ${item.height}"
                    data-work-index="${index}"
                  >
                    <span class="category-packaging-media">
                      <img
                        src="${item.src}"
                        alt="${item.title}"
                        width="${item.width}"
                        height="${item.height}"
                        loading="lazy"
                        decoding="async"
                      />
                    </span>
                    <span class="category-packaging-info">
                      <span>${String(index + 1).padStart(2, "0")}</span>
                      <span>
                        <h3>${item.title}</h3>
                        <p>${item.meta}</p>
                      </span>
                      <i aria-hidden="true">↗</i>
                    </span>
                  </button>`,
              )
              .join("")}
          </div>
        </section>
        `
            : phone
            ? ""
            : flipbook
              ? `
        <section class="category-book-section" aria-labelledby="category-book-title" data-flipbook>
          <div class="category-section-head category-book-head">
            <h2 id="category-book-title">${data.bookHeading || "OPEN<br />THE BOOK"}</h2>
            <p>${data.bookNote || data.galleryNote}<br /><span>${String(bookPages.length).padStart(2, "0")} ${bookUnit} / CLICK OR USE ARROW KEYS</span></p>
          </div>

          <div class="category-book-stage">
            <button
              class="category-book-arrow category-book-arrow--prev"
              type="button"
              data-book-step="-1"
              aria-label="翻到上一跨页"
            >
              <span>←</span>
              <small>PREV</small>
            </button>

            <div
              class="category-book-frame reveal"
              tabindex="0"
              role="group"
              aria-roledescription="可翻页画册"
              aria-label="润康药业品牌画册，点击左页上一页，点击右页下一页"
              data-book-frame
            >
              <div class="category-book-pages">
                <div class="category-book-base" aria-live="polite">
                  <figure class="category-book-page category-book-page--left">
                    <img src="" alt="" draggable="false" data-book-left />
                  </figure>
                  <figure class="category-book-page category-book-page--right">
                    <img src="" alt="" draggable="false" data-book-right />
                  </figure>
                </div>
                <div class="category-book-turn" aria-hidden="true" data-book-turn>
                  <div class="category-book-face category-book-face--front">
                    <img src="" alt="" draggable="false" data-book-front />
                  </div>
                  <div class="category-book-face category-book-face--back">
                    <img src="" alt="" draggable="false" data-book-back />
                  </div>
                </div>
                <span class="category-book-gutter" aria-hidden="true"></span>
                <span class="category-book-click category-book-click--prev" aria-hidden="true">←</span>
                <span class="category-book-click category-book-click--next" aria-hidden="true">→</span>
              </div>
            </div>

            <button
              class="category-book-arrow category-book-arrow--next"
              type="button"
              data-book-step="1"
              aria-label="翻到下一跨页"
            >
              <span>→</span>
              <small>NEXT</small>
            </button>
          </div>

          <div class="category-book-status" aria-live="polite">
            <span data-book-current>01</span>
            <i></i>
            <span>${String(bookPages.length).padStart(2, "0")}</span>
            <strong data-book-label>${bookPages[0]?.label || ""}</strong>
          </div>
        </section>
        ${
          editorial
            ? `
        <section class="category-editorial" aria-labelledby="category-editorial-title">
          <div class="category-editorial-top">
            <span>${editorial.eyebrow}</span>
            <span>${editorial.meta}</span>
          </div>
          <div class="category-editorial-intro">
            <h2 id="category-editorial-title">${editorial.title}</h2>
            <div>
              <p>${editorial.intro}</p>
              <dl class="category-editorial-stats">
                ${editorial.stats
                  .map(
                    (stat) => `
                  <div>
                    <dt>${stat.value}</dt>
                    <dd>${stat.label}</dd>
                  </div>`,
                  )
                  .join("")}
              </dl>
            </div>
          </div>
          <div class="category-editorial-chapters">
            ${editorial.chapters
              .map(
                (chapter) => `
              <article>
                <span>${chapter.index}</span>
                <h3>${chapter.title}</h3>
                <p>${chapter.copy}</p>
              </article>`,
              )
              .join("")}
          </div>
          <blockquote class="category-editorial-principle">
            <span>EDITORIAL PRINCIPLE</span>
            <p>“${editorial.principle}”</p>
          </blockquote>
        </section>
        `
            : ""
        }
        `
            : `
        <section class="category-work-section" aria-labelledby="category-work-title">
          <div class="category-section-head">
            <h2 id="category-work-title">SELECTED<br />WORKS</h2>
            <p>${data.galleryNote}</p>
          </div>

          <div class="category-work-grid">
            ${items
              .map(
                (item, index) => `
                  <button class="category-work reveal" type="button" data-work-index="${index}">
                    <span class="category-work-media">
                      <img
                        src="${item.src}"
                        alt="${item.title}"
                        loading="lazy"
                        decoding="async"
                        width="346"
                        height="487"
                      />
                    </span>
                    <span class="category-work-info">
                      <span>${String(index + 1).padStart(2, "0")} / ${String(items.length).padStart(2, "0")}</span>
                      <h3>${item.title}</h3>
                      <p>${item.meta}</p>
                    </span>
                  </button>`,
              )
              .join("")}
          </div>
        </section>
        `
        }

        ${
          ending
            ? `
        <section class="category-ending" aria-labelledby="category-ending-title">
          <span class="category-ending-ridge" aria-hidden="true"></span>
          <div class="category-ending-copy reveal">
            <span>${ending.eyebrow}</span>
            <h2 id="category-ending-title">${ending.title}</h2>
            <p>${ending.copy}</p>
          </div>
          <div class="category-ending-badge reveal" aria-hidden="true">
            <span>${ending.badge}</span>
            <i>${ending.badgeMeta}</i>
          </div>
          <a class="category-ending-next" href="${data.next.href}">
            <span>${ending.nextLabel}</span>
            <strong>${data.next.title} <em>${data.next.english}</em></strong>
            <i aria-hidden="true">→</i>
          </a>
        </section>
        `
            : `
        <a class="category-next" href="${data.next.href}">
          <span>NEXT CATEGORY / 下一分类</span>
          <strong>${data.next.title}<br /><em>${data.next.english}</em></strong>
        </a>
        `
        }
      </main>

      <footer class="category-footer">
        <span>© 2026 IMGUIYU / ${data.english.toUpperCase()}</span>
        <a href="index.html#signal">← BACK TO ALL CATEGORIES</a>
        <a href="index.html#contact">CONTACT ↗</a>
      </footer>

      ${
        items.length && !flipbook
          ? `
      <div class="category-lightbox" role="dialog" aria-modal="true" aria-label="作品大图预览">
        <button class="category-lightbox-backdrop" type="button" aria-label="关闭"></button>
        <div class="category-lightbox-panel">
          <div class="category-lightbox-media">
            <img src="" alt="" />
          </div>
          <div class="category-lightbox-copy">
            <button class="category-lightbox-close" type="button" aria-label="关闭">×</button>
            <span class="category-lightbox-index"></span>
            <h2></h2>
            <p></p>
            <div class="category-lightbox-nav">
              <button type="button" data-direction="-1">← PREV</button>
              <button type="button" data-direction="1">NEXT →</button>
            </div>
          </div>
        </div>
      </div>
      `
          : ""
      }
    </div>
  `;

  const works = [...app.querySelectorAll("[data-work-index]")];
  const lightbox = app.querySelector(".category-lightbox");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let activeIndex = 0;
  let returnFocus = null;

  const phoneViewport = app.querySelector(".category-phone-screen");
  if (phoneViewport && phoneScreens.length) {
    const phoneImage = phoneViewport.querySelector("img");
    const phoneArrows = [...app.querySelectorAll("[data-phone-direction]")];
    const phoneCurrent = app.querySelector("[data-phone-current]");
    const phoneLabel = app.querySelector("[data-phone-label]");
    let activePhoneIndex = 0;

    const setPhoneScreen = (index) => {
      activePhoneIndex = (index + phoneScreens.length) % phoneScreens.length;
      const screen = phoneScreens[activePhoneIndex];
      phoneImage.src = screen.src;
      phoneImage.alt = screen.alt;
      phoneImage.width = screen.width;
      phoneImage.height = screen.height;
      phoneViewport.scrollTop = 0;
      phoneViewport.setAttribute("aria-label", `${screen.alt}，可在手机内上下滚动`);
      phoneCurrent.textContent = String(activePhoneIndex + 1).padStart(2, "0");
      phoneLabel.textContent = screen.label;
    };

    phoneArrows.forEach((button) => {
      button.addEventListener("click", () => {
        setPhoneScreen(activePhoneIndex + Number(button.dataset.phoneDirection));
      });
    });

    phoneScreens.slice(1).forEach((screen) => {
      const preload = new Image();
      preload.src = screen.src;
    });

    let dragPointer = null;
    let dragStartY = 0;
    let dragStartScroll = 0;

    phoneViewport.addEventListener("pointerdown", (event) => {
      if (event.pointerType === "touch" || event.button !== 0) return;
      dragPointer = event.pointerId;
      dragStartY = event.clientY;
      dragStartScroll = phoneViewport.scrollTop;
      phoneViewport.classList.add("is-dragging");
      phoneViewport.setPointerCapture(event.pointerId);
      phoneViewport.focus({ preventScroll: true });
      event.preventDefault();
    });

    phoneViewport.addEventListener("pointermove", (event) => {
      if (event.pointerId !== dragPointer) return;
      phoneViewport.scrollTop = dragStartScroll - (event.clientY - dragStartY);
      event.preventDefault();
    });

    const finishDrag = (event) => {
      if (dragPointer === null || event.pointerId !== dragPointer) return;
      if (phoneViewport.hasPointerCapture(event.pointerId)) {
        phoneViewport.releasePointerCapture(event.pointerId);
      }
      dragPointer = null;
      phoneViewport.classList.remove("is-dragging");
    };

    phoneViewport.addEventListener("pointerup", finishDrag);
    phoneViewport.addEventListener("pointercancel", finishDrag);
    phoneViewport.addEventListener("lostpointercapture", () => {
      dragPointer = null;
      phoneViewport.classList.remove("is-dragging");
    });
  }

  const tabletViewport = app.querySelector("[data-tablet-viewport]");
  if (tabletViewport) {
    const tabletProgress = app.querySelector("[data-tablet-progress-bar]");
    const tabletPercent = app.querySelector("[data-tablet-percent]");

    tabletViewport.scrollTop = 0;

    const updateTabletProgress = () => {
      const max = tabletViewport.scrollHeight - tabletViewport.clientHeight;
      const ratio = max > 0 ? tabletViewport.scrollTop / max : 0;
      tabletProgress.style.transform = `scaleX(${ratio})`;
      tabletPercent.textContent = `${Math.round(ratio * 100)}%`;
    };

    tabletViewport.addEventListener("scroll", updateTabletProgress, { passive: true });
    window.addEventListener("resize", updateTabletProgress);

    let tabletPointer = null;
    let tabletStartY = 0;
    let tabletStartScroll = 0;

    tabletViewport.addEventListener("pointerdown", (event) => {
      if (event.pointerType === "touch" || event.button !== 0) return;
      tabletPointer = event.pointerId;
      tabletStartY = event.clientY;
      tabletStartScroll = tabletViewport.scrollTop;
      tabletViewport.classList.add("is-dragging");
      tabletViewport.setPointerCapture(event.pointerId);
      tabletViewport.focus({ preventScroll: true });
      event.preventDefault();
    });

    tabletViewport.addEventListener("pointermove", (event) => {
      if (event.pointerId !== tabletPointer) return;
      tabletViewport.scrollTop = tabletStartScroll - (event.clientY - tabletStartY);
      event.preventDefault();
    });

    const finishTabletDrag = (event) => {
      if (tabletPointer === null || event.pointerId !== tabletPointer) return;
      if (tabletViewport.hasPointerCapture(event.pointerId)) {
        tabletViewport.releasePointerCapture(event.pointerId);
      }
      tabletPointer = null;
      tabletViewport.classList.remove("is-dragging");
    };

    tabletViewport.addEventListener("pointerup", finishTabletDrag);
    tabletViewport.addEventListener("pointercancel", finishTabletDrag);
    tabletViewport.addEventListener("lostpointercapture", () => {
      tabletPointer = null;
      tabletViewport.classList.remove("is-dragging");
    });

    updateTabletProgress();
  }

  const bookFrame = app.querySelector("[data-book-frame]");
  if (bookFrame && bookPages.length) {
    const bookLeft = app.querySelector("[data-book-left]");
    const bookRight = app.querySelector("[data-book-right]");
    const bookTurn = app.querySelector("[data-book-turn]");
    const bookFront = app.querySelector("[data-book-front]");
    const bookBack = app.querySelector("[data-book-back]");
    const bookCurrent = app.querySelector("[data-book-current]");
    const bookLabel = app.querySelector("[data-book-label]");
    const bookControls = [...app.querySelectorAll("[data-book-step]")];
    let bookIndex = 0;
    let bookTurning = false;
    let bookTarget = 0;
    let turnTimer = null;

    const paintHalf = (image, page, half) => {
      const face = image.parentElement;
      const pageIsOnThisSide = !page.side || page.side === half;
      face.classList.toggle("is-empty", !pageIsOnThisSide);
      image.alt = pageIsOnThisSide ? page.alt : "";
      if (!pageIsOnThisSide) {
        image.removeAttribute("src");
        return;
      }
      image.src = page.src;
      image.style.transform = half === "right" ? "translateX(-50%)" : "translateX(0)";
    };

    const paintBase = (leftIndex, rightIndex) => {
      const leftPage = bookPages[leftIndex];
      const rightPage = bookPages[rightIndex];
      paintHalf(bookLeft, leftPage, "left");
      paintHalf(bookRight, rightPage, "right");
    };

    const updateBookControls = () => {
      bookControls.forEach((button) => {
        const nextIndex = bookIndex + Number(button.dataset.bookStep);
        button.disabled = bookTurning || nextIndex < 0 || nextIndex >= bookPages.length;
      });
      bookFrame.setAttribute(
        "aria-label",
        `润康药业品牌画册，第 ${bookIndex + 1} 页，共 ${bookPages.length} 页。点击左页上一页，点击右页下一页。`,
      );
    };

    const renderBook = () => {
      paintBase(bookIndex, bookIndex);
      bookCurrent.textContent = String(bookIndex + 1).padStart(2, "0");
      bookLabel.textContent = bookPages[bookIndex].label;
      updateBookControls();
    };

    const finishTurn = () => {
      if (!bookTurning) return;
      window.clearTimeout(turnTimer);
      bookTurn.removeEventListener("transitionend", handleTurnEnd);
      bookTurning = false;
      bookIndex = bookTarget;
      bookTurn.classList.remove("is-active", "is-turning", "is-forward", "is-backward");
      renderBook();
    };

    const handleTurnEnd = (event) => {
      if (event.target === bookTurn) finishTurn();
    };

    const turnBook = (step) => {
      const nextIndex = bookIndex + step;
      if (bookTurning || nextIndex < 0 || nextIndex >= bookPages.length) return;

      if (prefersReducedMotion) {
        bookIndex = nextIndex;
        renderBook();
        return;
      }

      const forward = step > 0;
      const currentPage = bookPages[bookIndex];
      const nextPage = bookPages[nextIndex];
      bookTurning = true;
      bookTarget = nextIndex;
      paintBase(forward ? bookIndex : nextIndex, forward ? nextIndex : bookIndex);
      paintHalf(bookFront, currentPage, forward ? "right" : "left");
      paintHalf(bookBack, nextPage, forward ? "left" : "right");
      bookTurn.className = `category-book-turn is-active ${forward ? "is-forward" : "is-backward"}`;
      updateBookControls();

      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          bookTurn.classList.add("is-turning");
        });
      });

      bookTurn.addEventListener("transitionend", handleTurnEnd);
      turnTimer = window.setTimeout(finishTurn, 1150);
    };

    bookControls.forEach((button) => {
      button.addEventListener("click", () => turnBook(Number(button.dataset.bookStep)));
    });

    bookFrame.addEventListener("click", (event) => {
      const rect = bookFrame.getBoundingClientRect();
      turnBook(event.clientX < rect.left + rect.width / 2 ? -1 : 1);
    });

    bookFrame.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      turnBook(event.key === "ArrowLeft" ? -1 : 1);
    });

    renderBook();
    window.setTimeout(() => {
      bookPages.forEach((page) => {
        const preload = new Image();
        preload.src = page.src;
      });
    }, 250);
  }

  works.forEach((work) => {
    const image = work.querySelector("img");
    const markLoaded = () => work.classList.add("is-loaded");
    if (image.complete) markLoaded();
    else image.addEventListener("load", markLoaded, { once: true });
    image.addEventListener("error", markLoaded, { once: true });
  });

  if (!prefersReducedMotion && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -5% 0px" },
    );
    works.forEach((work) => observer.observe(work));
  } else {
    works.forEach((work) => work.classList.add("is-visible"));
  }

  const paintLightbox = (index) => {
    if (!lightbox) return;
    const lightboxImage = lightbox.querySelector(".category-lightbox-media img");
    const lightboxIndex = lightbox.querySelector(".category-lightbox-index");
    const lightboxTitle = lightbox.querySelector("h2");
    const lightboxMeta = lightbox.querySelector("p");
    activeIndex = (index + items.length) % items.length;
    const item = items[activeIndex];
    lightboxImage.src = item.src;
    lightboxImage.alt = item.title;
    lightboxIndex.textContent = `${String(activeIndex + 1).padStart(2, "0")} / ${String(items.length).padStart(2, "0")}`;
    lightboxTitle.textContent = item.title;
    lightboxMeta.textContent = item.meta;
  };

  const openLightbox = (index, trigger) => {
    if (!lightbox) return;
    returnFocus = trigger;
    paintLightbox(index);
    lightbox.classList.add("is-open");
    document.body.classList.add("is-locked");
    lightbox.querySelector(".category-lightbox-close").focus({ preventScroll: true });
  };

  const closeLightbox = () => {
    if (!lightbox) return;
    lightbox.classList.remove("is-open");
    document.body.classList.remove("is-locked");
    returnFocus?.focus({ preventScroll: true });
  };

  works.forEach((work, index) => {
    work.addEventListener("click", () => openLightbox(index, work));
  });

  if (lightbox) {
    lightbox.querySelector(".category-lightbox-close").addEventListener("click", closeLightbox);
    lightbox.querySelector(".category-lightbox-backdrop").addEventListener("click", closeLightbox);
    lightbox.querySelectorAll("[data-direction]").forEach((button) => {
      button.addEventListener("click", () => {
        paintLightbox(activeIndex + Number(button.dataset.direction));
      });
    });
  }

  window.addEventListener("keydown", (event) => {
    if (!lightbox?.classList.contains("is-open")) return;
    if (event.key === "Escape") closeLightbox();
    if (event.key === "ArrowLeft") paintLightbox(activeIndex - 1);
    if (event.key === "ArrowRight") paintLightbox(activeIndex + 1);
  });

  const heroVisual = app.querySelector("[data-hero-visual]");
  if (!phone && !prefersReducedMotion && window.matchMedia("(pointer: fine)").matches) {
    heroVisual.addEventListener("pointermove", (event) => {
      const rect = heroVisual.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      heroVisual.style.setProperty("--cover-x", `${x * 14}px`);
      heroVisual.style.setProperty("--cover-y", `${y * 12}px`);
      heroVisual.style.setProperty("--secondary-x", `${x * -10}px`);
      heroVisual.style.setProperty("--secondary-y", `${y * -8}px`);
    });

    heroVisual.addEventListener("pointerleave", () => {
      heroVisual.style.setProperty("--cover-x", "0px");
      heroVisual.style.setProperty("--cover-y", "0px");
      heroVisual.style.setProperty("--secondary-x", "0px");
      heroVisual.style.setProperty("--secondary-y", "0px");
    });
  }

  const progress = app.querySelector("[data-progress]");
  const updateProgress = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
  };
  window.addEventListener("scroll", updateProgress, { passive: true });
  window.addEventListener("resize", updateProgress);
  updateProgress();
}
