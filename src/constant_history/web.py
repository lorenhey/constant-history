"""Servidor web FastAPI y visualizador bilingüe ES/EN para constant-history.

FastAPI web server and bilingual ES/EN visualizer for constant-history.
"""

from fastapi import FastAPI
from fastapi.responses import HTMLResponse
import uvicorn
from .api import load

app = FastAPI(
    title="constant-history API",
    description="Historia computable de las constantes físicas / A computable history of physical constants.",
)
history = load()


@app.get("/api/constants")
def get_constants():
    """Devuelve todas las constantes del corpus / Return all constants in the corpus."""
    return [c.model_dump() for c in history.get_all_constants()]


@app.get("/api/constants/{constant_id}/timeline")
def get_timeline(constant_id: str):
    """Devuelve la cronología de eventos de una constante / Return the event timeline for a constant."""
    events = history.timeline(constant_id)
    return [e.model_dump() for e in events]


@app.get("/", response_class=HTMLResponse)
def get_ui():
    """Interfaz web local bilingüe (ES por defecto, selector ES/EN) / Local bilingual web interface (ES default, ES/EN toggle)."""
    return """
    <!DOCTYPE html>
    <html lang="es">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>constant-history - Historia Computable de las Constantes Físicas / Computable History of Physical Constants</title>
        <meta name="description" content="Historia computable de cómo la física aprendió a medir sus constantes / A computable history of how physics learned to measure its constants.">
        <script src="https://cdn.plot.ly/plotly-2.32.0.min.js"></script>
        <style>
            body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; margin: 0; padding: 20px; color: #333; max-width: 1000px; margin: auto; }
            .topbar { display: flex; justify-content: space-between; align-items: center; gap: 12px; }
            h1 { font-weight: 600; margin: 0; }
            .lang-switch { display: inline-flex; border: 1px solid #cbd5e1; border-radius: 6px; overflow: hidden; }
            .lang-btn { border: none; background: #f8fafc; color: #334155; padding: 6px 12px; font-weight: 700; cursor: pointer; font-size: 13px; }
            .lang-btn.active { background: #0f172a; color: #ffffff; }
            select { padding: 10px; font-size: 16px; margin-bottom: 20px; }
            #plot-value, #plot-uncertainty { width: 100%; height: 500px; margin-bottom: 40px; }
            .info-panel { background: #f5f5f5; padding: 15px; border-radius: 5px; margin-bottom: 20px; }
        </style>
    </head>
    <body>
        <div class="topbar">
            <h1>constant-history</h1>
            <div class="lang-switch" role="group" aria-label="Idioma / Language">
                <button type="button" class="lang-btn active" data-lang="es" aria-pressed="true" onclick="setLanguage('es')">ES</button>
                <button type="button" class="lang-btn" data-lang="en" aria-pressed="false" onclick="setLanguage('en')">EN</button>
            </div>
        </div>
        <p id="subtitle">Una historia computable de cómo la física aprendió a medir sus constantes.</p>

        <select id="constant-select" onchange="loadConstant()">
            <option value="">Seleccioná una constante...</option>
        </select>

        <div id="info" class="info-panel" style="display: none;">
            <h2 id="c-name"></h2>
            <p id="c-desc"></p>
        </div>

        <div id="plot-value"></div>
        <div id="plot-uncertainty"></div>

        <script>
            let currentLang = 'es';
            let cachedConstants = [];

            const CONST_ES = {
                G: { name: 'Constante de gravitación de Newton', description: 'Constante física empírica que interviene en el cálculo de la fuerza gravitatoria entre dos cuerpos.' },
                c: { name: 'Velocidad de la luz en el vacío', description: 'Velocidad de propagación de la luz en el vacío.' },
                h: { name: 'Constante de Planck', description: 'Cuanto elemental de acción electromagnética.' },
                e: { name: 'Carga eléctrica elemental', description: 'Carga eléctrica portada por un solo protón.' },
                alpha: { name: 'Constante de estructura fina', description: 'Constante física fundamental que caracteriza la intensidad de la interacción electromagnética.' }
            };

            const UI_TEXT = {
                es: {
                    title: 'constant-history - Historia Computable de las Constantes Físicas',
                    subtitle: 'Una historia computable de cómo la física aprendió a medir sus constantes.',
                    placeholder: 'Seleccioná una constante...',
                    source: 'Fuente',
                    valueTrace: 'Valor',
                    valueTitle: 'Evolución histórica del valor',
                    yearAxis: 'Año',
                    valueAxis: 'Valor',
                    uncTrace: 'Incertidumbre relativa',
                    uncTitle: 'Evolución de la incertidumbre relativa (escala logarítmica)',
                    uncAxis: 'Incertidumbre relativa',
                    typeMap: { measurement: 'MEDICIÓN', recommended: 'RECOMENDADO', definition: 'DEFINICIÓN' }
                },
                en: {
                    title: 'constant-history - Computable History of Physical Constants',
                    subtitle: 'A computable history of how physics learned to measure its constants.',
                    placeholder: 'Select a constant...',
                    source: 'Source',
                    valueTrace: 'Value',
                    valueTitle: 'Value History',
                    yearAxis: 'Year',
                    valueAxis: 'Value',
                    uncTrace: 'Relative Uncertainty',
                    uncTitle: 'Relative Uncertainty History (Log Scale)',
                    uncAxis: 'Relative Uncertainty',
                    typeMap: { measurement: 'MEASUREMENT', recommended: 'RECOMMENDED', definition: 'DEFINITION' }
                }
            };

            function getConstName(c) {
                return currentLang === 'es' && CONST_ES[c.id] ? CONST_ES[c.id].name : c.name;
            }

            function getConstDesc(c) {
                return currentLang === 'es' && CONST_ES[c.id] ? CONST_ES[c.id].description : c.description;
            }

            function renderSelect(selectedId = '') {
                const t = UI_TEXT[currentLang];
                const select = document.getElementById('constant-select');
                select.innerHTML = '';
                const placeholder = document.createElement('option');
                placeholder.value = '';
                placeholder.textContent = t.placeholder;
                select.appendChild(placeholder);
                cachedConstants.forEach(c => {
                    const opt = document.createElement('option');
                    opt.value = c.id;
                    opt.textContent = `${getConstName(c)} (${c.symbol})`;
                    if (c.id === selectedId) opt.selected = true;
                    select.appendChild(opt);
                });
            }

            function setLanguage(lang) {
                currentLang = lang === 'en' ? 'en' : 'es';
                const t = UI_TEXT[currentLang];
                document.documentElement.lang = currentLang;
                document.title = t.title;
                document.getElementById('subtitle').textContent = t.subtitle;
                document.querySelectorAll('.lang-btn').forEach(btn => {
                    const active = btn.dataset.lang === currentLang;
                    btn.classList.toggle('active', active);
                    btn.setAttribute('aria-pressed', String(active));
                });
                const selectedId = document.getElementById('constant-select').value;
                renderSelect(selectedId);
                if (selectedId) {
                    loadConstant();
                }
            }

            async function init() {
                const res = await fetch('/api/constants');
                cachedConstants = await res.json();
                renderSelect();
            }

            async function loadConstant() {
                const id = document.getElementById('constant-select').value;
                if (!id) return;

                const t = UI_TEXT[currentLang];
                const constant = cachedConstants.find(c => c.id === id);
                if (!constant) return;

                document.getElementById('info').style.display = 'block';
                document.getElementById('c-name').textContent = `${getConstName(constant)} (${constant.symbol})`;
                document.getElementById('c-desc').textContent = getConstDesc(constant);

                const res = await fetch(`/api/constants/${id}/timeline`);
                const events = await res.json();

                const dates = events.map(e => e.date.year + (e.date.month ? (e.date.month - 1) / 12 : 0));
                const values = events.map(e => parseFloat(e.value));
                const errors = events.map(e => e.uncertainty ? parseFloat(e.uncertainty) : 0);
                const relUnc = events.map(e => e.relative_uncertainty ? parseFloat(e.relative_uncertainty) : null);
                const texts = events.map(e => `${t.typeMap[e.type] || e.type.toUpperCase()}<br>${t.source}: ${e.source_id}`);

                if (typeof Plotly === 'undefined') return;

                const trace1 = {
                    x: dates, y: values, error_y: { type: 'data', array: errors, visible: true },
                    mode: 'markers+lines', type: 'scatter', text: texts, name: t.valueTrace
                };
                Plotly.newPlot('plot-value', [trace1], {
                    title: t.valueTitle, xaxis: { title: t.yearAxis }, yaxis: { title: t.valueAxis }
                });

                const validRelUncDates = [];
                const validRelUnc = [];
                const validRelUncTexts = [];
                for (let i = 0; i < events.length; i++) {
                    if (relUnc[i] !== null && relUnc[i] > 0) {
                        validRelUncDates.push(dates[i]);
                        validRelUnc.push(relUnc[i]);
                        validRelUncTexts.push(texts[i]);
                    }
                }
                const trace2 = {
                    x: validRelUncDates, y: validRelUnc,
                    mode: 'markers+lines', type: 'scatter', text: validRelUncTexts, name: t.uncTrace
                };
                Plotly.newPlot('plot-uncertainty', [trace2], {
                    title: t.uncTitle, xaxis: { title: t.yearAxis }, yaxis: { title: t.uncAxis, type: 'log' }
                });
            }

            init();
        </script>
    </body>
    </html>
    """


def run_server():
    """Inicia el servidor Uvicorn en localhost:8000 / Launch the Uvicorn server on localhost:8000."""
    uvicorn.run("constant_history.web:app", host="127.0.0.1", port=8000, reload=True)
