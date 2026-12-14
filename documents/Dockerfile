# The Akademija's document worker: Python, Chrome, and the drawing code.
#
# Chrome is pinned to the build the goldens were drawn with. A newer build
# lays text out a little differently, which moves every letter on the page by
# a fraction of a millimetre, so the version is part of the design.
FROM python:3.13-slim

ARG CHROME_VERSION=158.0.8127.88

RUN apt-get update && apt-get install -y --no-install-recommends \
      curl unzip ca-certificates fonts-liberation libnss3 libatk1.0-0 \
      libatk-bridge2.0-0 libcups2 libdrm2 libxkbcommon0 libxcomposite1 \
      libxdamage1 libxfixes3 libxrandr2 libgbm1 libpango-1.0-0 libcairo2 \
      libasound2 libatspi2.0-0 \
    && rm -rf /var/lib/apt/lists/*

RUN curl -fsSL "https://storage.googleapis.com/chrome-for-testing-public/${CHROME_VERSION}/linux64/chrome-linux64.zip" -o /tmp/chrome.zip \
    && unzip -q /tmp/chrome.zip -d /opt \
    && rm /tmp/chrome.zip \
    && ln -s /opt/chrome-linux64/chrome /usr/local/bin/chrome
ENV CHROME_PATH=/usr/local/bin/chrome

WORKDIR /app
COPY requirements.txt requirements-signing.txt ./
RUN pip install --no-cache-dir -r requirements.txt -r requirements-signing.txt

# The fonts are self-hosted: nothing is fetched from a CDN while a document is
# being drawn.
COPY package.json package-lock.json ./
RUN apt-get update && apt-get install -y --no-install-recommends nodejs npm \
    && npm ci --omit=dev \
    && apt-get purge -y npm nodejs && apt-get autoremove -y \
    && rm -rf /var/lib/apt/lists/*

COPY assets ./assets
COPY konfirs_documents ./konfirs_documents

ENV PORT=8082
EXPOSE 8082
CMD ["python", "konfirs_documents/server.py"]
