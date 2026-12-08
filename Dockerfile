# Stage 1: Build React + Vite production frontend
FROM node:22-bookworm-slim AS frontend-builder
WORKDIR /build

COPY package.json package-lock.json ./
RUN npm ci

COPY index.html vite.config.js ./
COPY public ./public
COPY src ./src
COPY server/index.js server/aiService.js server/piperClient.js ./server/
RUN npm run build


# Stage 2: Combined Python 3.13 (Piper TTS) + Node.js 22 runtime
FROM python:3.13-slim-bookworm AS runtime
WORKDIR /app

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    NODE_ENV=production \
    PIPER_HOST=127.0.0.1 \
    PIPER_PORT=5002 \
    PIPER_SERVICE_URL=http://127.0.0.1:5002 \
    PIPER_TIMEOUT_MS=60000 \
    PIPER_MODEL_PATH=/app/models/te_IN-maya-medium.onnx \
    PIPER_CONFIG_PATH=/app/models/te_IN-maya-medium.onnx.json

# Install Node.js 22 LTS + required shared libraries for Node & ONNX Runtime
RUN apt-get update && apt-get install -y --no-install-recommends \
      bash \
      ca-certificates \
      curl \
      libatomic1 \
      libgomp1 \
      libstdc++6 \
      xz-utils \
    && ARCH="$(dpkg --print-architecture)" \
    && case "${ARCH}" in \
         amd64) NODE_ARCH="x64" ;; \
         arm64) NODE_ARCH="arm64" ;; \
         *) echo "Unsupported architecture: ${ARCH}" && exit 1 ;; \
       esac \
    && NODE_VERSION="v22.14.0" \
    && curl -fsSL "https://nodejs.org/dist/${NODE_VERSION}/node-${NODE_VERSION}-linux-${NODE_ARCH}.tar.xz" -o /tmp/node.tar.xz \
    && tar -xJf /tmp/node.tar.xz -C /usr/local --strip-components=1 \
    && rm -f /tmp/node.tar.xz \
    && node -v \
    && rm -rf /var/lib/apt/lists/*

# Install Python Piper TTS dependencies matching verified local environment
COPY server/requirements.txt ./server/requirements.txt
RUN pip install --no-cache-dir -r ./server/requirements.txt \
    && python3 -c "import onnxruntime; from piper.voice import PiperVoice; print('Piper import OK:', onnxruntime.__version__)"

# Download and validate Telugu Piper ONNX model files
RUN mkdir -p /app/models \
    && curl -fSL --retry 3 --retry-delay 2 \
       "https://huggingface.co/rhasspy/piper-voices/resolve/main/te/te_IN/maya/medium/te_IN-maya-medium.onnx" \
       -o "${PIPER_MODEL_PATH}" \
    && curl -fSL --retry 3 --retry-delay 2 \
       "https://huggingface.co/rhasspy/piper-voices/resolve/main/te/te_IN/maya/medium/te_IN-maya-medium.onnx.json" \
       -o "${PIPER_CONFIG_PATH}" \
    && test "$(wc -c < "${PIPER_MODEL_PATH}")" -gt 50000000 \
    && python3 -m json.tool "${PIPER_CONFIG_PATH}" > /dev/null

# Copy Node server, shared intent modules, and built React dist/
COPY package.json ./package.json
COPY server ./server
COPY src/services/intentDetectionService.js ./src/services/intentDetectionService.js
COPY src/utils/schemeMatcher.js ./src/utils/schemeMatcher.js
COPY src/data/prototypeSchemes.js ./src/data/prototypeSchemes.js
COPY --from=frontend-builder /build/dist ./dist

RUN sed -i 's/\r$//' /app/server/start.sh && chmod +x /app/server/start.sh

EXPOSE 5001

CMD ["/app/server/start.sh"]
