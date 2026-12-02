(() => {
  // 1. Theme Toggle (persisted in localStorage)
  const root = document.documentElement;
  const savedTheme = localStorage.getItem("portfolio-theme");
  const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  const initTheme = savedTheme || (prefersDark ? "dark" : "light");
  root.setAttribute("data-theme", initTheme);

  const themeBtn = document.getElementById("theme-toggle");
  const updateThemeIcon = () => {
    if (!themeBtn) return;
    const isDark = root.getAttribute("data-theme") === "dark";
    themeBtn.textContent = isDark ? "☀️" : "🌙";
    themeBtn.setAttribute("aria-label", isDark ? "라이트 모드로 전환" : "다크 모드로 전환");
  };
  updateThemeIcon();

  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      localStorage.setItem("portfolio-theme", next);
      updateThemeIcon();
    });
  }

  // 2. Mobile Navigation Toggle
  const menuBtn = document.getElementById("mobile-menu-btn");
  const navLinks = document.getElementById("nav-links");
  if (menuBtn && navLinks) {
    menuBtn.addEventListener("click", () => {
      const open = navLinks.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", String(open));
    });
    navLinks.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => navLinks.classList.remove("open"));
    });
  }

  // 3. Archive Filter & Live Search (index.html)
  const filterBtns = document.querySelectorAll(".filter-btn");
  const searchInput = document.getElementById("archive-search");
  const archiveItems = document.querySelectorAll(".archive-item");
  let activeFilter = "all";

  const applyArchiveFilter = () => {
    const q = (searchInput ? searchInput.value : "").trim().toLowerCase();
    archiveItems.forEach((item) => {
      const cat = item.dataset.cat || "";
      const hay = (item.dataset.search || "").toLowerCase();
      const matchCat = activeFilter === "all" || cat === activeFilter;
      const matchQ = !q || hay.includes(q);
      item.classList.toggle("hidden", !(matchCat && matchQ));
    });
  };

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeFilter = btn.dataset.filter || "all";
      applyArchiveFilter();
    });
  });

  if (searchInput) {
    searchInput.addEventListener("input", applyArchiveFilter);
  }

  // 4. Copy Code Button
  document.querySelectorAll(".copy-code-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const wrap = btn.closest(".code-block-wrap");
      const codeEl = wrap ? wrap.querySelector("pre") : null;
      if (!codeEl) return;
      try {
        await navigator.clipboard.writeText(codeEl.innerText);
        const orig = btn.textContent;
        btn.textContent = "복사됨 ✓";
        setTimeout(() => (btn.textContent = orig), 1600);
      } catch {
        btn.textContent = "복사 실패";
      }
    });
  });

  // 5. Image Lightbox (click any .zoomable image to enlarge)
  const zoomableImgs = Array.from(document.querySelectorAll("img.zoomable"));
  if (zoomableImgs.length > 0) {
    const lb = document.createElement("div");
    lb.className = "lightbox";
    lb.setAttribute("role", "dialog");
    lb.setAttribute("aria-modal", "true");
    lb.innerHTML = `
      <button class="lightbox-close" type="button" aria-label="닫기">&times;</button>
      <button class="lightbox-prev" type="button" aria-label="이전 이미지">&#8249;</button>
      <div class="lightbox-inner">
        <img class="lightbox-img" src="" alt="" />
        <div class="lightbox-caption"></div>
      </div>
      <button class="lightbox-next" type="button" aria-label="다음 이미지">&#8250;</button>
    `;
    document.body.appendChild(lb);

    const lbImg = lb.querySelector(".lightbox-img");
    const lbCap = lb.querySelector(".lightbox-caption");
    const btnClose = lb.querySelector(".lightbox-close");
    const btnPrev = lb.querySelector(".lightbox-prev");
    const btnNext = lb.querySelector(".lightbox-next");
    let currentIdx = 0;

    const showImage = (idx) => {
      currentIdx = (idx + zoomableImgs.length) % zoomableImgs.length;
      const target = zoomableImgs[currentIdx];
      lbImg.src = target.src;
      lbImg.alt = target.alt || "";
      const cap = target.dataset.caption || target.alt || "";
      lbCap.textContent = zoomableImgs.length > 1
        ? `(${currentIdx + 1}/${zoomableImgs.length}) ${cap}`
        : cap;
      btnPrev.style.display = zoomableImgs.length > 1 ? "inline-flex" : "none";
      btnNext.style.display = zoomableImgs.length > 1 ? "inline-flex" : "none";
    };

    const openLb = (idx) => {
      showImage(idx);
      lb.classList.add("open");
      document.body.style.overflow = "hidden";
    };

    const closeLb = () => {
      lb.classList.remove("open");
      document.body.style.overflow = "";
    };

    zoomableImgs.forEach((img, idx) => {
      img.addEventListener("click", (e) => {
        e.preventDefault();
        openLb(idx);
      });
    });

    btnClose.addEventListener("click", closeLb);
    btnPrev.addEventListener("click", () => showImage(currentIdx - 1));
    btnNext.addEventListener("click", () => showImage(currentIdx + 1));
    lb.addEventListener("click", (e) => {
      if (e.target === lb) closeLb();
    });

    document.addEventListener("keydown", (e) => {
      if (!lb.classList.contains("open")) return;
      if (e.key === "Escape") closeLb();
      if (e.key === "ArrowLeft" && zoomableImgs.length > 1) showImage(currentIdx - 1);
      if (e.key === "ArrowRight" && zoomableImgs.length > 1) showImage(currentIdx + 1);
    });
  }
})();
