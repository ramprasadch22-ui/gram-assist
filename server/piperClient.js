// =============================================================================
// GramAssist Piper TTS Client
// Communicates with local Python Piper service on 127.0.0.1:5002.
// Configurable via PIPER_SERVICE_URL and PIPER_TIMEOUT_MS.
// Validates responses and handles timeouts, connection errors, and invalid audio.
// Strictly avoids logging raw speech text or sensitive information.
// =============================================================================

const DEFAULT_SERVICE_URL = 'http://127.0.0.1:5002';
const DEFAULT_TIMEOUT_MS = 30000;

/**
 * Returns the sanitized base URL of the Piper service
 * @returns {string}
 */
export function getPiperServiceUrl() {
  const url = process.env.PIPER_SERVICE_URL || DEFAULT_SERVICE_URL;
  return url.replace(/\/+$/, '');
}

/**
 * Returns the configured timeout in milliseconds
 * @returns {number}
 */
export function getPiperTimeoutMs() {
  const val = parseInt(process.env.PIPER_TIMEOUT_MS || '', 10);
  return Number.isFinite(val) && val > 0 ? val : DEFAULT_TIMEOUT_MS;
}

/**
 * Checks whether the local Piper TTS service is running and ready.
 * Uses a short timeout so health checks don't block.
 *
 * @param {number} [timeoutMs=1500]
 * @returns {Promise<{ available: boolean, ready?: boolean, model?: string, error?: string }>}
 */
export async function checkPiperHealth(timeoutMs = 1500) {
  const baseUrl = getPiperServiceUrl();
  const url = `${baseUrl}/health`;

  try {
    const response = await fetch(url, {
      method: 'GET',
      signal: AbortSignal.timeout(timeoutMs)
    });

    if (!response.ok) {
      return {
        available: false,
        ready: false,
        error: `HTTP ${response.status}`
      };
    }

    const data = await response.json();
    return {
      available: true,
      ready: Boolean(data.ready),
      model: data.model || null,
      language: data.language || null
    };
  } catch (err) {
    let errorCode = 'UNAVAILABLE';
    if (err.name === 'TimeoutError') {
      errorCode = 'TIMEOUT';
    } else if (err.cause?.code === 'ECONNREFUSED' || err.code === 'ECONNREFUSED') {
      errorCode = 'ECONNREFUSED';
    }

    return {
      available: false,
      ready: false,
      error: errorCode
    };
  }
}

/**
 * Sends Telugu text to the Piper service and returns the generated WAV audio buffer.
 *
 * @param {string} text - Clean Telugu text to synthesize
 * @param {Object} [options]
 * @param {number} [options.timeoutMs] - Optional override for timeout
 * @returns {Promise<{ buffer: Buffer, contentType: string }>}
 */
export async function synthesizeTeluguAudio(text, options = {}) {
  const hasSegments = Array.isArray(options.segments) && options.segments.length > 0;
  const fallbackText = typeof text === 'string' && text.trim()
    ? text.trim()
    : (hasSegments ? options.segments.map((s) => (s?.text || '').trim()).filter(Boolean).join(' ') : '');

  if (!fallbackText) {
    const error = new Error('Text is required and cannot be empty');
    error.statusCode = 400;
    error.code = 'INVALID_TEXT';
    throw error;
  }

  const timeoutMs = options.timeoutMs || getPiperTimeoutMs();
  const baseUrl = getPiperServiceUrl();
  const url = `${baseUrl}/synthesize`;

  const payload = { text: fallbackText };
  if (hasSegments) {
    payload.segments = options.segments.map((seg) => ({
      text: typeof seg?.text === 'string' ? seg.text.trim() : '',
      pauseAfterMs: Math.min(Math.max(Math.round(Number(seg?.pauseAfterMs) || 0), 0), 1200)
    }));
  }

  let response;
  const timeoutSignal = AbortSignal.timeout(timeoutMs);
  const signal = options.signal
    ? (typeof AbortSignal.any === 'function' ? AbortSignal.any([options.signal, timeoutSignal]) : timeoutSignal)
    : timeoutSignal;

  try {
    response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload),
      signal
    });
  } catch (err) {
    if (err.name === 'AbortError' && options.signal?.aborted) {
      const error = new Error('Audio synthesis was cancelled');
      error.statusCode = 499;
      error.code = 'ABORTED';
      throw error;
    }

    if (err.name === 'TimeoutError') {
      const error = new Error(`Piper synthesis timed out after ${timeoutMs}ms`);
      error.statusCode = 504;
      error.code = 'PIPER_TIMEOUT';
      throw error;
    }

    const isRefused = err.cause?.code === 'ECONNREFUSED' || err.code === 'ECONNREFUSED';
    const error = new Error(
      isRefused
        ? 'Piper TTS service is currently offline or unreachable on local port'
        : 'Failed to communicate with Piper TTS service'
    );
    error.statusCode = isRefused ? 503 : 502;
    error.code = isRefused ? 'PIPER_OFFLINE' : 'PIPER_CONNECTION_ERROR';
    throw error;
  }

  if (!response.ok) {
    let message = `Piper service returned status ${response.status}`;
    let code = response.status === 429 ? 'PIPER_BUSY' : 'PIPER_SYNTHESIS_FAILED';
    try {
      const errorJson = await response.json();
      if (errorJson.error) {
        message = errorJson.error;
      }
      if (errorJson.code) {
        code = errorJson.code;
      }
    } catch {
      // Ignore JSON parse error
    }

    const error = new Error(message);
    error.statusCode = response.status >= 400 && response.status < 500 ? response.status : 502;
    error.code = code;
    throw error;
  }

  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('audio/wav') && !contentType.includes('audio/x-wav')) {
    const error = new Error(`Invalid audio response content-type: ${contentType}`);
    error.statusCode = 502;
    error.code = 'INVALID_AUDIO_TYPE';
    throw error;
  }

  const arrayBuffer = await response.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  // Validate WAV container header (must start with RIFF and contain WAVE format)
  if (buffer.length < 44 ||
      buffer.subarray(0, 4).toString('ascii') !== 'RIFF' ||
      buffer.subarray(8, 12).toString('ascii') !== 'WAVE') {
    const error = new Error('Corrupted or invalid WAV format received from Piper');
    error.statusCode = 502;
    error.code = 'CORRUPTED_WAV';
    throw error;
  }

  let segmentTimings = null;
  const rawTimings = response.headers.get('x-piper-segment-timings');
  if (rawTimings) {
    try {
      const parsed = JSON.parse(rawTimings);
      if (Array.isArray(parsed)) {
        segmentTimings = parsed;
      }
    } catch {
      // Ignore malformed timing header
    }
  }

  return {
    buffer,
    contentType: 'audio/wav',
    segmentTimings
  };
}
