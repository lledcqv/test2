async function loadUGData() {
  const r = await fetch("data/ug_data.json");
  if (!r.ok) throw new Error("Cannot load ug_data.json");
  return await r.json();
}

function makePills(container, items, className) {
  if (!container) return;
  container.innerHTML = "";

  if (!items || !items.length) {
    container.innerHTML = `<div class="${className}">—</div>`;
    return;
  }

  items.forEach(item => {
    const div = document.createElement("div");
    div.className = className;
    div.textContent = item;
    container.appendChild(div);
  });
}

function makeJobs(container, jobs) {
  if (!container) return;
  container.innerHTML = "";

  if (!jobs || !jobs.length) {
    container.innerHTML = `<div class="job-box"><span>—</span><p>No jobs added yet.</p></div>`;
    return;
  }

  jobs.forEach(job => {
    const div = document.createElement("div");
    div.className = "job-box";

    if (typeof job === "string") {
      div.innerHTML = `<span>${job}</span><p></p>`;
    } else {
      div.innerHTML = `<span>${job.title || "—"}</span><p>${job.desc || ""}</p>`;
    }

    container.appendChild(div);
  });
}

function getMarkName(markObj, enName) {
  if (!markObj || typeof markObj !== "object") return enName;
  if (currentLang === "ku") return markObj.ku || enName;
  if (currentLang === "ar") return markObj.ar || enName;
  return markObj.en || enName;
}

function getMarkValue(markObj) {
  if (markObj && typeof markObj === "object" && "value" in markObj) {
    return markObj.value ?? "—";
  }
  return markObj ?? "—";
}

async function renderDepartment() {
  const titleEl = document.getElementById("deptTitle");
  const descEl = document.getElementById("deptDescription");
  const subjectsEl = document.getElementById("deptSubjects");
  const marksEl = document.getElementById("deptMarks");
  const yearsEl = document.getElementById("deptYears");
  const jobsEl = document.getElementById("deptJobs");
  const locationEl = document.getElementById("deptLocation");
  const websiteEl = document.getElementById("deptWebsite");

  if (!titleEl || !descEl) return;

  const params = new URLSearchParams(window.location.search);
  const uniId = params.get("uni");
  const deptId = params.get("dept");

  const data = await loadUGData();
  const uni = (data.universities || []).find(u => u.id === uniId);
  if (!uni) return;

  let foundDept = null;

  (uni.colleges || []).forEach(college => {
    (college.departments || []).forEach(dep => {
      if (dep.id === deptId) foundDept = dep;
    });
  });

  if (!foundDept) {
    titleEl.textContent = "Department not found.";
    return;
  }

  titleEl.textContent = pickLang(foundDept.name);
  descEl.textContent = pickLang(foundDept.description);

  makePills(subjectsEl, foundDept.subjects?.[currentLang] || [], "subject-pill");

  const marks = foundDept.marks || {};
  const zankolineName = getMarkName(marks.zankoline, "Zankoline");
  const parallelName = getMarkName(marks.parallel, "Parallel");
  const nightName = getMarkName(marks.night, "Night");

  const zankolineValue = getMarkValue(marks.zankoline);
  const parallelValue = getMarkValue(marks.parallel);
  const nightValue = getMarkValue(marks.night);

  makePills(
    marksEl,
    [
      `${zankolineName}: ${zankolineValue}`,
      `${parallelName}: ${parallelValue}`,
      `${nightName}: ${nightValue}`
    ],
    "mark-pill"
  );

  if (yearsEl) {
    yearsEl.textContent = foundDept.years
      ? `${foundDept.years} ${t("years_suffix") || ""}`.trim()
      : "—";
  }

  makeJobs(jobsEl, foundDept.jobs?.[currentLang] || []);

  if (locationEl) {
    const locationText =
      pickLang(foundDept.locationText) ||
      pickLang(uni.locationText) ||
      "Location not added yet.";

    const locationUrl = foundDept.locationUrl || uni.locationUrl || "";

    if (locationUrl) {
      if (locationUrl.includes("google.com/maps/embed")) {
        locationEl.innerHTML = `
          <iframe
            class="dept-map-frame"
            src="${locationUrl}"
            allowfullscreen=""
            loading="lazy"
            referrerpolicy="no-referrer-when-downgrade">
          </iframe>
        `;
      } else {
        locationEl.innerHTML = `
          <a href="${locationUrl}" target="_blank" rel="noopener noreferrer">${locationText}</a>
        `;
      }
    } else {
      locationEl.innerHTML = `<span class="map-placeholder">${locationText}</span>`;
    }
  }

  if (websiteEl) {
    const website = foundDept.website || uni.website;

    if (website && website !== "—") {
      websiteEl.innerHTML = `<a href="${website}" target="_blank" rel="noopener noreferrer">${website}</a>`;
    } else {
      websiteEl.textContent = "Website not added yet.";
    }
  }
}

document.addEventListener("DOMContentLoaded", renderDepartment);