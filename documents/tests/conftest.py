"""Make `konfirs_documents` importable the way the worker imports it."""

import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "konfirs_documents"))
sys.path.insert(0, str(ROOT))
