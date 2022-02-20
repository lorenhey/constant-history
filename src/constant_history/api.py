"""API pública en Python para consultar el corpus metrológico / Public Python API for querying the metrological corpus."""

from pathlib import Path
import pandas as pd
from typing import Optional, List
from .corpus import CorpusEngine
from .models import Constant, Event

DEFAULT_CORPUS_PATH = Path(__file__).parent.parent.parent / "data" / "corpus.json"


class HistoryAPI:
    """Interfaz de alto nivel sobre CorpusEngine / High-level interface over CorpusEngine."""

    def __init__(self, data_path: Optional[Path] = None):
        self.engine = CorpusEngine(data_path or DEFAULT_CORPUS_PATH)

    def get_constant(self, constant_id: str) -> Constant:
        """Obtiene una constante por su identificador / Retrieve a constant by ID."""
        return self.engine.get_constant(constant_id)

    def get_all_constants(self) -> List[Constant]:
        """Lista todas las constantes del corpus / List all constants in the corpus."""
        return self.engine.get_all_constants()

    def timeline(self, constant_id: str) -> List[Event]:
        """Devuelve la cronología de eventos de una constante / Return the event timeline for a constant."""
        return self.engine.timeline(constant_id)

    def as_of(self, constant_id: str, year: int) -> Optional[Event]:
        """Consulta el valor aceptado vigente en un año dado / Query the accepted value as of a given year."""
        return self.engine.as_of(constant_id, year)

    def timeline_df(self, constant_id: str) -> pd.DataFrame:
        """Exporta la cronología de una constante como pandas DataFrame / Export a constant's timeline as a pandas DataFrame."""
        events = self.timeline(constant_id)
        data = []
        for e in events:
            row = {
                "id": e.id,
                "type": e.type,
                "year": e.date.to_float_year(),
                "value": float(e.value),
                "unit": e.unit,
                "source_id": e.source_id,
            }
            if hasattr(e, "uncertainty") and e.uncertainty is not None:
                row["uncertainty"] = float(e.uncertainty)
                row["relative_uncertainty"] = float(e.relative_uncertainty)
            else:
                row["uncertainty"] = 0.0
                row["relative_uncertainty"] = 0.0

            if hasattr(e, "exact"):
                row["exact"] = e.exact
            else:
                row["exact"] = False

            data.append(row)
        return pd.DataFrame(data)


def load(data_path: Optional[Path] = None) -> HistoryAPI:
    """Carga el corpus y devuelve una instancia de HistoryAPI / Load the corpus and return a HistoryAPI instance."""
    return HistoryAPI(data_path)
