# constant-history

[Español](#español) · [English](#english)

[![Python Version](https://img.shields.io/badge/python-3.10%2B-blue?style=for-the-badge&logo=python)](pyproject.toml)
[![License: CC0-1.0](https://img.shields.io/badge/License-CC0%201.0-lightgrey.svg?style=for-the-badge)](LICENSE)
![Metrology: SI 2019](https://img.shields.io/badge/Metrology-SI%202019%20Redefinition-9333ea?style=for-the-badge)

---

## Español

> **Una historia computable de cómo la física aprendió a medir sus constantes.**

`constant-history` (`chist`) registra cómo evolucionaron a lo largo del tiempo los valores, las incertidumbres y el estado metrológico de las constantes físicas fundamentales.

Las constantes físicas no aparecieron con los valores que se emplean actualmente: fueron estimadas, medidas, remedidas, debatidas, corregidas, recomendadas, refinadas y, en varios casos, fijadas de manera exacta por definición. Este proyecto hace que esa trayectoria sea trazable, interactiva y computable.

### Visualizador web interactivo

Accedé a la aplicación cliente autónoma con interfaz bilingüe (`ES / EN`) abriendo `index.html` de forma local:

- **Evolución temporal con barras de error**: gráficos SVG interactivos del valor aceptado ($\pm\sigma$) y de la reducción logarítmica de la incertidumbre relativa ($\log_{10} u_r$).
- **Máquina del tiempo metrológica**: control deslizante temporal (1790–2021) con política estricta de *no-future-leakage*.
- **Comparador histórico (Diff)**: cálculo de desplazamiento del valor nominal y factor de mejora de precisión entre dos años cualesquiera.
- **El Nuevo SI (2019)**: resumen interactivo de las constantes definitorias del Sistema Internacional de Unidades y su materialización (balanza de Kibble, esferas de silicio $^{28}\mathrm{Si}$, reloj de cesio).
- **Consola CLI web**: emulador interactivo con los comandos `show`, `timeline`, `value`, `diff`, `demo`, `help` y `clear`.

### Constantes curadas

| Símbolo | Nombre | Unidades SI | Estado actual | Primer hito histórico |
|---|---|---|---|---|
| **$G$** | Constante de gravitación de Newton | $\mathrm{m^3 \cdot kg^{-1} \cdot s^{-2}}$ | Medida experimental ($u_r \approx 2.2 \times 10^{-5}$) | Henry Cavendish (1798) |
| **$c$** | Velocidad de la luz en el vacío | $\mathrm{m \cdot s^{-1}}$ | **Exacta por definición** (1983) | Ole Rømer (1676) |
| **$h$** | Constante de Planck | $\mathrm{J \cdot s}$ | **Exacta por definición** (2019) | Max Planck (1900) |
| **$e$** | Carga eléctrica elemental | $\mathrm{C}$ | **Exacta por definición** (2019) | Robert Millikan (1909 / 1913) |
| **$k_B$** | Constante de Boltzmann | $\mathrm{J \cdot K^{-1}}$ | **Exacta por definición** (2019) | Max Planck (1900) |
| **$N_A$** | Constante de Avogadro | $\mathrm{mol^{-1}}$ | **Exacta por definición** (2019) | Jean Perrin (1909) |
| **$\alpha$** | Constante de estructura fina | Adimensional | Medida experimental ($u_r \approx 1.5 \times 10^{-10}$) | Arnold Sommerfeld (1916) |

El visualizador web (`js/constants-data.js`) incluye las 7 constantes anteriores; el corpus JSON utilizado por el CLI y la API de Python (`data/corpus.json`) contiene el núcleo validado (`G`, `c`, `h`, `e`, `alpha`).

### Instalación y CLI en Python

Instalación local editable con `uv` o `pip`:

```bash
uv pip install -e .
```

#### Comandos del CLI (`chist`)

El CLI opera en español por defecto y admite `--lang es|en` en todos los subcomandos:

```bash
# Ejecutar la demostración principal (historia de G, exactificación de h, consulta histórica de c)
chist demo

# Estado actual de una constante
chist show h

# Cronología de una constante
chist timeline G

# Consulta retrospectiva as-of (máquina del tiempo metrológica)
chist value c --year 1980
chist value c --year 1990

# Comparar evolución de valor e incertidumbre entre dos épocas
chist diff h --from 1986 --to 2019

# Validar integridad referencial del corpus
chist lint

# Cambiar idioma de salida a inglés
chist timeline G --lang en

# Iniciar la API FastAPI y la interfaz local
chist-web
```

### API en Python

```python
from constant_history.api import load

history = load()
G = history.get_constant("G")

# Cronología como DataFrame de pandas
df = history.timeline_df("G")

# Consulta retrospectiva sin fuga de datos futuros
c_1980 = history.as_of("c", 1980)
print(f"Velocidad de la luz en 1980: {c_1980.value} +/- {c_1980.uncertainty} {c_1980.unit}")
```

### Filosofía metrológica de los datos

1. **Sin fuga de futuro (*no future leakage*)**: una consulta para 1950 nunca devuelve ajustes ni datos publicados a partir de 1951.
2. **Exacto vs. medido**: distinción explícita entre incertidumbre cero (fijación por definición en el SI) y precisión experimental muy elevada.
3. **Trazabilidad y proveniencia**: cada hito conserva su fuente bibliográfica y autoridad metrológica (Cavendish, Birge, DuMond & Cohen, CODATA 1969–2018, CGPM).

### Estructura del repositorio

- `index.html`, `css/style.css`, `js/`: aplicación web estática bilingüe (`ES / EN`) con trazador SVG y consola emulada.
- `data/corpus.json`: corpus metrológico validado por esquema Pydantic.
- `src/constant_history/`: modelos (`models.py`), motor de consultas (`corpus.py`), API (`api.py`), CLI (`cli.py`) y servidor FastAPI (`web.py`).
- `tests/test_corpus.py`: pruebas unitarias de carga, orden cronológico, integridad y consultas retrospectivas.

### Licencia

Dedicado al dominio público bajo [CC0 1.0 Universal](LICENSE). Datos recopilados a partir de los informes del CODATA Task Group on Fundamental Constants y resoluciones de la CGPM / BIPM.

---

## English

> **A computable history of how physics learned to measure its constants.**

`constant-history` (`chist`) tracks how the values, uncertainties, and metrological status of fundamental physical constants have changed over time.

Physical constants did not appear with the values used today: they were estimated, measured, re-measured, debated, corrected, recommended, refined, and—in several cases—ultimately fixed by definition. This project makes that history traceable, interactive, and computable.

### Interactive Web Visualizer

Open the standalone client application with its built-in bilingual interface (`ES / EN`) by opening `index.html` locally:

- **Temporal Evolution with Error Bars**: interactive SVG charts showing accepted values ($\pm\sigma$) and the logarithmic reduction of relative uncertainty ($\log_{10} u_r$).
- **Metrological Time Machine**: timeline slider (1790–2021) enforcing a strict *no-future-leakage* policy.
- **Historical Comparator (Diff)**: nominal value shift and precision improvement factor between any two years.
- **The New SI (2019)**: interactive overview of the defining constants of the International System of Units and their physical realizations (Kibble balance, $^{28}\mathrm{Si}$ spheres, cesium atomic clock).
- **Web CLI Console**: interactive terminal emulator supporting `show`, `timeline`, `value`, `diff`, `demo`, `help`, and `clear`.

### Curated Constants

| Symbol | Name | SI Units | Current Status | Earliest Historical Milestone |
|---|---|---|---|---|
| **$G$** | Newtonian Constant of Gravitation | $\mathrm{m^3 \cdot kg^{-1} \cdot s^{-2}}$ | Experimental measurement ($u_r \approx 2.2 \times 10^{-5}$) | Henry Cavendish (1798) |
| **$c$** | Speed of Light in Vacuum | $\mathrm{m \cdot s^{-1}}$ | **Exact by definition** (1983) | Ole Rømer (1676) |
| **$h$** | Planck Constant | $\mathrm{J \cdot s}$ | **Exact by definition** (2019) | Max Planck (1900) |
| **$e$** | Elementary Charge | $\mathrm{C}$ | **Exact by definition** (2019) | Robert Millikan (1909 / 1913) |
| **$k_B$** | Boltzmann Constant | $\mathrm{J \cdot K^{-1}}$ | **Exact by definition** (2019) | Max Planck (1900) |
| **$N_A$** | Avogadro Constant | $\mathrm{mol^{-1}}$ | **Exact by definition** (2019) | Jean Perrin (1909) |
| **$\alpha$** | Fine-Structure Constant | Dimensionless | Experimental measurement ($u_r \approx 1.5 \times 10^{-10}$) | Arnold Sommerfeld (1916) |

The standalone web visualizer (`js/constants-data.js`) includes all 7 constants above; the JSON corpus used by the Python CLI and API (`data/corpus.json`) contains the validated core subset (`G`, `c`, `h`, `e`, `alpha`).

### Installation and Python CLI

Local editable install with `uv` or `pip`:

```bash
uv pip install -e .
```

#### CLI Commands (`chist`)

The CLI defaults to Spanish output and supports `--lang es|en` across all subcommands:

```bash
# Run flagship demo (history of G, exactification of h, time machine for c)
chist demo

# Current status of a constant
chist show h

# Chronological timeline of a constant
chist timeline G

# As-of historical query (metrological time machine)
chist value c --year 1980
chist value c --year 1990

# Compare value and uncertainty evolution between two eras
chist diff h --from 1986 --to 2019

# Validate corpus referential integrity
chist lint

# Switch output language to English
chist timeline G --lang en

# Launch the local FastAPI server and web interface
chist-web
```

### Python API

```python
from constant_history.api import load

history = load()
G = history.get_constant("G")

# Chronological timeline as a pandas DataFrame
df = history.timeline_df("G")

# Retrospective query without future leakage
c_1980 = history.as_of("c", 1980)
print(f"Speed of light in 1980: {c_1980.value} +/- {c_1980.uncertainty} {c_1980.unit}")
```

### Metrological Data Philosophy

1. **No future leakage**: a query for 1950 never returns adjustments or values published from 1951 onward.
2. **Exact vs. measured**: explicit distinction between zero uncertainty (fixed by SI definition) and very high experimental precision.
3. **Traceability and provenance**: every milestone preserves its bibliographic reference and metrological authority (Cavendish, Birge, DuMond & Cohen, CODATA 1969–2018, CGPM).

### Repository Structure

- `index.html`, `css/style.css`, `js/`: standalone bilingual (`ES / EN`) web application with SVG plotter and terminal emulator.
- `data/corpus.json`: Pydantic-validated metrological corpus.
- `src/constant_history/`: data models (`models.py`), query engine (`corpus.py`), Python API (`api.py`), CLI (`cli.py`), and FastAPI server (`web.py`).
- `tests/test_corpus.py`: unit tests covering corpus loading, chronological ordering, integrity linting, and as-of queries.

### License

Dedicated to the public domain under [CC0 1.0 Universal](LICENSE). Data compiled from reports of the CODATA Task Group on Fundamental Constants and CGPM / BIPM resolutions.
