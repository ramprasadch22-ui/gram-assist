// =============================================================================
// GramAssist Speech Service — Voice Input (Speech-to-Text)
// Browser Web Speech API wrapper for Telugu (te-IN) and English (en-IN).
// Pure JavaScript service independent of UI, hooks, or external networks/keys.
// =============================================================================

// Active SpeechRecognition instance tracker to prevent overlapping sessions
let activeRecognition = null;
let isExplicitlyStopping = false;

/**
 * Checks if the browser supports Speech Recognition (STT).
 * @returns {boolean} True if Web Speech API recognition is available
 */
export function isSpeechRecognitionSupported() {
  if (typeof window === 'undefined') return false;
  return Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
}

/**
 * Maps short language codes ('te', 'en') to BCP 47 locale codes.
 * Defaults to 'te-IN' for Telugu and 'en-IN' for English.
 * @param {string} [language='te'] - 'te' or 'en'
 * @returns {string} Locale tag ('te-IN' or 'en-IN')
 */
export function getLocale(language = 'te') {
  return (language && language.startsWith('en')) ? 'en-IN' : 'te-IN';
}

/**
 * Starts a speech recognition session using the browser's Web Speech API.
 * Supports callbacks for live interim results and final recognized speech.
 *
 * @param {Object} [options]
 * @param {string} [options.language='te'] - Language to listen in ('te' or 'en')
 * @param {boolean} [options.interimResults=true] - Whether to report interim transcripts
 * @param {Function} [options.onStart] - Callback fired when microphone listening begins
 * @param {Function} [options.onResult] - Callback: ({ transcript: string, isFinal: boolean }) => void
 * @param {Function} [options.onError] - Callback: ({ code: string, message: string }) => void
 * @param {Function} [options.onEnd] - Callback fired when recognition session ends
 * @returns {{ stop: Function, abort: Function }} Controls to cleanly stop or abort
 */
export function startListening({
  language = 'te',
  interimResults = true,
  onStart,
  onResult,
  onError,
  onEnd
} = {}) {
  if (!isSpeechRecognitionSupported()) {
    if (onError) {
      onError({
        code: 'not-supported',
        message: 'Speech recognition is not supported in this browser. Please use Chrome, Edge, or an Android browser.'
      });
    }
    if (onEnd) onEnd();
    return { stop: () => {}, abort: () => {} };
  }

  // Prevent multiple simultaneous recognition sessions
  if (activeRecognition) {
    try {
      isExplicitlyStopping = true;
      activeRecognition.abort();
    } catch {
      // Ignore abort errors from previously running instance
    }
    activeRecognition = null;
  }

  isExplicitlyStopping = false;
  const SpeechRecognitionConstructor = window.SpeechRecognition || window.webkitSpeechRecognition;
  const recognition = new SpeechRecognitionConstructor();

  recognition.continuous = true; // Continuous listening across natural pauses
  recognition.interimResults = interimResults;
  recognition.lang = getLocale(language);
  recognition.maxAlternatives = 1;

  recognition.onstart = () => {
    if (onStart) onStart();
  };

  recognition.onresult = (event) => {
    let interimTranscript = '';
    let finalTranscript = '';

    for (let i = event.resultIndex; i < event.results.length; i++) {
      const result = event.results[i];
      const text = result[0]?.transcript || '';
      if (result.isFinal) {
        finalTranscript += text;
      } else {
        interimTranscript += text;
      }
    }

    if (finalTranscript.trim()) {
      if (onResult) {
        onResult({
          transcript: finalTranscript.trim(),
          isFinal: true
        });
      }
    } else if (interimTranscript.trim() && onResult) {
      onResult({
        transcript: interimTranscript.trim(),
        isFinal: false
      });
    }
  };

  recognition.onerror = (event) => {
    // If the caller explicitly called stop() or abort(), suppress noise error
    if (isExplicitlyStopping && (event.error === 'aborted' || event.error === 'no-speech')) {
      return;
    }

    let code = event.error || 'unknown';
    let message = 'An error occurred during speech recognition.';

    switch (event.error) {
      case 'not-allowed':
      case 'service-not-allowed':
        code = 'permission-denied';
        message = 'Microphone permission was denied. Please allow microphone access in your browser settings.';
        break;
      case 'no-speech':
        code = 'no-speech';
        message = 'No speech was detected. Please try speaking again.';
        break;
      case 'network':
        code = 'network';
        message = 'Network connection error occurred during speech recognition.';
        break;
      case 'audio-capture':
        code = 'audio-capture';
        message = 'No microphone was found or audio capture failed.';
        break;
      case 'aborted':
        code = 'aborted';
        message = 'Speech listening was cancelled.';
        break;
      default:
        code = event.error || 'recognition-failed';
        message = 'Speech recognition failed. Please try again.';
        break;
    }

    if (onError) {
      onError({ code, message });
    }
  };

  recognition.onend = () => {
    if (activeRecognition === recognition) {
      activeRecognition = null;
    }
    isExplicitlyStopping = false;

    if (onEnd) {
      onEnd();
    }
  };

  activeRecognition = recognition;

  try {
    recognition.start();
  } catch (err) {
    activeRecognition = null;
    if (onError) {
      onError({
        code: 'start-failed',
        message: err?.message || 'Could not start microphone listening.'
      });
    }
    if (onEnd) onEnd();
  }

  return {
    stop: () => {
      isExplicitlyStopping = true;
      try {
        recognition.stop();
      } catch {
        // Ignore if already stopped
      }
    },
    abort: () => {
      isExplicitlyStopping = true;
      try {
        recognition.abort();
      } catch {
        // Ignore if already aborted
      }
    }
  };
}

/**
 * Stops any currently active speech recognition session cleanly.
 */
export function stopListening() {
  if (activeRecognition) {
    isExplicitlyStopping = true;
    try {
      activeRecognition.stop();
    } catch {
      // Ignore
    }
    activeRecognition = null;
  }
}

/**
 * Aborts any currently active speech recognition session immediately.
 */
export function abortListening() {
  if (activeRecognition) {
    isExplicitlyStopping = true;
    try {
      activeRecognition.abort();
    } catch {
      // Ignore
    }
    activeRecognition = null;
  }
}

/**
 * Promise-based helper to listen for a single turn of speech and return the recognized text.
 * Resolves with the recognized string transcript, or rejects with an error object ({ code, message }).
 *
 * @param {Object} [options]
 * @param {string} [options.language='te'] - 'te' or 'en'
 * @returns {Promise<string>}
 */
export function listenOnce({ language = 'te' } = {}) {
  return new Promise((resolve, reject) => {
    let capturedTranscript = '';

    startListening({
      language,
      interimResults: false,
      onResult: ({ transcript, isFinal }) => {
        if (isFinal || transcript) {
          capturedTranscript = transcript;
        }
      },
      onError: (err) => {
        reject(err);
      },
      onEnd: () => {
        if (capturedTranscript) {
          resolve(capturedTranscript);
        } else {
          reject({
            code: 'no-speech',
            message: 'No speech was detected.'
          });
        }
      }
    });
  });
}

// Convenient aliases
export const startSpeechRecognition = startListening;
export const stopSpeechRecognition = stopListening;
export const abortSpeechRecognition = abortListening;
export const getLocaleForLanguage = getLocale;
