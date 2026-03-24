let currentLang = localStorage.getItem("lang") || "en";
let uiData = null;
let homeData = null;

function getNestedValue(obj, path) {
  return path.split(".").reduce((current, key) => {
    return current && current[key] !== undefined ? current[key] : null;
  }, obj);
}

async function loadUI() {
  if (uiData) return true;

  const uiRes = await fetch("data/ui.json");
  if (!uiRes.ok) throw new Error("Failed to load data/ui.json");
  uiData = await uiRes.json();

  try {
    const homeRes = await fetch("data/home-translations.json");
    if (homeRes.ok) {
      homeData = await homeRes.json();
    }
  } catch (e) {
    homeData = null;
  }

  return true;
}

function pickLang(obj) {
  if (!obj) return "";
  return obj[currentLang] || obj.en || obj.ar || obj.ku || "";
}

function t(key) {
  if (!key) return "";

  if (key.startsWith("home.") && homeData) {
    const homeValue = getNestedValue(homeData, key);
    if (homeValue) return pickLang(homeValue) || key;
  }

  if (uiData && uiData.ui && uiData.ui[key]) {
    return pickLang(uiData.ui[key]) || key;
  }

  return key;
}

function applyTranslations() {
  document.querySelectorAll("[data-i18n]").forEach(el => {
    const key = el.getAttribute("data-i18n");
    const value = t(key);
    if (value) el.textContent = value;
  });

  document.querySelectorAll("[data-i18n-placeholder]").forEach(el => {
    const key = el.getAttribute("data-i18n-placeholder");
    const value = t(key);
    if (value) el.placeholder = value;
  });

  const titleEl = document.querySelector("title[data-i18n]");
  if (titleEl) {
    const value = t(titleEl.getAttribute("data-i18n"));
    if (value) document.title = value;
  }

  updateLanguageUI();
}

function setLang(lang) {
  localStorage.setItem("lang", lang);
  sessionStorage.setItem("clearSearchOnLoad", "1");
  window.location.reload();
}

function updateLanguageUI() {
  const langNames = {
    en: "English",
    ku: "کوردی",
    ar: "العربية"
  };

  document.querySelectorAll(".lang-option").forEach(opt => {
    const langCode = opt.getAttribute("onclick")?.match(/'([^']+)'/)?.[1];
    opt.classList.toggle("active", langCode === currentLang);
  });

  document.querySelectorAll(".lang-dropdown-item").forEach(item => {
    item.classList.toggle("active", item.dataset.lang === currentLang);
  });

  const dropdownBtnText = document.querySelector(".lang-dropdown-btn span");
  if (dropdownBtnText) {
    dropdownBtnText.textContent = langNames[currentLang] || "English";
  }
}

