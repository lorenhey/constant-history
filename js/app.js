/**
 * constant-history (CHIST) - Controlador Principal de la Aplicación / Main Application Controller
 * Handles UI interactions, ES/EN i18n, tabs, constants selection, timeline plotting,
 * time machine (as-of query), diff comparator, simulated CLI, and KaTeX rendering.
 */

document.addEventListener("DOMContentLoaded", () => {
  const corpus = CONSTANTS_CORPUS;
  let activeConstantId = "c";
  let currentLang = "es";
  let lastDiffParams = null;

  try {
    const saved = window.localStorage.getItem("chist_lang");
    if (saved === "es" || saved === "en") {
      currentLang = saved;
    }
  } catch (_) {
    currentLang = "es";
  }

  const I18N = {
    es: {
      pageTitle: "Constant History (CHIST) - Historia Computable de las Constantes Físicas",
      orgTag: "Metrología Computacional & Historia de la Física",
      labelConstant: "Constante:",
      btnPrint: "Imprimir / PDF",
      btnPrintTitle: "Imprimir Memoria Histórica o Exportar a PDF",
      btnJsonTitle: "Exportar corpus metrológico completo en JSON",
      tabTimeline: "Evolución & Gráficos",
      tabTimeMachine: "Máquina del Tiempo (As-Of)",
      tabDiff: "Comparador de Épocas (Diff)",
      tabNewSi: "El Nuevo SI (2019)",
      tabTerminal: "Consola CLI chist",
      tabTheory: "Tratado de Metrología",
      loading: "Cargando...",
      currentStatusLbl: "Estado Metrológico Actual",
      siUnitPrefix: "Unidad SI:",
      chartValueTitle: "Evolución del Valor Aceptado y Barras de Incertidumbre (±σ)",
      legendMeasurement: "Medición",
      legendDefinition: "Definición Exacta",
      chartUncTitle: "Curva de Precisión: Reducción Logarítmica de la Incertidumbre Relativa log₁₀(u_r)",
      chartUncSub: "Pendiente de Ganancia de Precisión Metrológica",
      milestonesTitle: "Cronología Detallada de Mediciones y Ajustes",
      badgeDef: "EXACTA POR DEFINICIÓN",
      badgeRec: "VALOR RECOMENDADO",
      badgeMeas: "MEDICIÓN EXPERIMENTAL",
      zeroExact: "0 (Exacto)",
      assignedValue: "Valor Asignado:",
      absUnc: "Incertidumbre absoluta:",
      relUnc: "Incertidumbre relativa:",
      methodLbl: "Método:",
      tmHeading: "Máquina del Tiempo Metrológica",
      tmDesc: "Consultá el estado del consenso científico y los valores aceptados de las constantes en cualquier año sin fuga de datos futuros (<em>strict no-future-leakage</em>).",
      tick1790: "1790 (Revolución Francesa)",
      tick1969: "1969 (1° CODATA)",
      tick1983: "1983 (c exacta)",
      tick2019: "2019 (Nuevo SI)",
      tick2021: "2021 (Hoy)",
      thConstant: "Constante Fundamental",
      thValue: "Valor Aceptado en ese Año",
      thUnit: "Unidad SI",
      thUnc: "Incertidumbre (±σ)",
      thRelUnc: "Incertidumbre Relativa (u_r)",
      thStatus: "Estado",
      thSource: "Fuente Histórica",
      tmTagDef: "EXACTA (Definición)",
      tmTagExp: "Exp.",
      tmUnknown: yr => `Desconocida o sin consenso metrológico en ${yr}`,
      labelFromYear: "Desde Año:",
      labelToYear: "Hasta Año:",
      btnCompare: "Comparar Épocas",
      diffPlaceholder: "Seleccioná una constante y dos años para analizar la evolución y ganancia de precisión metrológica.",
      diffInsufficient: (cid, y1, y2) => `No hay datos suficientes para comparar ${cid} entre ${y1} y ${y2}.`,
      diffRatio: ratio => `${ratio.toFixed(1)}x mayor precisión`,
      diffExactZero: "Incertidumbre reducida a Cero (Fijación exacta en el SI)",
      diffHeader: (name, sym, y1, y2) => `Comparativa Histórica de ${name} (${sym}): Año ${y1} vs ${y2}`,
      diffStateIn: yr => `Estado en ${yr}`,
      diffAcceptedVal: "Valor Aceptado:",
      diffUnc: "Incertidumbre:",
      diffRelUnc: "Incertidumbre Relativa:",
      diffAuthority: "Fuente / Autoridad:",
      diffShift: "Desplazamiento del Valor:",
      diffPrecision: "Evolución de Precisión:",
      nd: "N/D",
      cliTitlebar: "Consola interactiva de metrología chist",
      cliPlaceholder: "Escribí un comando ('help', 'chist show h', 'chist value c --year 1980', 'chist diff h')...",
      cliWelcome: "constant-history CLI v1.4.0 iniciada. Escribí 'help' para explorar comandos.",
      cliSelected: (name, sym) => `Constante seleccionada: ${name} [${sym}]`,
      cliLangSwitched: "Idioma cambiado a Español (ES).",
      cliHelpTitle: "Comandos disponibles de chist CLI:",
      cliHelpShow: "  chist show <c|h|G|e|k|Na|alpha>             : Ver estado actual de una constante",
      cliHelpTimeline: "  chist timeline <id>                         : Ver cronología histórica de eventos",
      cliHelpValue: "  chist value <id> --year <yyyy>              : Máquina del tiempo (as-of query)",
      cliHelpDiff: "  chist diff <id> --from <y1> --to <y2>       : Comparativa de precisión entre épocas",
      cliHelpDemo: "  chist demo                                  : Demostración interactiva guiada",
      cliHelpClear: "  clear                                       : Limpiar pantalla de la terminal",
      cliUnknownCmd: cmd => `Comando '${cmd}' no reconocido. Escribí 'help' para ver opciones.`,
      cliNotFound: cid => `Constante '${cid}' no encontrada. Opciones: c, h, G, e, k, Na, alpha`,
      cliCat: "Categoría:",
      cliUnit: "Unidad SI:",
      cliStatus: "Estado:",
      cliTimelineTitle: (cid, len) => `--- Cronología de ${cid} (${len} hitos) ---`,
      cliValueTitle: (cid, yr) => `Valor de ${cid} en el año ${yr}:`,
      cliValueNone: (cid, yr) => `No hay registro aceptado para ${cid} en ${yr}`,
      cliDiffTitle: (cid, y1, y2) => `Comparativa de ${cid} (${y1} vs ${y2}):`,
      cliYearLbl: "Año",
      cliBy: "s/",
      cliDemo1: "[DEMO] Mostrando la historia del valor de c y su exactificación...",
      cliDemo2: "[DEMO] Cargando el problema histórico de Big G y la crisis de CODATA 1998...",
      cliUnknownSub: sub => `Subcomando chist '${sub}' no reconocido.`,
      jsonFilename: "corpus_constantes_fisicas.json"
    },
    en: {
      pageTitle: "Constant History (CHIST) - Computable History of Physical Constants",
      orgTag: "Computational Metrology & History of Physics",
      labelConstant: "Constant:",
      btnPrint: "Print / PDF",
      btnPrintTitle: "Print Historical Memorandum or Export to PDF",
      btnJsonTitle: "Export full metrological corpus as JSON",
      tabTimeline: "Evolution & Charts",
      tabTimeMachine: "Time Machine (As-Of)",
      tabDiff: "Era Comparator (Diff)",
      tabNewSi: "The New SI (2019)",
      tabTerminal: "chist CLI Console",
      tabTheory: "Metrology Treatise",
      loading: "Loading...",
      currentStatusLbl: "Current Metrological Status",
      siUnitPrefix: "SI Unit:",
      chartValueTitle: "Accepted Value Evolution and Uncertainty Bars (±σ)",
      legendMeasurement: "Measurement",
      legendDefinition: "Exact Definition",
      chartUncTitle: "Precision Curve: Logarithmic Reduction of Relative Uncertainty log₁₀(u_r)",
      chartUncSub: "Metrological Precision Gain Slope",
      milestonesTitle: "Detailed Timeline of Measurements and Adjustments",
      badgeDef: "EXACT BY DEFINITION",
      badgeRec: "RECOMMENDED VALUE",
      badgeMeas: "EXPERIMENTAL MEASUREMENT",
      zeroExact: "0 (Exact)",
      assignedValue: "Assigned Value:",
      absUnc: "Absolute uncertainty:",
      relUnc: "Relative uncertainty:",
      methodLbl: "Method:",
      tmHeading: "Metrological Time Machine",
      tmDesc: "Query the scientific consensus and accepted values of physical constants in any year without future data leakage (<em>strict no-future-leakage</em>).",
      tick1790: "1790 (French Revolution)",
      tick1969: "1969 (1st CODATA)",
      tick1983: "1983 (Exact c)",
      tick2019: "2019 (New SI)",
      tick2021: "2021 (Latest)",
      thConstant: "Fundamental Constant",
      thValue: "Accepted Value in Year",
      thUnit: "SI Unit",
      thUnc: "Uncertainty (±σ)",
      thRelUnc: "Relative Uncertainty (u_r)",
      thStatus: "Status",
      thSource: "Historical Source",
      tmTagDef: "EXACT (Definition)",
      tmTagExp: "Exp.",
      tmUnknown: yr => `Unknown or no metrological consensus in ${yr}`,
      labelFromYear: "From Year:",
      labelToYear: "To Year:",
      btnCompare: "Compare Eras",
      diffPlaceholder: "Select a constant and two years to analyze the evolution and metrological precision gain.",
      diffInsufficient: (cid, y1, y2) => `Insufficient data to compare ${cid} between ${y1} and ${y2}.`,
      diffRatio: ratio => `${ratio.toFixed(1)}x higher precision`,
      diffExactZero: "Uncertainty reduced to Zero (Exact SI definition)",
      diffHeader: (name, sym, y1, y2) => `Historical Comparison of ${name} (${sym}): Year ${y1} vs ${y2}`,
      diffStateIn: yr => `State in ${yr}`,
      diffAcceptedVal: "Accepted Value:",
      diffUnc: "Uncertainty:",
      diffRelUnc: "Relative Uncertainty:",
      diffAuthority: "Source / Authority:",
      diffShift: "Value Shift:",
      diffPrecision: "Precision Evolution:",
      nd: "N/A",
      cliTitlebar: "chist interactive metrology shell",
      cliPlaceholder: "Type a command ('help', 'chist show h', 'chist value c --year 1980', 'chist diff h')...",
      cliWelcome: "constant-history CLI v1.4.0 started. Type 'help' to explore commands.",
      cliSelected: (name, sym) => `Selected constant: ${name} [${sym}]`,
      cliLangSwitched: "Language switched to English (EN).",
      cliHelpTitle: "Available chist CLI commands:",
      cliHelpShow: "  chist show <c|h|G|e|k|Na|alpha>             : Show current status of a constant",
      cliHelpTimeline: "  chist timeline <id>                         : Show chronological event timeline",
      cliHelpValue: "  chist value <id> --year <yyyy>              : Time machine (as-of query)",
      cliHelpDiff: "  chist diff <id> --from <y1> --to <y2>       : Compare precision between two eras",
      cliHelpDemo: "  chist demo                                  : Guided interactive demonstration",
      cliHelpClear: "  clear                                       : Clear terminal screen",
      cliUnknownCmd: cmd => `Unknown command '${cmd}'. Type 'help' to list options.`,
      cliNotFound: cid => `Constant '${cid}' not found. Options: c, h, G, e, k, Na, alpha`,
      cliCat: "Category:",
      cliUnit: "SI Unit:",
      cliStatus: "Status:",
      cliTimelineTitle: (cid, len) => `--- Timeline of ${cid} (${len} milestones) ---`,
      cliValueTitle: (cid, yr) => `Value of ${cid} as of ${yr}:`,
      cliValueNone: (cid, yr) => `No accepted record for ${cid} in ${yr}`,
      cliDiffTitle: (cid, y1, y2) => `Comparison of ${cid} (${y1} vs ${y2}):`,
      cliYearLbl: "Year",
      cliBy: "by",
      cliDemo1: "[DEMO] Showing the history of c and its exact definition...",
      cliDemo2: "[DEMO] Loading the historical problem of Big G and the CODATA 1998 crisis...",
      cliUnknownSub: sub => `Unknown chist subcommand '${sub}'.`,
      jsonFilename: "physical_constants_corpus.json"
    }
  };

  function tr() {
    return I18N[currentLang] || I18N.es;
  }

  function cField(item, field) {
    if (currentLang === "en" && item[`${field}_en`]) {
      return item[`${field}_en`];
    }
    return item[field];
  }

  const plotter = new TimelinePlotter("plot-value-container", "plot-uncertainty-container");

  const constantSelect = document.getElementById("constant-select");
  const tabButtons = document.querySelectorAll(".nav-tab-btn");
  const tabPanes = document.querySelectorAll(".tab-pane");
  const langButtons = document.querySelectorAll(".lang-btn");

  const infoTitle = document.getElementById("info-const-name");
  const infoCategory = document.getElementById("info-const-category");
  const infoUnit = document.getElementById("info-const-unit");
  const infoStatus = document.getElementById("info-const-status");
  const infoDesc = document.getElementById("info-const-desc");
  const eventsListContainer = document.getElementById("events-list-container");

  const timeMachineSlider = document.getElementById("time-machine-slider");
  const timeMachineYearDisplay = document.getElementById("time-machine-year-display");
  const timeMachineTableBody = document.getElementById("time-machine-table-body");

  const diffConstSelect = document.getElementById("diff-constant-select");
  const diffYearFrom = document.getElementById("diff-year-from");
  const diffYearTo = document.getElementById("diff-year-to");
  const btnRunDiff = document.getElementById("btn-run-diff");
  const diffResultCard = document.getElementById("diff-result-card");

  const cliInput = document.getElementById("cli-input");
  const cliOutput = document.getElementById("cli-output");

  if (constantSelect) {
    constantSelect.addEventListener("change", (e) => {
      loadConstant(e.target.value, true);
    });
  }

  langButtons.forEach(btn => {
    btn.addEventListener("click", () => {
      const targetLang = btn.dataset.lang;
      if (targetLang && targetLang !== currentLang) {
        setLanguage(targetLang, true);
      }
    });
  });

  initTabs();
  initTimeMachine();
  initDiffComparator();
  setLanguage(currentLang, false);

  document.getElementById("btn-print-report")?.addEventListener("click", () => {
    window.print();
  });

  document.getElementById("btn-export-json")?.addEventListener("click", () => {
    exportCorpusJson();
  });

  function renderMath() {
    if (window.renderMathInElement) {
      window.renderMathInElement(document.body, {
        delimiters: [
          { left: "$$", right: "$$", display: true },
          { left: "\\[", right: "\\]", display: true },
          { left: "$", right: "$", display: false },
          { left: "\\(", right: "\\)", display: false }
        ],
        throwOnError: false
      });
    }
  }

  function applyStaticTranslations() {
    const t = tr();
    document.documentElement.lang = currentLang;
    document.title = t.pageTitle;

    langButtons.forEach(btn => {
      const isActive = btn.dataset.lang === currentLang;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-pressed", String(isActive));
    });

    document.querySelectorAll("[data-i18n]").forEach(el => {
      const key = el.dataset.i18n;
      if (t[key] !== undefined && typeof t[key] === "string") {
        el.textContent = t[key];
      }
    });

    document.querySelectorAll("[data-i18n-html]").forEach(el => {
      const key = el.dataset.i18nHtml;
      if (t[key] !== undefined && typeof t[key] === "string") {
        el.innerHTML = t[key];
      }
    });

    document.querySelectorAll("[data-i18n-title]").forEach(el => {
      const key = el.dataset.i18nTitle;
      if (t[key] !== undefined && typeof t[key] === "string") {
        el.title = t[key];
      }
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach(el => {
      const key = el.dataset.i18nPlaceholder;
      if (t[key] !== undefined && typeof t[key] === "string") {
        el.placeholder = t[key];
      }
    });

    document.querySelectorAll("[data-lang-content]").forEach(el => {
      el.hidden = el.dataset.langContent !== currentLang;
    });
  }

  function setLanguage(lang, announce = false) {
    currentLang = lang === "en" ? "en" : "es";
    try {
      window.localStorage.setItem("chist_lang", currentLang);
    } catch (_) {
      // Ignore storage restrictions
    }

    const prevDiffCid = diffConstSelect ? diffConstSelect.value : null;

    applyStaticTranslations();
    populateConstantDropdowns(prevDiffCid);
    loadConstant(activeConstantId, false);

    if (timeMachineSlider) {
      updateTimeMachineView(parseInt(timeMachineSlider.value, 10));
    }

    if (lastDiffParams) {
      runDiffComparison(lastDiffParams.cid, lastDiffParams.yFrom, lastDiffParams.yTo);
    } else if (diffResultCard) {
      diffResultCard.innerHTML = `
        <div style="padding: 2.5rem; text-align: center; color: #64748b; background: var(--bg-card); border: 1px solid var(--border-color); border-radius: 8px;" data-i18n="diffPlaceholder">
          ${tr().diffPlaceholder}
        </div>
      `;
    }

    renderMath();

    if (announce) {
      appendCliMessage(tr().cliLangSwitched, "sys");
    }
  }

  function populateConstantDropdowns(selectedDiffCid = null) {
    if (constantSelect) {
      constantSelect.innerHTML = "";
      corpus.constants.forEach(c => {
        const opt = document.createElement("option");
        opt.value = c.id;
        opt.textContent = `${cField(c, "name")} (${c.symbol})`;
        if (c.id === activeConstantId) opt.selected = true;
        constantSelect.appendChild(opt);
      });
    }

    if (diffConstSelect) {
      const targetDiff = selectedDiffCid || (corpus.constants[0] ? corpus.constants[0].id : "");
      diffConstSelect.innerHTML = "";
      corpus.constants.forEach(c => {
        const opt = document.createElement("option");
        opt.value = c.id;
        opt.textContent = `${cField(c, "name")} (${c.symbol})`;
        if (c.id === targetDiff) opt.selected = true;
        diffConstSelect.appendChild(opt);
      });
    }
  }

  function initTabs() {
    tabButtons.forEach(btn => {
      btn.addEventListener("click", () => {
        const targetId = btn.dataset.tab;
        tabButtons.forEach(b => b.classList.remove("active"));
        tabPanes.forEach(p => p.classList.remove("active"));

        btn.classList.add("active");
        const targetPane = document.getElementById(targetId);
        if (targetPane) {
          targetPane.classList.add("active");
          if (targetId === "tab-timeline") {
            setTimeout(() => plotter.render(activeConstantId, corpus, currentLang), 50);
          } else if (targetId === "tab-timemachine") {
            updateTimeMachineView(parseInt(timeMachineSlider.value, 10));
          } else if (targetId === "tab-teoria") {
            renderMath();
          }
        }
      });
    });
  }

  function loadConstant(id, logCli = true) {
    activeConstantId = id;
    const c = corpus.constants.find(item => item.id === id);
    if (!c) return;
    const t = tr();

    if (constantSelect && constantSelect.value !== id) {
      constantSelect.value = id;
    }

    if (infoTitle) infoTitle.textContent = `${cField(c, "name")} (${c.symbol})`;
    if (infoCategory) infoCategory.textContent = cField(c, "category");
    if (infoUnit) infoUnit.textContent = `${t.siUnitPrefix} ${cField(c, "si_unit")}`;
    if (infoStatus) infoStatus.textContent = cField(c, "current_status");
    if (infoDesc) infoDesc.textContent = cField(c, "description");

    plotter.render(id, corpus, currentLang);
    renderMilestones(id);
    renderMath();

    if (logCli) {
      appendCliMessage(t.cliSelected(cField(c, "name"), c.symbol), "sys");
    }
  }

  function renderMilestones(id) {
    if (!eventsListContainer) return;
    eventsListContainer.innerHTML = "";
    const t = tr();

    const events = corpus.events
      .filter(e => e.constant_id === id)
      .sort((a, b) => b.year - a.year);

    events.forEach(e => {
      const card = document.createElement("div");
      card.className = "milestone-card";

      const isDef = e.type === "definition";
      const isRec = e.type === "recommended";
      const badgeCls = isDef ? "badge-def" : isRec ? "badge-rec" : "badge-meas";
      const badgeText = isDef ? t.badgeDef : isRec ? t.badgeRec : t.badgeMeas;

      const uncStr = e.uncertainty !== undefined && e.uncertainty !== null
        ? (e.uncertainty === 0 ? t.zeroExact : `± ${Number(e.uncertainty).toExponential(3)}`)
        : "--";
      const relUncStr = e.relative_uncertainty !== undefined && e.relative_uncertainty !== null
        ? (e.relative_uncertainty === 0 ? "0" : Number(e.relative_uncertainty).toExponential(2))
        : "--";

      const authority = cField(e, "authority");
      const method = cField(e, "method");
      const notes = cField(e, "notes");

      card.innerHTML = `
        <div class="milestone-header">
          <span class="milestone-year">${e.year}</span>
          <span class="milestone-badge ${badgeCls}">${badgeText}</span>
          <span class="milestone-authority">${authority}</span>
        </div>
        <div class="milestone-body">
          <div class="milestone-val-row">
            <span class="lbl">${t.assignedValue}</span>
            <code class="val-mono">${e.value}</code>
          </div>
          <div class="milestone-metrics-row">
            <div><span class="lbl">${t.absUnc}</span> <code>${uncStr}</code></div>
            <div><span class="lbl">${t.relUnc}</span> <code>${relUncStr}</code></div>
            ${method ? `<div><span class="lbl">${t.methodLbl}</span> <em>${method}</em></div>` : ""}
          </div>
          ${notes ? `<div class="milestone-notes"><i class="fa-solid fa-circle-info"></i> ${notes}</div>` : ""}
        </div>
      `;

      eventsListContainer.appendChild(card);
    });
  }

  function initTimeMachine() {
    if (!timeMachineSlider) return;

    timeMachineSlider.addEventListener("input", (e) => {
      const yr = parseInt(e.target.value, 10);
      timeMachineYearDisplay.textContent = yr;
      updateTimeMachineView(yr);
    });
  }

  function updateTimeMachineView(year) {
    if (!timeMachineTableBody) return;
    timeMachineTableBody.innerHTML = "";
    const t = tr();

    corpus.constants.forEach(c => {
      const events = corpus.events
        .filter(e => e.constant_id === c.id && e.year <= year && (e.type === "recommended" || e.type === "definition" || e.type === "measurement"))
        .sort((a, b) => a.year - b.year);

      const latestEvent = events.length > 0 ? events[events.length - 1] : null;
      const trEl = document.createElement("tr");

      if (latestEvent) {
        const isDef = latestEvent.type === "definition";
        const isRec = latestEvent.type === "recommended";
        const tagText = isDef ? t.tmTagDef : isRec ? `CODATA (${latestEvent.year})` : `${t.tmTagExp} (${latestEvent.year})`;
        const tagCls = isDef ? "pill-pass" : isRec ? "pill-warn" : "pill-meas";

        const uncStr = latestEvent.uncertainty === 0 ? t.zeroExact : (latestEvent.uncertainty ? `± ${Number(latestEvent.uncertainty).toExponential(3)}` : "--");
        const relUncStr = latestEvent.relative_uncertainty === 0 ? "0" : (latestEvent.relative_uncertainty ? Number(latestEvent.relative_uncertainty).toExponential(2) : "--");

        trEl.innerHTML = `
          <td><strong>${cField(c, "name")}</strong> (<code>${c.symbol}</code>)</td>
          <td style="font-family: var(--font-mono); font-weight: 700;">${latestEvent.value}</td>
          <td>${cField(c, "si_unit")}</td>
          <td style="font-family: var(--font-mono);">${uncStr}</td>
          <td style="font-family: var(--font-mono);">${relUncStr}</td>
          <td><span class="status-pill-badge ${tagCls}">${tagText}</span></td>
          <td class="text-muted"><small>${cField(latestEvent, "authority")}</small></td>
        `;
      } else {
        trEl.innerHTML = `
          <td><strong>${cField(c, "name")}</strong> (<code>${c.symbol}</code>)</td>
          <td colspan="6" style="color: #64748b; font-style: italic;">
            ${t.tmUnknown(year)}
          </td>
        `;
      }

      timeMachineTableBody.appendChild(trEl);
    });
  }

  function initDiffComparator() {
    if (!btnRunDiff) return;

    btnRunDiff.addEventListener("click", () => {
      const cid = diffConstSelect.value;
      const yFrom = parseInt(diffYearFrom.value, 10);
      const yTo = parseInt(diffYearTo.value, 10);

      runDiffComparison(cid, yFrom, yTo);
    });
  }

  function runDiffComparison(cid, yFrom, yTo) {
    lastDiffParams = { cid, yFrom, yTo };
    const c = corpus.constants.find(item => item.id === cid);
    if (!c || !diffResultCard) return;
    const t = tr();

    const evFrom = getAsOfEvent(cid, yFrom);
    const evTo = getAsOfEvent(cid, yTo);

    if (!evFrom || !evTo) {
      diffResultCard.innerHTML = `<div class="diff-msg-warn">${t.diffInsufficient(cid, yFrom, yTo)}</div>`;
      return;
    }

    const val1 = Number(evFrom.value);
    const val2 = Number(evTo.value);
    const deltaVal = val2 - val1;
    const deltaPct = val1 !== 0 ? (deltaVal / val1) * 100 : 0;

    const unc1 = evFrom.uncertainty !== null ? Number(evFrom.uncertainty) : null;
    const unc2 = evTo.uncertainty !== null ? Number(evTo.uncertainty) : null;

    let precisionRatioStr = t.nd;
    if (unc1 && unc2 && unc2 > 0) {
      const ratio = unc1 / unc2;
      precisionRatioStr = t.diffRatio(ratio);
    } else if (unc2 === 0 && unc1 && unc1 > 0) {
      precisionRatioStr = t.diffExactZero;
    }

    const unit = cField(c, "si_unit");

    diffResultCard.innerHTML = `
      <div class="diff-summary-header">
        <h3>${t.diffHeader(cField(c, "name"), c.symbol, yFrom, yTo)}</h3>
      </div>
      <div class="diff-grid">
        <div class="diff-col">
          <div class="diff-year-title">${t.diffStateIn(yFrom)}</div>
          <div class="diff-metric"><span class="lbl">${t.diffAcceptedVal}</span> <code>${evFrom.value} ${unit}</code></div>
          <div class="diff-metric"><span class="lbl">${t.diffUnc}</span> <code>± ${evFrom.uncertainty ?? t.nd}</code></div>
          <div class="diff-metric"><span class="lbl">${t.diffRelUnc}</span> <code>${evFrom.relative_uncertainty ? Number(evFrom.relative_uncertainty).toExponential(2) : t.nd}</code></div>
          <div class="diff-metric"><span class="lbl">${t.diffAuthority}</span> <em>${cField(evFrom, "authority")}</em></div>
        </div>
        <div class="diff-col">
          <div class="diff-year-title">${t.diffStateIn(yTo)}</div>
          <div class="diff-metric"><span class="lbl">${t.diffAcceptedVal}</span> <code>${evTo.value} ${unit}</code></div>
          <div class="diff-metric"><span class="lbl">${t.diffUnc}</span> <code>± ${evTo.uncertainty ?? t.nd}</code></div>
          <div class="diff-metric"><span class="lbl">${t.diffRelUnc}</span> <code>${evTo.relative_uncertainty ? Number(evTo.relative_uncertainty).toExponential(2) : t.nd}</code></div>
          <div class="diff-metric"><span class="lbl">${t.diffAuthority}</span> <em>${cField(evTo, "authority")}</em></div>
        </div>
      </div>
      <div class="diff-insights-box">
        <div><strong>${t.diffShift}</strong> ${deltaVal >= 0 ? '+' : ''}${deltaVal.toExponential(4)} (${deltaPct >= 0 ? '+' : ''}${deltaPct.toFixed(6)}%)</div>
        <div><strong>${t.diffPrecision}</strong> <span style="color: #10b981; font-weight: 700;">${precisionRatioStr}</span></div>
      </div>
    `;
  }

  function getAsOfEvent(cid, year) {
    const events = corpus.events
      .filter(e => e.constant_id.toLowerCase() === cid.toLowerCase() && e.year <= year && (e.type === "recommended" || e.type === "definition" || e.type === "measurement"))
      .sort((a, b) => a.year - b.year);
    return events.length > 0 ? events[events.length - 1] : null;
  }

  function exportCorpusJson() {
    const blob = new Blob([JSON.stringify(corpus, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = tr().jsonFilename;
    a.click();
    URL.revokeObjectURL(url);
  }

  if (cliInput) {
    cliInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        const cmd = cliInput.value.trim();
        cliInput.value = "";
        executeCliCommand(cmd);
      }
    });
  }

  function appendCliMessage(text, type = "normal") {
    if (!cliOutput) return;
    const line = document.createElement("div");
    line.className = `cli-line cli-${type}`;
    line.textContent = text;
    cliOutput.appendChild(line);
    cliOutput.scrollTop = cliOutput.scrollHeight;
  }

  function executeCliCommand(cmd) {
    const t = tr();
    appendCliMessage(`$ ${cmd}`, "user");
    const parts = cmd.split(" ").filter(p => p.length > 0);
    const root = parts[0]?.toLowerCase() || "";

    switch (root) {
      case "help":
        appendCliMessage(t.cliHelpTitle, "info");
        appendCliMessage(t.cliHelpShow, "sys");
        appendCliMessage(t.cliHelpTimeline, "sys");
        appendCliMessage(t.cliHelpValue, "sys");
        appendCliMessage(t.cliHelpDiff, "sys");
        appendCliMessage(t.cliHelpDemo, "sys");
        appendCliMessage(t.cliHelpClear, "sys");
        break;

      case "clear":
        cliOutput.innerHTML = "";
        break;

      case "chist":
        handleChistCommand(parts.slice(1));
        break;

      default:
        appendCliMessage(t.cliUnknownCmd(cmd), "error");
        break;
    }
  }

  function handleChistCommand(args) {
    const t = tr();
    const sub = args[0]?.toLowerCase();
    if (!sub || sub === "help") {
      executeCliCommand("help");
      return;
    }

    if (sub === "show") {
      const cid = args[1] || "c";
      const c = corpus.constants.find(item => item.id.toLowerCase() === cid.toLowerCase());
      if (!c) {
        appendCliMessage(t.cliNotFound(cid), "error");
        return;
      }
      appendCliMessage(`--- ${cField(c, "name")} (${c.symbol}) ---`, "info");
      appendCliMessage(`  ${t.cliCat}  ${cField(c, "category")}`, "sys");
      appendCliMessage(`  ${t.cliUnit}  ${cField(c, "si_unit")}`, "sys");
      appendCliMessage(`  ${t.cliStatus}     ${cField(c, "current_status")}`, "success");
      appendCliMessage(`  ${cField(c, "description")}`, "sys");
    } else if (sub === "timeline") {
      const cid = args[1] || "G";
      const events = corpus.events.filter(e => e.constant_id.toLowerCase() === cid.toLowerCase());
      appendCliMessage(t.cliTimelineTitle(cid, events.length), "info");
      events.forEach(e => {
        appendCliMessage(`  ${String(e.year).padEnd(6)} [${e.type.padEnd(11)}] = ${e.value} (± ${e.uncertainty || 0}) | ${cField(e, "authority")}`, "sys");
      });
    } else if (sub === "value") {
      const cid = args[1] || "c";
      let yr = 1980;
      const yrIdx = args.indexOf("--year");
      if (yrIdx >= 0 && args[yrIdx + 1]) yr = parseInt(args[yrIdx + 1], 10);

      const ev = getAsOfEvent(cid, yr);
      if (ev) {
        appendCliMessage(t.cliValueTitle(cid, yr), "info");
        appendCliMessage(`  ${ev.value} (± ${ev.uncertainty || 0}) [${ev.type.toUpperCase()}] ${t.cliBy} ${cField(ev, "authority")}`, "success");
      } else {
        appendCliMessage(t.cliValueNone(cid, yr), "error");
      }
    } else if (sub === "diff") {
      const cid = args[1] || "h";
      let y1 = 1986, y2 = 2019;
      const fromIdx = args.indexOf("--from");
      if (fromIdx >= 0 && args[fromIdx + 1]) y1 = parseInt(args[fromIdx + 1], 10);
      const toIdx = args.indexOf("--to");
      if (toIdx >= 0 && args[toIdx + 1]) y2 = parseInt(args[toIdx + 1], 10);

      const ev1 = getAsOfEvent(cid, y1);
      const ev2 = getAsOfEvent(cid, y2);
      if (ev1 && ev2) {
        appendCliMessage(t.cliDiffTitle(cid, y1, y2), "info");
        appendCliMessage(`  ${t.cliYearLbl} ${y1}: ${ev1.value} (± ${ev1.uncertainty}) ${t.cliBy} ${cField(ev1, "authority")}`, "sys");
        appendCliMessage(`  ${t.cliYearLbl} ${y2}: ${ev2.value} (± ${ev2.uncertainty}) ${t.cliBy} ${cField(ev2, "authority")}`, "sys");
        appendCliMessage(`  Delta: ${Number(ev2.value) - Number(ev1.value)}`, "success");
      }
    } else if (sub === "demo") {
      appendCliMessage(t.cliDemo1, "info");
      loadConstant("c", true);
      setTimeout(() => {
        appendCliMessage(t.cliDemo2, "info");
        loadConstant("G", true);
      }, 1500);
    } else {
      appendCliMessage(t.cliUnknownSub(sub), "error");
    }
  }

  appendCliMessage(tr().cliWelcome, "sys");
});
