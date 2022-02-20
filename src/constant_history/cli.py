"""Interfaz de línea de comandos (chist) para constant-history / Command-line interface (chist) for constant-history."""

from pathlib import Path
import typer
from rich.console import Console
from rich.table import Table
from rich.panel import Panel
from .corpus import CorpusEngine
from .models import Constant, RecommendedValue, DefinitionEvent, Measurement

app = typer.Typer(
    help="constant-history: Historia computable de las constantes físicas / A computable history of physical constants."
)
console = Console()

DEFAULT_CORPUS_PATH = Path("data/corpus.json")
FALLBACK_CORPUS_PATH = Path(__file__).parent.parent.parent / "data" / "corpus.json"

CONSTANT_I18N_ES = {
    "G": {
        "name": "Constante de gravitación de Newton",
        "category": "gravitación",
        "description": "Constante física empírica que interviene en el cálculo de la fuerza gravitatoria entre dos cuerpos.",
    },
    "c": {
        "name": "Velocidad de la luz en el vacío",
        "category": "electromagnetismo",
        "description": "Velocidad de propagación de la luz en el vacío.",
    },
    "h": {
        "name": "Constante de Planck",
        "category": "cuántica",
        "description": "Cuanto elemental de acción electromagnética.",
    },
    "e": {
        "name": "Carga eléctrica elemental",
        "category": "electromagnetismo",
        "description": "Carga eléctrica portada por un solo protón.",
    },
    "alpha": {
        "name": "Constante de estructura fina",
        "category": "adimensional",
        "description": "Constante física fundamental que caracteriza la intensidad de la interacción electromagnética.",
    },
}

METHOD_I18N_ES = {
    "torsion balance": "balanza de torsión",
}

STRINGS = {
    "es": {
        "invalid_lang": "Error: Idioma no soportado '{lang}'. Usá 'es' o 'en'.",
        "corpus_not_found": "Error: No se encontró el archivo de corpus en {path}",
        "no_events": "No se encontraron eventos para {cid}",
        "category": "Categoría",
        "exact_by_def": "Exacta por definición ({authority})",
        "recommended_val": "Valor recomendado ({edition})",
        "latest_meas": "Última medición",
        "value": "Valor",
        "rel_unc": "Incertidumbre relativa",
        "timeline_title": "Cronología de {name} ({symbol})",
        "col_year": "Año",
        "col_type": "Tipo",
        "col_value": "Valor",
        "col_unc": "Incertidumbre",
        "col_details": "Detalles",
        "type_def": "[green]Definición[/green]",
        "type_rec": "[yellow]Recomendado[/yellow]",
        "type_meas": "[blue]Medición[/blue]",
        "exact_cell": "[green]EXACTA[/green]",
        "no_as_of": "No se encontró un valor recomendado para {cid} en el año {year}.",
        "as_of_header": "En {year}, el valor aceptado para {name} era:",
        "as_of_exact": "Exacta, {authority}",
        "as_of_from": "de {edition}",
        "comparing": "Comparando [bold cyan]{name}[/bold cyan] ({symbol}) entre {start} y {to}",
        "col_val_unc": "Valor e incertidumbre",
        "col_status": "Estado",
        "status_def": "Definición",
        "status_rec": "Recomendado ({edition})",
        "exact_paren": "(EXACTA)",
        "rel_shift": "Desplazamiento relativo del valor: [bold]{val:.2e}[/bold]",
        "unc_improved": "La incertidumbre mejoró en un factor de [bold green]{factor:.1f}x[/bold green]",
        "demo_panel": "[bold magenta]constant-history[/bold magenta]\nUna historia computable de cómo la física aprendió a medir sus constantes.",
        "demo_1": "\n[bold cyan]1. G: dos siglos de desacuerdo[/bold cyan]",
        "demo_2": "\n[bold cyan]2. La exactificación de la constante de Planck[/bold cyan]",
        "demo_3": "\n[bold cyan]3. Máquina del tiempo: velocidad de la luz en 1980 vs 1990[/bold cyan]",
        "lint_issues": "Se encontraron {n} problemas:",
        "lint_ok": "[green]El corpus está íntegro.[/green]",
    },
    "en": {
        "invalid_lang": "Error: Unsupported language '{lang}'. Use 'es' or 'en'.",
        "corpus_not_found": "Error: Corpus file not found at {path}",
        "no_events": "No events found for {cid}",
        "category": "Category",
        "exact_by_def": "Exact by definition ({authority})",
        "recommended_val": "Recommended Value ({edition})",
        "latest_meas": "Latest Measurement",
        "value": "Value",
        "rel_unc": "Relative uncertainty",
        "timeline_title": "Timeline for {name} ({symbol})",
        "col_year": "Year",
        "col_type": "Type",
        "col_value": "Value",
        "col_unc": "Uncertainty",
        "col_details": "Details",
        "type_def": "[green]Definition[/green]",
        "type_rec": "[yellow]Recommended[/yellow]",
        "type_meas": "[blue]Measurement[/blue]",
        "exact_cell": "[green]EXACT[/green]",
        "no_as_of": "No recommended value found for {cid} as of {year}.",
        "as_of_header": "As of {year}, the accepted value for {name} was:",
        "as_of_exact": "Exact, {authority}",
        "as_of_from": "from {edition}",
        "comparing": "Comparing [bold cyan]{name}[/bold cyan] ({symbol}) from {start} to {to}",
        "col_val_unc": "Value & Uncertainty",
        "col_status": "Status",
        "status_def": "Definition",
        "status_rec": "Recommended ({edition})",
        "exact_paren": "(EXACT)",
        "rel_shift": "Relative shift in value: [bold]{val:.2e}[/bold]",
        "unc_improved": "Uncertainty improved by a factor of [bold green]{factor:.1f}x[/bold green]",
        "demo_panel": "[bold magenta]constant-history[/bold magenta]\nA computable history of how physics learned to measure its constants.",
        "demo_1": "\n[bold cyan]1. G: two centuries of disagreement[/bold cyan]",
        "demo_2": "\n[bold cyan]2. The exactification of the Planck constant[/bold cyan]",
        "demo_3": "\n[bold cyan]3. Time Machine: Speed of Light in 1980 vs 1990[/bold cyan]",
        "lint_issues": "Found {n} issues:",
        "lint_ok": "[green]Corpus is healthy![/green]",
    },
}