document.addEventListener("DOMContentLoaded", async () => {
  try {
    await loadUI();
    applyTranslations();
  } catch (e) {
    console.error(e);
  }

  const menuToggle = document.getElementById("menuToggle");
const navLists = document.querySelectorAll(".nav-links");
const navContainer = document.querySelector(".nav-container");
const langDropdown = document.querySelector(".modern-language-dropdown");

function isMobileMenuOpen() {
  return [...navLists].some(list => list.classList.contains("active"));
}

function openMobileMenu() {
  if (window.innerWidth <= 768) {
    navLists.forEach(list => list.classList.add("active"));
  }
}

function closeMobileMenu() {
  navLists.forEach(list => list.classList.remove("active"));
}

if (menuToggle && navLists.length && navContainer) {
  menuToggle.addEventListener("click", function (e) {
    e.stopPropagation();
    isMobileMenuOpen() ? closeMobileMenu() : openMobileMenu();
  });

  navLists.forEach(list => {
    list.addEventListener("click", function (e) {
      e.stopPropagation();
    });
  });

  if (langDropdown) {
    langDropdown.addEventListener("click", function (e) {
      e.stopPropagation();
    });
  }

  document.addEventListener("click", function (e) {
    if (window.innerWidth <= 768 && isMobileMenuOpen() && !navContainer.contains(e.target)) {
      closeMobileMenu();
    }
  });

  document.querySelectorAll(".nav-links a").forEach(a => {
    a.addEventListener("click", () => {
      if (window.innerWidth <= 768) {
        closeMobileMenu();
      }
    });
  });

  window.addEventListener("scroll", () => {
    if (window.innerWidth <= 768 && isMobileMenuOpen()) {
      closeMobileMenu();
    }
  }, { passive: true });

  window.addEventListener("touchmove", () => {
    if (window.innerWidth <= 768 && isMobileMenuOpen()) {
      closeMobileMenu();
    }
  }, { passive: true });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 768) {
      closeMobileMenu();
    }
  });
}

  const dropdownBtn = document.querySelector(".lang-dropdown-btn");
  const dropdownMenu = document.querySelector(".lang-dropdown-menu");

  if (dropdownBtn && dropdownMenu) {
    dropdownBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      dropdownBtn.classList.toggle("active");
      dropdownMenu.classList.toggle("active");
    });

    document.addEventListener("click", function (e) {
      if (!dropdownBtn.contains(e.target) && !dropdownMenu.contains(e.target)) {
        dropdownBtn.classList.remove("active");
        dropdownMenu.classList.remove("active");
      }
    });

    document.querySelectorAll(".lang-dropdown-item").forEach(item => {
      item.addEventListener("click", async function () {
        const lang = this.dataset.lang;
        dropdownBtn.classList.remove("active");
        dropdownMenu.classList.remove("active");
        await setLang(lang);
      });
    });
  }

  const uniTabs = document.querySelectorAll(".uni-tab");
  const sectorTabs = document.querySelectorAll(".sector-tab");
  const uniSearchInput = document.getElementById("uniSearchInput");
  const uniGrid = document.getElementById("uniGrid");

  let activeCity = "all";
  let activeSector = "all";

  window.filterUniversityCards = function () {
    if (!uniGrid) return;

    const q = (uniSearchInput?.value || "").trim().toLowerCase();
    const cards = uniGrid.querySelectorAll(".uni-card");

    cards.forEach(card => {
      const city = (card.getAttribute("data-city") || "").toLowerCase();
      const sector = (card.getAttribute("data-sector") || "").toLowerCase();
      const name = (card.getAttribute("data-name") || "").toLowerCase();

      const matchCity =
        activeCity === "all" ||
        city === activeCity ||
        (activeCity === "suli" && city === "sulaimani");

      const matchSector = activeSector === "all" || sector === activeSector;
      const matchText = q === "" || name.includes(q);

      card.style.display = matchCity && matchSector && matchText ? "" : "none";
    });
  };

  if (uniTabs.length) {
    uniTabs.forEach(tab => {
      tab.addEventListener("click", () => {
        uniTabs.forEach(t => t.classList.remove("active"));
        tab.classList.add("active");
        activeCity = (tab.getAttribute("data-tab") || "all").toLowerCase();
        filterUniversityCards();
      });
    });
  }

  if (sectorTabs.length) {
    sectorTabs.forEach(tab => {
      tab.addEventListener("click", () => {
        sectorTabs.forEach(t => t.classList.remove("active"));
        tab.classList.add("active");
        activeSector = (tab.getAttribute("data-sector") || "all").toLowerCase();
        filterUniversityCards();
      });
    });
  }

  if (uniSearchInput) {
    uniSearchInput.addEventListener("input", filterUniversityCards);
  }

  document.addEventListener("click", e => {
    const box = e.target.closest(".uni-main-box");
    if (!box) return;

    const row = box.closest(".uni-row");
    if (!row) return;

    const isOpen = row.classList.toggle("open");
    box.setAttribute("aria-expanded", isOpen ? "true" : "false");
  });

  const hero = document.getElementById("heroContent");
  if (hero) {
    setTimeout(() => {
      hero.classList.add("heroContentVisible");
    }, 1000);
  }

  window.initScholarshipFilters = function () {
    const schTabs = document.querySelectorAll(".sch-tab");
    const schGrid = document.getElementById("schGrid");
    if (!schTabs.length || !schGrid) return;

    let activeFilter =
      document.querySelector(".sch-tab.active")?.getAttribute("data-filter")?.toLowerCase() || "all";

    function filterScholarshipCards() {
      const cards = schGrid.querySelectorAll(".sch-card");
      cards.forEach(card => {
        const levels = (card.getAttribute("data-levels") || "")
          .toLowerCase()
          .split(",")
          .filter(Boolean);
        const funding = (card.getAttribute("data-funding") || "").toLowerCase();
        const match = activeFilter === "all" || levels.includes(activeFilter) || funding === activeFilter;
        card.classList.toggle("sch-hide", !match);
      });
    }

    schTabs.forEach(tab => {
      tab.onclick = () => {
        schTabs.forEach(t => t.classList.remove("active"));
        tab.classList.add("active");
        activeFilter = (tab.getAttribute("data-filter") || "all").toLowerCase();
        filterScholarshipCards();
      };
    });

    filterScholarshipCards();
  };

  window.initScholarshipFilters();
});

window.setLang = setLang;
window.pickLang = pickLang;
window.t = t;