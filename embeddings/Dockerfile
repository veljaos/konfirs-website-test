# The embedding worker: bge-m3 on the CPU, with the model baked in.
#
# The model is downloaded at build time, at a pinned revision, into the image.
# Two reasons. A worker that fetches two gigabytes on the first request a
# visitor makes is a worker that fails at the worst possible moment; and a
# model that can change under us is a search whose answers can change without
# anybody deploying anything.
#
# It needs about 1.6 GB of memory once the model is loaded, and a little under
# 2 GB while it loads. The compose file gives it a limit, and the host it runs
# on wants 4 GB in all.
FROM python:3.13-slim

# The revision of BAAI/bge-m3 this image is built from. Pinned, not `main`:
# the vectors in the database were made by this exact model, and a different
# one would score them differently.
ARG MODEL_NAME=BAAI/bge-m3
ARG MODEL_REVISION=5617a9f61b028005a4858fdac845db406aefb181

ENV PIP_NO_CACHE_DIR=1
WORKDIR /app

COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt

# The weights, fetched once at build time and never at run time.
# huggingface_hub stays installed: transformers imports it even when it has
# nothing to fetch, and an image that cannot start is worse than one that is
# a few megabytes larger.
ENV EMBEDDING_MODEL_DIR=/opt/model
ENV HF_HUB_OFFLINE=1 TRANSFORMERS_OFFLINE=1
RUN HF_HUB_OFFLINE=0 TRANSFORMERS_OFFLINE=0 python -c "from huggingface_hub import snapshot_download; \
snapshot_download('${MODEL_NAME}', revision='${MODEL_REVISION}', local_dir='/opt/model', \
allow_patterns=['*.json', '*.model', '*.bin', '*.txt'])"

COPY konfirs_embeddings ./konfirs_embeddings

ENV PORT=8084
EXPOSE 8084
# `-I` so nothing is imported from the working directory: the worker runs
# only its own code.
CMD ["python", "-I", "konfirs_embeddings/server.py"]