def _normalize_lang(lang: str) -> str:
    code = (lang or "es").strip().lower()
    if code not in STRINGS:
        console.print(f"[red]{STRINGS['es']['invalid_lang'].format(lang=lang)} / {STRINGS['en']['invalid_lang'].format(lang=lang)}[/red]")
        raise typer.Exit(1)
    return code


def _const_text(c: Constant, field: str, lang: str) -> str:
    if lang == "es" and c.id in CONSTANT_I18N_ES and field in CONSTANT_I18N_ES[c.id]:
        return CONSTANT_I18N_ES[c.id][field]
    return getattr(c, field)


def _method_text(method: str, lang: str) -> str:
    if lang == "es":
        return METHOD_I18N_ES.get(method, method)
    return method


def get_engine(corpus_path: Path = DEFAULT_CORPUS_PATH, lang: str = "es") -> CorpusEngine:
    resolved = corpus_path
    if not resolved.exists() and corpus_path == DEFAULT_CORPUS_PATH and FALLBACK_CORPUS_PATH.exists():
        resolved = FALLBACK_CORPUS_PATH
    if not resolved.exists():
        msg = STRINGS[lang]["corpus_not_found"].format(path=corpus_path)
        console.print(f"[red]{msg}[/red]")
        raise typer.Exit(1)
    return CorpusEngine(resolved)


@app.command()
def show(
    constant_id: str = typer.Argument(..., help="Identificador de la constante (ej.: G, c, h, e, alpha) / Constant ID (e.g. G, c, h, e, alpha)"),
    corpus_path: Path = typer.Option(DEFAULT_CORPUS_PATH, "--corpus-path", help="Ruta al archivo JSON del corpus / Path to the corpus JSON file"),
    lang: str = typer.Option("es", "--lang", help="Idioma de salida (es|en) / Output language (es|en)"),
):
    """Muestra el estado actual de una constante / Show the current status of a constant."""
    lang = _normalize_lang(lang)
    t = STRINGS[lang]
    engine = get_engine(corpus_path, lang)
    try:
        c = engine.get_constant(constant_id)
    except ValueError as e:
        console.print(f"[red]{e}[/red]")
        raise typer.Exit(1)

    events = engine.timeline(constant_id)
    if not events:
        console.print(f"[yellow]{t['no_events'].format(cid=constant_id)}[/yellow]")
        return

    latest = events[-1]
    c_name = _const_text(c, "name", lang)
    c_cat = _const_text(c, "category", lang)
    c_desc = _const_text(c, "description", lang)

    console.print(f"[bold cyan]{c_name}[/bold cyan] ({c.symbol})")
    console.print(f"{t['category']}: {c_cat}")
    console.print(f"{c_desc}\n")

    if isinstance(latest, DefinitionEvent):
        console.print(f"[bold green]{t['exact_by_def'].format(authority=latest.authority)}[/bold green]")
        console.print(f"{t['value']}: {latest.value} {latest.unit}")
    elif isinstance(latest, RecommendedValue):
        console.print(f"[bold yellow]{t['recommended_val'].format(edition=latest.edition)}[/bold yellow]")
        console.print(f"{t['value']}: {latest.value} ± {latest.uncertainty} {latest.unit}")
        console.print(f"{t['rel_unc']}: {latest.relative_uncertainty}")
    elif isinstance(latest, Measurement):
        console.print(f"[bold blue]{t['latest_meas']}[/bold blue]")
        console.print(f"{t['value']}: {latest.value} ± {latest.uncertainty} {latest.unit}")


