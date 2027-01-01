// Pusaka3D AR Explainer -- Module 5.
// Loads assets/hotspots.json, injects <model-viewer> hotspot slots, and
// drives the info panel, language toggle, and a simple "quiz mode" that
// turns the hotspots into a tap-the-right-part game. Vanilla JS, no
// framework, no build step -- open index.html (served over http, not
// file://, so the module script and the JSON fetch both work) and it runs.

(function () {
  "use strict";

  const viewer = document.getElementById("viewer");
  const infoPanel = document.getElementById("info-panel");
  const infoTitle = document.getElementById("info-title");
  const infoText = document.getElementById("info-text");
  const infoSources = document.getElementById("info-sources");
  const infoSourcesHeading = document.getElementById("info-sources-heading");
  const infoSourcesList = document.getElementById("info-sources-list");
  const infoClose = document.getElementById("info-close");
  const langToggle = document.getElementById("lang-toggle");
  const quizToggle = document.getElementById("quiz-toggle");
  const quizBanner = document.getElementById("quiz-banner");
  const quizTargetEl = document.getElementById("quiz-target");
  const quizScoreEl = document.getElementById("quiz-score");

  // Interface text. Hotspot text comes from assets/hotspots.json.
  const UI = {
    en: {
      loading: "Loading the temple model\u2026",
      ar: "View in your space (AR)",
      quizOn: "Quiz mode: on",
      quizOff: "Quiz mode: off",
      quizPrompt: "Tap the part named:",
      sources: "Sources",
      close: "Close",
      language: "Switch to Indonesian",
      correct: "Correct!",
      wrong: "Not quite",
      wrongText: (picked, target) => `That was the ${picked}. Keep looking for the ${target}.`,
    },
    id: {
      loading: "Memuat model candi\u2026",
      ar: "Lihat di ruanganmu (AR)",
      quizOn: "Mode kuis: aktif",
      quizOff: "Mode kuis: mati",
      quizPrompt: "Ketuk bagian bernama:",
      sources: "Sumber",
      close: "Tutup",
      language: "Ganti ke bahasa Inggris",
      correct: "Benar!",
      wrong: "Belum tepat",
      wrongText: (picked, target) => `Itu ${picked}. Cari lagi ${target}.`,
      footer: "Modul 5 Grafika Komputer, S1 Informatika, UM Surabaya. Model: candi low-poly "
        + "dari Modul 3 (180 segitiga) dengan tekstur batu pasir prosedural, diubah menjadi GLB "
        + "dan USDZ. Teksnya menjelaskan kosmologi candi Hindu-Buddha di Jawa secara umum, dan "
        + "sumbernya ada di tiap panel info.",
    },
  };
  // The English text written in index.html is the fallback.
  const footerEl = document.querySelector('[data-i18n="footer"]');
  UI.en.footer = footerEl ? footerEl.textContent : "";

  // Start in the browser's language when it is Indonesian, otherwise English.
  let lang = (navigator.language || "en").toLowerCase().startsWith("id") ? "id" : "en";
  let quizMode = false;
  let hotspots = [];
  let quizTarget = null;
  let quizScore = { correct: 0, attempts: 0 };
  // Redraws whatever the info panel is showing, so a language change can refresh it.
  let drawPanel = null;

  function t(hotspot, field) {
    return hotspot[`${field}_${lang}`];
  }

  // Per-hotspot sources (attribution): rendered as real links that open in a
  // new tab, with a localized heading.
  function renderSources(hotspot) {
    if (!infoSources || !infoSourcesList) return;
    infoSourcesList.innerHTML = "";
    const sources = Array.isArray(hotspot.sources) ? hotspot.sources : [];
    if (sources.length === 0) {
      infoSources.hidden = true;
      return;
    }
    if (infoSourcesHeading) {
      infoSourcesHeading.textContent = UI[lang].sources;
    }
    sources.forEach((src) => {
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.href = src.url;
      a.textContent = src.label || src.url;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      li.appendChild(a);
      infoSourcesList.appendChild(li);
    });
    infoSources.hidden = false;
  }

  function openPanel(draw) {
    drawPanel = draw;
    draw();
    infoPanel.hidden = false;
  }

  function showInfo(hotspot) {
    openPanel(() => {
      infoTitle.textContent = t(hotspot, "name");
      infoText.textContent = t(hotspot, "text");
      renderSources(hotspot);
    });
  }

  function hideInfo() {
    infoPanel.hidden = true;
    drawPanel = null;
  }

  function updateQuizBanner() {
    if (quizTarget) quizTargetEl.textContent = t(quizTarget, "name");
    quizScoreEl.textContent = `${quizScore.correct}/${quizScore.attempts}`;
  }

  function pickNewQuizTarget() {
    if (hotspots.length === 0) return;
    const others = hotspots.filter((h) => h !== quizTarget);
    quizTarget = others[Math.floor(Math.random() * others.length)] || hotspots[0];
  }

  function handleHotspotClick(hotspot) {
    if (!quizMode) {
      showInfo(hotspot);
      return;
    }
    const target = quizTarget;
    quizScore.attempts += 1;
    if (hotspot.id === target.id) {
      quizScore.correct += 1;
      openPanel(() => {
        infoTitle.textContent = UI[lang].correct;
        infoText.textContent = `${t(hotspot, "name")}: ${t(hotspot, "text")}`;
        renderSources(hotspot);
      });
      pickNewQuizTarget();
    } else {
      // Keep the same target, so the hint in the panel matches the banner.
      openPanel(() => {
        infoTitle.textContent = UI[lang].wrong;
        infoText.textContent = UI[lang].wrongText(t(hotspot, "name"), t(target, "name"));
        infoSources.hidden = true;
      });
    }
    updateQuizBanner();
  }

  function applyLanguage() {
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      el.textContent = UI[lang][el.dataset.i18n];
    });
    langToggle.textContent = lang === "en" ? "EN / ID" : "ID / EN";
    langToggle.setAttribute("aria-label", UI[lang].language);
    infoClose.setAttribute("aria-label", UI[lang].close);
    quizToggle.textContent = quizMode ? UI[lang].quizOn : UI[lang].quizOff;
    hotspots.forEach((h) => {
      const button = viewer.querySelector(`button[slot="hotspot-${h.id}"]`);
      if (button) button.setAttribute("aria-label", t(h, "name"));
    });
    updateQuizBanner();
    if (drawPanel) drawPanel();
  }

  function buildHotspotButton(hotspot) {
    const button = document.createElement("button");
    button.slot = `hotspot-${hotspot.id}`;
    button.className = "hotspot";
    button.dataset.position = hotspot.position.join(" ");
    button.dataset.normal = hotspot.normal.join(" ");
    button.textContent = "+";
    button.setAttribute("aria-label", hotspot.name_en);

    button.addEventListener("click", () => handleHotspotClick(hotspot));
    return button;
  }

  function loadHotspots() {
    fetch("assets/hotspots.json")
      .then((res) => res.json())
      .then((data) => {
        hotspots = data.hotspots;
        hotspots.forEach((hotspot) => {
          viewer.appendChild(buildHotspotButton(hotspot));
        });
        pickNewQuizTarget();
        applyLanguage();
      })
      .catch((err) => {
        console.error("Could not load hotspots.json -- run make_model_glb.py first.", err);
      });
  }

  langToggle.addEventListener("click", () => {
    lang = lang === "en" ? "id" : "en";
    applyLanguage();
  });

  quizToggle.addEventListener("click", () => {
    quizMode = !quizMode;
    quizToggle.setAttribute("aria-pressed", String(quizMode));
    quizBanner.hidden = !quizMode;
    hideInfo();
    if (quizMode) {
      quizScore = { correct: 0, attempts: 0 };
      pickNewQuizTarget();
    }
    applyLanguage();
  });

  infoClose.addEventListener("click", hideInfo);

  // This script is loaded at the end of <body> without `defer`, so the DOM
  // (including <model-viewer>) is already parsed by the time it runs --
  // call directly rather than waiting for an event that may already have fired.
  applyLanguage();
  loadHotspots();
})();
