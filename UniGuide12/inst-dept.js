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

function formatMark(label, value) {
  if (value === null || value === undefined || value === "" || value === "—") return "";
  return `<div class="mark-pill">${esc(String(value))} ${esc(label)}</div>`;
}

function getListByLang(value) {
  if (Array.isArray(value)) return value;
  if (value && typeof value === "object") {
    const arr = value[currentLang] || value.en || value.ar || value.ku;
    return Array.isArray(arr) ? arr : [];
  }
  return [];
}

async function renderInstituteDepartment() {
  const titleEl = document.getElementById("deptTitle");
  if (!titleEl) return;

  const descEl = document.getElementById("deptDescription");
  const subjectsEl = document.getElementById("deptSubjects");
  const marksEl = document.getElementById("deptMarks");
  const yearsEl = document.getElementById("deptYears");
  const jobsEl = document.getElementById("deptJobs");
  const locationEl = document.getElementById("deptLocation");
  const websiteEl = document.getElementById("deptWebsiteLink");

  const params = new URLSearchParams(window.location.search);
  const instId = params.get("inst") || "";
  const sectionId = params.get("section") || "";
  const deptId = params.get("dept") || "";

  try {
    const data = await loadUGData();
    const inst = (data.institutes || []).find(item => item.id === instId);

    if (!inst) {
      titleEl.textContent = "Department not found.";
      return;
    }

    const sections = Array.isArray(inst.sections) && inst.sections.length
      ? inst.sections
      : getInstituteFallbackSections();

    let department = null;
    let section = null;

    for (const sec of sections) {
      const departments = sec.departments || [];
      const found = departments.find(dep => dep.id === deptId);
      if (found && (!sectionId || (sec.id || "") === sectionId)) {
        department = found;
        section = sec;
        break;
      }
    }

    if (!department) {
      titleEl.textContent = "Department not found.";
      return;
    }

    titleEl.textContent = pickLang(department.name) || "Department";

    if (descEl) {
      descEl.textContent =
        pickLang(department.description) || "Department details will be added soon.";
    }

    if (subjectsEl) {
      const items = getListByLang(department.subjects);
      subjectsEl.innerHTML = items.length
        ? items.map(item => `<div class="subject-pill">${esc(String(item))}</div>`).join("")
        : `<div class="long-box">—</div>`;
    }

    if (marksEl) {
      const marks = department.marks || {};
      const html =
        formatMark("Zankoline", marks.zankoline) +
        formatMark("Parallel", marks.parallel) +
        formatMark("Night", marks.night);
      marksEl.innerHTML = html || `<div class="long-box">—</div>`;
    }

    if (yearsEl) {
      yearsEl.textContent = department.years ? `${department.years}` : "—";
    }

    if (jobsEl) {
      const jobs = getListByLang(department.jobs);
      jobsEl.innerHTML = jobs.length
        ? jobs.map(job => `
            <div class="job-box">
              <span>${esc(typeof job === "string" ? job : (job.title || ""))}</span>
              ${typeof job === "object" && job?.desc ? `<p>${esc(job.desc)}</p>` : ""}
            </div>
          `).join("")
        : `<div class="long-box">—</div>`;
    }

    if (locationEl) {
      const locText =
        pickLang(department.locationText) ||
        pickLang(inst.locationText) ||
        "Location not added yet.";

      const locUrl = (department.locationUrl || inst.locationUrl || "").trim();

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
            <div class="map-text">${esc(locText)}</div>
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

    if (websiteEl) {
      const website = (department.website || inst.website || "").trim();

      websiteEl.textContent = website && website !== "—" ? website : "—";

      if (website && website !== "—") {
        websiteEl.href = website;
        websiteEl.target = "_blank";
        websiteEl.rel = "noopener noreferrer";
      } else {
        websiteEl.removeAttribute("href");
      }
    }

    const subtitleEl = document.getElementById("deptSubtitle");
    if (subtitleEl) {
      subtitleEl.textContent = section ? pickLang(section.name) : "";
    }
  } catch (err) {
    console.error(err);
    titleEl.textContent = "Failed to load department.";
  }
}

document.addEventListener("DOMContentLoaded", renderInstituteDepartment);
window.renderInstituteDepartment = renderInstituteDepartment;