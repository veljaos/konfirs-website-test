"""bge-m3, loaded once, on the CPU.

The model is BAAI/bge-m3: multilingual, trained on a hundred languages,
Serbian among them, and it treats latinica and cyrillic as the same words
because its tokenizer was trained on both. It produces a 1024-dimension
dense vector, which is what pgvector stores.

Only the dense vector is used. bge-m3 can also produce sparse and ColBERT
vectors; the sparse half of the search is Meilisearch's job here, and it
does it better and faster than a second scoring pass would.

Nothing here reaches the network at run time. The model is downloaded once,
into the directory `MODEL_DIR` names, and loaded from there; a worker that
cannot find it says so and refuses to start, rather than quietly fetching
2 GB on the first request a visitor makes.
"""

from __future__ import annotations

import os
import threading

import torch
from transformers import AutoModel, AutoTokenizer

MODEL_NAME = os.environ.get("EMBEDDING_MODEL", "BAAI/bge-m3")
MODEL_DIR = os.environ.get("EMBEDDING_MODEL_DIR", "").strip()

#: The longest piece of text the model reads. bge-m3 takes 8192 tokens, but a
#: chunk is a few paragraphs, and a cap keeps one odd document from holding
#: the whole queue.
MAX_TOKENS = int(os.environ.get("EMBEDDING_MAX_TOKENS", "1024"))

#: The dense vector's size. Written here as well as in the migration, because
#: a mismatch between the two is otherwise found only when a query returns
#: nothing.
DIMENSIONS = 1024

_lock = threading.Lock()
_loaded: tuple[object, object] | None = None


def source() -> str:
    """Where the model is read from: a local directory, or the hub's name."""
    return MODEL_DIR or MODEL_NAME


def load() -> tuple[object, object]:
    """The tokenizer and the model, loaded once and kept."""
    global _loaded
    with _lock:
        if _loaded is None:
            where = source()
            tokenizer = AutoTokenizer.from_pretrained(where)
            model = AutoModel.from_pretrained(where)
            model.eval()
            torch.set_num_threads(int(os.environ.get("EMBEDDING_THREADS", "2")))
            _loaded = (tokenizer, model)
    return _loaded


@torch.inference_mode()
def embed(texts: list[str]) -> list[list[float]]:
    """One normalised dense vector per text.

    bge-m3's dense vector is the last hidden state of the first token, the
    CLS, normalised. Normalised, so a dot product is a cosine and pgvector's
    `<=>` is the distance that matches what the model was trained on.
    """
    if not texts:
        return []

    tokenizer, model = load()
    batch = tokenizer(
        texts,
        padding=True,
        truncation=True,
        max_length=MAX_TOKENS,
        return_tensors="pt",
    )
    out = model(**batch)
    dense = out.last_hidden_state[:, 0]
    dense = torch.nn.functional.normalize(dense, p=2, dim=-1)
    return [[float(value) for value in row] for row in dense]