@app.command()
def timeline(
    constant_id: str = typer.Argument(..., help="Identificador de la constante / Constant ID"),
    corpus_path: Path = typer.Option(DEFAULT_CORPUS_PATH, "--corpus-path", help="Ruta al archivo JSON del corpus / Path to the corpus JSON file"),
    lang: str = typer.Option("es", "--lang", help="Idioma de salida (es|en) / Output language (es|en)"),
):
    """Muestra la cronología de eventos de una constante / Show the chronological timeline of a constant."""
    lang = _normalize_lang(lang)
    t = STRINGS[lang]
    engine = get_engine(corpus_path, lang)
    try:
        c = engine.get_constant(constant_id)
    except ValueError as e:
        console.print(f"[red]{e}[/red]")
        raise typer.Exit(1)

    events = engine.timeline(constant_id)
    c_name = _const_text(c, "name", lang)
    table = Table(title=t["timeline_title"].format(name=c_name, symbol=c.symbol))
    table.add_column(t["col_year"])
    table.add_column(t["col_type"])
    table.add_column(t["col_value"])
    table.add_column(t["col_unc"])
    table.add_column(t["col_details"])

    for ev in events:
        year_str = str(ev.date.year)
        if isinstance(ev, DefinitionEvent):
            table.add_row(year_str, t["type_def"], str(ev.value), t["exact_cell"], ev.authority)
        elif isinstance(ev, RecommendedValue):
            table.add_row(year_str, t["type_rec"], str(ev.value), str(ev.uncertainty), ev.edition)
        elif isinstance(ev, Measurement):
            method = _method_text(ev.method or "", lang)
            table.add_row(year_str, t["type_meas"], str(ev.value), str(ev.uncertainty), method)

    console.print(table)


@app.command()
def value(
    constant_id: str = typer.Argument(..., help="Identificador de la constante / Constant ID"),
    year: int = typer.Option(..., "--year", help="Año histórico a consultar (as-of) / Year to query as-of"),
    corpus_path: Path = typer.Option(DEFAULT_CORPUS_PATH, "--corpus-path", help="Ruta al archivo JSON del corpus / Path to the corpus JSON file"),
    lang: str = typer.Option("es", "--lang", help="Idioma de salida (es|en) / Output language (es|en)"),
):
    """Obtiene el valor aceptado de una constante vigente en un año específico / Get the accepted value of a constant as of a specific year."""
    lang = _normalize_lang(lang)
    t = STRINGS[lang]
    engine = get_engine(corpus_path, lang)
    try:
        c = engine.get_constant(constant_id)
    except ValueError as e:
        console.print(f"[red]{e}[/red]")
        raise typer.Exit(1)

    ev = engine.as_of(constant_id, year)
    if not ev:
        console.print(f"[yellow]{t['no_as_of'].format(cid=constant_id, year=year)}[/yellow]")
        return

    c_name = _const_text(c, "name", lang)
    console.print(f"[bold]{t['as_of_header'].format(year=year, name=c_name)}[/bold]")
    if isinstance(ev, DefinitionEvent):
        console.print(f"{t['value']}: {ev.value} {ev.unit} ({t['as_of_exact'].format(authority=ev.authority)})")
    elif isinstance(ev, RecommendedValue):
        console.print(f"{t['value']}: {ev.value} ± {ev.uncertainty} {ev.unit} ({t['as_of_from'].format(edition=ev.edition)})")


