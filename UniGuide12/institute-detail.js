function esc(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

async function loadUGData() {
  const r = await fetch("data/ug_data.json");
  if (!r.ok) throw new Error("Cannot load ug_data.json");
  return await r.json();
}

function getInstituteFallbackSections() {
  const groups = uiData?.hardcoded_content?.institutes?.department_groups || [];
  return groups.map(group => ({
    id: group.key,
    name: group.title,
    logo: "Photos/Ministry Logo.PNG",
    departments: (group.departments || []).map(dep => ({
      id: dep.key,
      name: dep.name,
      description: {
        en: "Department details will be added soon.",
        ku: "وردەکارییەکانی بەشەکە بەم زووانە زیاد دەکرێن.",
        ar: "سيتم إضافة تفاصيل القسم قريبًا."
      },
      subjects: { en: [], ku: [], ar: [] },
      marks: { zankoline: null, parallel: null, night: null },
      years: null,
      jobs: { en: [], ku: [], ar: [] }
    }))
  }));
}

async function renderInstituteDetail() {
  const container = document.getElementById("instDetailContainer");
  const titleEl = document.getElementById("instDetailTitle");
  const subtitleEl = document.getElementById("instDetailSubtitle");
  const websiteEl = document.getElementById("instWebsiteLink");
  const locationEl = document.getElementById("instLocation");
  if (!container) return;

  const params = new URLSearchParams(window.location.search);
  const id = params.get("id") || "";

  try {
    const data = await loadUGData();
    const inst = (data.institutes || []).find(item => item.id === id);

    if (!inst) {
      if (titleEl) titleEl.textContent = "Institute not found.";
      container.innerHTML = `<p class="detail-empty">Institute not found.</p>`;
      return;
    }

    if (titleEl) titleEl.textContent = pickLang(inst.name) || "Institute";
    if (subtitleEl) subtitleEl.textContent = "";

    if (websiteEl) {
      const website = (inst.website || "").trim();
      websiteEl.textContent = website && website !== "—" ? website : "—";
      if (website && website !== "—") {
        websiteEl.href = website;
        websiteEl.target = "_blank";
        websiteEl.rel = "noopener noreferrer";
      } else {
        websiteEl.removeAttribute("href");
      }
    }

    if (locationEl) {
  const locText = pickLang(inst.locationText) || "Location not added yet.";
  const locUrl = (inst.locationUrl || "").trim();

  if (locUrl) {
    if (locUrl.includes("google.com/maps/embed")) {
      locationEl.innerHTML = `
        <iframe
          class="map-frame"
          src="${locUrl}"
          allowfullscreen=""
          loading="lazy"
          referrerpolicy="no-referrer-when-downgrade">
        </iframe>
        
      `;
    } else {
      locationEl.innerHTML = `
        <a class="web-link" href="${locUrl}" target="_blank" rel="noopener noreferrer">${esc(locText)}</a>
      `;
    }
  } else {
    locationEl.innerHTML = `<span class="map-placeholder">${esc(locText)}</span>`;
  }
}

    const sections = Array.isArray(inst.sections) && inst.sections.length
      ? inst.sections
      : getInstituteFallbackSections();

    if (!sections.length) {
      container.innerHTML = `<p class="detail-empty">No institute sections yet.</p>`;
      return;
    }

    container.innerHTML = sections.map((section, index) => `
      <div class="uni-row">
        <button class="uni-main-box" type="button" aria-expanded="false" aria-controls="inst-section-${index}">
          <div class="uni-logo-circle">
            <img src="${section.logo || inst.logo || "Photos/Ministry Logo.PNG"}" alt="">
          </div>
          <span>${esc(pickLang(section.name) || "Section")}</span>
          <i class="fa-solid fa-chevron-down chevron" aria-hidden="true"></i>
        </button>

        <div class="uni-dept-list" id="inst-section-${index}">
          ${(section.departments || []).map(dep => `
            <a
              href="institute-department-details.html?inst=${encodeURIComponent(inst.id)}&section=${encodeURIComponent(section.id || "")}&dept=${encodeURIComponent(dep.id)}"
              class="dept-box"
            >
              ${esc(pickLang(dep.name) || "Department")}
            </a>
          `).join("")}
        </div>
      </div>
    `).join("");
  } catch (err) {
    console.error(err);
    container.innerHTML = `<p class="detail-empty">Failed to load institute details.</p>`;
  }
}

document.addEventListener("DOMContentLoaded", renderInstituteDetail);
window.renderInstituteDetail = renderInstituteDetail;