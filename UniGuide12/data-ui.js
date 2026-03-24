async function loadUGData() {
  const res = await fetch("data/ug_data.json");
  if (!res.ok) throw new Error("Failed to load ug_data.json");
  return await res.json();
}

async function loadScholarshipsData() {
  const res = await fetch("data/scholarships.json");
  if (!res.ok) throw new Error("Failed to load scholarships.json");
  return await res.json();
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function scholarshipFilterText(key) {
  const map = {
    all: { en: "All", ku: "هەموو", ar: "الكل" },
    bachelor: { en: "Bachelor", ku: "بەکالۆریۆس", ar: "بكالوريوس" },
    masters: { en: "Master's", ku: "ماستەر", ar: "ماجستير" },
    phd: { en: "PhD", ku: "دکتۆرا", ar: "دكتوراه" },
    fully_funded: { en: "Fully funded", ku: "تەواو دابینکراو", ar: "تمويل كامل" }
  };
  return pickLang(map[key] || map.all);
}

function scholarshipDetailLabel(key) {
  const map = {
    back: { en: "Back", ku: "گەڕانەوە", ar: "رجوع" },
    who: { en: "Who can apply?", ku: "کێ دەتوانێت داوا بکات؟", ar: "من يمكنه التقديم؟" },
    eligible: { en: "You are eligible if:", ku: "تۆ شایستەیت ئەگەر:", ar: "أنت مؤهل إذا:" },
    priority: { en: "Priority is often given to:", ku: "زۆرجار ئەولەویەت دەدرێت بە:", ar: "غالبًا تُعطى الأولوية لـ:" },
    cover: { en: "What does it cover?", ku: "چی دەگرێتەوە؟", ar: "ماذا تغطي؟" },
    docs: { en: "Required documents", ku: "بەڵگەنامە پێویستەکان", ar: "المستندات المطلوبة" },
    when: { en: "When to apply?", ku: "کەی داوا بکرێت؟", ar: "متى يتم التقديم؟" },
    info: { en: "Scholarship information", ku: "زانیاریی سکۆلەرشیپ", ar: "معلومات المنحة" },
    provider: { en: "Provider", ku: "دابینکەر", ar: "الجهة المقدمة" },
    destination: { en: "Study destination", ku: "شوێنی خوێندن", ar: "وجهة الدراسة" },
    level: { en: "Study level", ku: "ئاستی خوێندن", ar: "المستوى الدراسي" },
    funding: { en: "Funding type", ku: "جۆری دابینکردن", ar: "نوع التمويل" },
    website: { en: "Scholarship website", ku: "ماڵپەڕی سکۆلەرشیپ", ar: "موقع المنحة" },
    open: { en: "Open", ku: "کردنەوە", ar: "فتح" },
    notfound: { en: "Scholarship not found.", ku: "سکۆلەرشیپ نەدۆزرایەوە.", ar: "لم يتم العثور على المنحة." }
  };
  return pickLang(map[key] || { en: key, ku: key, ar: key });
}

function scholarshipLevelText(level) {
  const map = {
    bachelor: { en: "Bachelor", ku: "بەکالۆریۆس", ar: "بكالوريوس" },
    masters: { en: "Master's", ku: "ماستەر", ar: "ماجستير" },
    phd: { en: "PhD", ku: "دکتۆرا", ar: "دكتوراه" },
    diploma: { en: "Diploma", ku: "دیپلۆم", ar: "دبلوم" },
    vocational: { en: "Vocational", ku: "پیشەیی", ar: "مهني" },
    research: { en: "Research", ku: "توێژینەوە", ar: "بحث" }
  };
  return pickLang(map[level] || { en: level, ku: level, ar: level });
}

function scholarshipFundingText(type) {
  const map = {
    fully_funded: { en: "Fully funded", ku: "تەواو دابینکراو", ar: "تمويل كامل" },
    sponsor_funded: { en: "Sponsor funded", ku: "سپۆنسەر دابینکراو", ar: "ممولة من راعٍ" },
    merit_and_need_based: { en: "Merit & need based", ku: "لەسەر بنەمای شایستەیی و پێویستی", ar: "قائمة على الجدارة والحاجة" },
    partial_tuition_discount: { en: "Partial tuition discount", ku: "داشکاندنی بەشێک لە کرێی خوێندن", ar: "خصم جزئي على الرسوم" },
    needs_based: { en: "Needs based", ku: "لەسەر بنەمای پێویستی", ar: "قائمة على الحاجة" }
  };
  return pickLang(
    map[type] || {
      en: String(type).replace(/_/g, " "),
      ku: String(type),
      ar: String(type).replace(/_/g, " ")
    }
  );
}

function allLangText(obj) {
  if (!obj) return "";
  if (typeof obj === "string") return obj.toLowerCase();

  return [
    obj.en || "",
    obj.ku || "",
    obj.ar || ""
  ].join(" ").toLowerCase();
}

function hasAny(text, words) {
  return words.some(word => text.includes(word));
}

function getScholarshipFlagInfo(item) {
  const id = (item.id || "").toLowerCase();

  const map = {
    hcdp: { src: "Photos/Kurdistan.jpg", alt: "Kurdistan Flag" },
    baldar: { src: "Photos/Kurdistan.jpg", alt: "Kurdistan Flag" },
    auk_scholarships: { src: "Photos/Kurdistan.jpg", alt: "Kurdistan Flag" },
    biu_scholarships: { src: "Photos/Kurdistan.jpg", alt: "Kurdistan Flag" },
    dafi: { src: "Photos/Germany.jpg", alt: "Germany Flag" },
    spark: { src: "Photos/Netherlands.png", alt: "Netherlands Flag" },
    chevening: { src: "Photos/UK.png", alt: "UK Flag" },
    fulbright: { src: "Photos/USA.jpg", alt: "USA Flag" },
    erasmus_mundus: { src: "Photos/europe.png", alt: "Europe Flag" }
  };

  return map[id] || { src: "Photos/default-scholarship.png", alt: "Scholarship" };
}
async function renderUniversityList() {
  const grid = document.getElementById("uniGrid");
  if (!grid) return;

  const data = await loadUGData();
  const list = data.universities || [];

  grid.innerHTML = list.map((u) => {
    const name = pickLang(u.name);
    const city = (u.cityKey || "").toLowerCase();
    const sector = (u.sector || "").toLowerCase();
    const logo = u.logo || "Photos/Ministry Logo.PNG";

    return `
      <a class="uni-card"
         href="university-detail.html?id=${encodeURIComponent(u.id)}"
         data-city="${city}"
         data-sector="${sector}"
         data-name="${escapeHtml(name)}">
        <div class="uni-card-img">
          <img src="${logo}" alt="${escapeHtml(name)}">
        </div>
        <div class="uni-card-title">${escapeHtml(name)}</div>
      </a>
    `;
  }).join("");

  if (typeof filterUniversityCards === "function") {
    filterUniversityCards();
  }
}

async function renderInstituteList() {
  const grid = document.getElementById("uniGrid");
  if (!grid) return;

  const data = await loadUGData();
  const list = data.institutes || [];

  grid.innerHTML = list.map((inst) => {
    const name = pickLang(inst.name);
    const city = (inst.cityKey || "").toLowerCase();
    const sector = (inst.sector || "").toLowerCase();
    const logo = inst.logo || "Photos/Ministry Logo.PNG";

    return `
      <a class="uni-card"
         href="institute-detail.html?id=${encodeURIComponent(inst.id)}"
         data-city="${city}"
         data-sector="${sector}"
         data-name="${escapeHtml(name)}">
        <div class="uni-card-img">
          <img src="${logo}" alt="${escapeHtml(name)}">
        </div>
        <div class="uni-card-title">${escapeHtml(name)}</div>
      </a>
    `;
  }).join("");

  if (typeof filterUniversityCards === "function") {
    filterUniversityCards();
  }
}

async function renderScholarshipList() {
  const grid = document.getElementById("schGrid");
  if (!grid) return;

  const data = await loadScholarshipsData();
  const list = data.scholarships || [];

  const filterWrap = document.getElementById("schFilterTabs");
  if (filterWrap) {
    filterWrap.innerHTML = "";
    filterWrap.style.display = "none";
  }

  grid.innerHTML = list.map((item) => {
    const name = pickLang(item.name);
    const provider = pickLang(item.provider);
    const flagInfo = getScholarshipFlagInfo(item);

    return `
      <a class="sch-card"
         href="scholarship-detail.html?id=${encodeURIComponent(item.id)}"
         data-name="${escapeHtml(name)}">
        <div class="sch-flag">
          <img src="${flagInfo.src}" alt="${escapeHtml(flagInfo.alt)}" class="sch-flag-img">
        </div>
        <div class="sch-title">${escapeHtml(name)}</div>
        <div class="sch-subtitle">${escapeHtml(provider)}</div>
      </a>
    `;
  }).join("");
}

async function renderScholarshipDetail() {
  const titleEl = document.getElementById("schDetailTitle");
  if (!titleEl) return;

  const params = new URLSearchParams(window.location.search);
  const id = params.get("id") || "";
  const data = await loadScholarshipsData();
  const item = (data.scholarships || []).find((s) => s.id === id) || (data.scholarships || [])[0];

  const backText = document.getElementById("schBackText");
  if (backText) backText.textContent = scholarshipDetailLabel("back");

  if (!item) {
    titleEl.textContent = scholarshipDetailLabel("notfound");
    return;
  }

  document.title = `${pickLang(item.name)} – UniGuide Kurdistan`;
  titleEl.textContent = pickLang(item.name);

  const intro = document.getElementById("schDetailIntro");
  if (intro) intro.textContent = pickLang(item.description);

  const whoTitle = document.getElementById("schWhoTitle");
  if (whoTitle) whoTitle.textContent = scholarshipDetailLabel("who");

  const who = document.getElementById("schDetailWho");
  if (who) {
    const eligibility = (item.eligibility && item.eligibility[currentLang]) || item.eligibility?.en || [];
    const priority = (item.priority && item.priority[currentLang]) || item.priority?.en || [];

    who.innerHTML = `
      <p><b>${escapeHtml(scholarshipDetailLabel("eligible"))}</b></p>
      <ul>${eligibility.map((v) => `<li>${escapeHtml(v)}</li>`).join("")}</ul>
      <p><b>${escapeHtml(scholarshipDetailLabel("priority"))}</b></p>
      <ul>${priority.map((v) => `<li>${escapeHtml(v)}</li>`).join("")}</ul>
    `;
  }

  const coverTitle = document.getElementById("schCoverTitle");
  if (coverTitle) coverTitle.textContent = scholarshipDetailLabel("cover");

  const cover = document.getElementById("schDetailCover");
  if (cover) {
    const coverage = (item.coverage && item.coverage[currentLang]) || item.coverage?.en || [];
    cover.innerHTML = `<ul>${coverage.map((v) => `<li>${escapeHtml(v)}</li>`).join("")}</ul>`;
  }

  const infoTitle = document.getElementById("schInfoTitle");
  if (infoTitle) infoTitle.textContent = scholarshipDetailLabel("info");

  const info = document.getElementById("schDetailInfo");
  if (info) {
    const levels = (item.level || []).map(scholarshipLevelText).join(" • ");
    info.innerHTML = `
      <ul>
        <li><b>${escapeHtml(scholarshipDetailLabel("provider"))}:</b> ${escapeHtml(pickLang(item.provider))}</li>
        <li><b>${escapeHtml(scholarshipDetailLabel("destination"))}:</b> ${escapeHtml(pickLang(item.studyDestination))}</li>
        <li><b>${escapeHtml(scholarshipDetailLabel("level"))}:</b> ${escapeHtml(levels)}</li>
        <li><b>${escapeHtml(scholarshipDetailLabel("funding"))}:</b> ${escapeHtml(scholarshipFundingText(item.fundingType || ""))}</li>
      </ul>
    `;
  }

  const docsTitle = document.getElementById("schDocsTitle");
  if (docsTitle) docsTitle.textContent = scholarshipDetailLabel("docs");

  const docs = document.getElementById("schDetailDocs");
  if (docs) {
    const requiredDocuments = (item.requiredDocuments && item.requiredDocuments[currentLang]) || item.requiredDocuments?.en || [];
    docs.innerHTML = `<ul>${requiredDocuments.map((v) => `<li>${escapeHtml(v)}</li>`).join("")}</ul>`;
  }

  const whenTitle = document.getElementById("schWhenTitle");
  if (whenTitle) whenTitle.textContent = scholarshipDetailLabel("when");

  const when = document.getElementById("schDetailWhen");
  if (when) {
    when.innerHTML = `<ul><li>${escapeHtml(pickLang(item.whenToApply))}</li></ul>`;
  }

  const websiteTitle = document.getElementById("schWebsiteTitle");
  if (websiteTitle) websiteTitle.textContent = scholarshipDetailLabel("website");

  const websiteText = document.getElementById("schWebsiteText");
  if (websiteText) websiteText.textContent = scholarshipDetailLabel("website");

  const applyLink = document.getElementById("schApplyLink");
  if (applyLink) {
    applyLink.textContent = scholarshipDetailLabel("open");
    applyLink.href = item.website || "#";
  }
}

window.renderUniversityList = renderUniversityList;
window.renderInstituteList = renderInstituteList;
window.renderScholarshipList = renderScholarshipList;
window.renderScholarshipDetail = renderScholarshipDetail;