@app.command()
def diff(
    constant_id: str = typer.Argument(..., help="Identificador de la constante / Constant ID"),
    start: int = typer.Option(..., "--from", help="Año inicial / Start year"),
    to: int = typer.Option(..., "--to", help="Año final / End year"),
    corpus_path: Path = typer.Option(DEFAULT_CORPUS_PATH, "--corpus-path", help="Ruta al archivo JSON del corpus / Path to the corpus JSON file"),
    lang: str = typer.Option("es", "--lang", help="Idioma de salida (es|en) / Output language (es|en)"),
):
    """Compara el valor de una constante entre dos años históricos / Compare a constant's value between two historical years."""
    lang = _normalize_lang(lang)
    t = STRINGS[lang]
    engine = get_engine(corpus_path, lang)
    try:
        c = engine.get_constant(constant_id)
    except ValueError as e:
        console.print(f"[red]{e}[/red]")
        raise typer.Exit(1)

    ev_start = engine.as_of(constant_id, start)
    ev_end = engine.as_of(constant_id, to)

    if not ev_start:
        console.print(f"[yellow]{t['no_as_of'].format(cid=constant_id, year=start)}[/yellow]")
        return
    if not ev_end:
        console.print(f"[yellow]{t['no_as_of'].format(cid=constant_id, year=to)}[/yellow]")
        return

    c_name = _const_text(c, "name", lang)
    console.print(t["comparing"].format(name=c_name, symbol=c.symbol, start=start, to=to))

    def format_ev(ev):
        if isinstance(ev, DefinitionEvent):
            return f"{ev.value} {ev.unit} {t['exact_paren']}"
        return f"{ev.value} ± {ev.uncertainty} {ev.unit}"

    start_str = format_ev(ev_start)
    end_str = format_ev(ev_end)

    table = Table()
    table.add_column(t["col_year"])
    table.add_column(t["col_val_unc"])
    table.add_column(t["col_status"])

    table.add_row(str(start), start_str, t["status_def"] if isinstance(ev_start, DefinitionEvent) else t["status_rec"].format(edition=ev_start.edition))
    table.add_row(str(to), end_str, t["status_def"] if isinstance(ev_end, DefinitionEvent) else t["status_rec"].format(edition=ev_end.edition))

    console.print(table)

    if ev_start.value != 0:
        rel_diff = abs(ev_end.value - ev_start.value) / abs(ev_start.value)
        console.print(t["rel_shift"].format(val=float(rel_diff)))

    if isinstance(ev_start, RecommendedValue) and isinstance(ev_end, RecommendedValue):
        if ev_start.relative_uncertainty > 0:
            unc_improvement = float(ev_start.relative_uncertainty / ev_end.relative_uncertainty)
            console.print(t["unc_improved"].format(factor=unc_improvement))


@app.command()
def demo(
    corpus_path: Path = typer.Option(DEFAULT_CORPUS_PATH, "--corpus-path", help="Ruta al archivo JSON del corpus / Path to the corpus JSON file"),
    lang: str = typer.Option("es", "--lang", help="Idioma de salida (es|en) / Output language (es|en)"),
):
    """Ejecuta la demostración principal del proyecto / Run a flagship demo of the project."""
    lang = _normalize_lang(lang)
    t = STRINGS[lang]
    get_engine(corpus_path, lang)

    console.print(Panel(t["demo_panel"], expand=False))

    # 1. Timeline of G
    console.print(t["demo_1"])
    timeline("G", corpus_path=corpus_path, lang=lang)

    # 2. Transition of h
    console.print(t["demo_2"])
    diff("h", start=1986, to=2019, corpus_path=corpus_path, lang=lang)

    # 3. Time machine c
    console.print(t["demo_3"])
    console.print("[dim]> chist value c --year 1980[/dim]")
    value("c", year=1980, corpus_path=corpus_path, lang=lang)
    console.print("\n[dim]> chist value c --year 1990[/dim]")
    value("c", year=1990, corpus_path=corpus_path, lang=lang)


@app.command()
def lint(
    corpus_path: Path = typer.Option(DEFAULT_CORPUS_PATH, "--corpus-path", help="Ruta al archivo JSON del corpus / Path to the corpus JSON file"),
    lang: str = typer.Option("es", "--lang", help="Idioma de salida (es|en) / Output language (es|en)"),
):
    """Valida la integridad de los datos del corpus / Lint the corpus data."""
    lang = _normalize_lang(lang)
    t = STRINGS[lang]
    engine = get_engine(corpus_path, lang)
    errors = engine.lint()
    if errors:
        console.print(f"[red]{t['lint_issues'].format(n=len(errors))}[/red]")
        for err in errors:
            console.print(f"- {err}")
        raise typer.Exit(1)
    else:
        console.print(t["lint_ok"])


def main():
    app()


if __name__ == "__main__":
    main()
