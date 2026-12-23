# Konfirs: the embedding worker

The semantic half of the search. Text in, vectors out, on the same server as
everything else: a visitor's question never leaves Konfirs and there is no
bill per query.

| Path                           | What it is                         |
| ------------------------------ | ---------------------------------- |
| `konfirs_embeddings/model.py`  | bge-m3, loaded once, on the CPU    |
| `konfirs_embeddings/server.py` | the HTTP worker                    |
| `requirements.txt`             | torch (CPU wheel) and transformers |

## The model

`BAAI/bge-m3`: multilingual, a hundred languages, Serbian among them, and its
tokenizer was trained on both scripts, so latinica and ćirilica land in the
same place. 1024-dimension dense vector, which is what `search.chunks` stores.

Download it once, into a directory the worker reads from:

```
python -c "from huggingface_hub import snapshot_download, hf_hub_download; \
  snapshot_download('BAAI/bge-m3', local_dir='/srv/models/bge-m3', \
    allow_patterns=['*.json','*.model','*.txt']); \
  hf_hub_download('BAAI/bge-m3','pytorch_model.bin', local_dir='/srv/models/bge-m3')"
```

That is 2.2 GB on disk. The worker never fetches it at run time: a worker
that cannot find the model refuses to start rather than pulling two
gigabytes while a visitor waits.

## Running it

```
pip install -r requirements.txt
EMBEDDING_API_KEYS=... EMBEDDING_MODEL_DIR=/srv/models/bge-m3 \
  EMBEDDING_THREADS=4 PORT=8084 python konfirs_embeddings/server.py
```

`POST /v1/embed` takes `{"texts": [...], "kind": "passage" | "query"}` and
answers `{"vectors": [[...]], "dimensions": 1024, "millis": 205}`.
`GET /healthz` says which model is loaded and how much memory it holds.

## What it costs

Measured in this container, four threads, no GPU:

| What                  | Measured            |
| --------------------- | ------------------- |
| Resident after load   | 1 573 MB            |
| Peak under a batch    | 1 840 MB            |
| Load time             | 2 s warm, 46 s cold |
| Three short texts     | 205 ms              |
| Reindex, 236 passages | about 40 s          |

So: a server with 4 GB of RAM runs it beside everything else; 2 GB is too
little. One query is a fifth of a second at worst, and the reindex is the
only thing that runs it in bulk.

## Where it is used

`lib/search/embed.ts` calls it, `lib/search/vectors.ts` stores what comes
back in `search.chunks`, and `lib/search/hybrid.ts` fuses it with
the search by words. Every one of those answers "no vectors" rather than throwing
when the worker is away, and the search falls back to words alone.
