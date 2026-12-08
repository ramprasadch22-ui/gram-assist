#!/usr/bin/env python3
# =============================================================================
# GramAssist Local Telugu Piper TTS Service
# Loads te_IN-maya-medium Piper model once at startup and serves WAV audio.
# Binds strictly to 127.0.0.1 (localhost).
# Pure standard-library HTTP server + installed piper-tts API.
# =============================================================================

import os
import sys
import io
import re
import json
import wave
import logging
import threading
from pathlib import Path
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] [PiperTTS] %(message)s",
    datefmt="%Y-%m-%d %H:%M:%S"
)

# Configuration from environment with sensible Windows defaults
DEFAULT_MODEL_PATH = r"C:\Users\Raviteja\Downloads\te_IN-maya-medium.onnx"
DEFAULT_CONFIG_PATH = r"C:\Users\Raviteja\Downloads\te_IN-maya-medium.onnx.json"
DEFAULT_HOST = "127.0.0.1"
DEFAULT_PORT = 5002
MAX_TEXT_LENGTH = 2000
MAX_SEGMENTS = 100
MAX_SEGMENT_PAUSE_MS = 1200
MAX_BODY_SIZE = 100 * 1024  # 100 KB

MODEL_PATH = os.getenv("PIPER_MODEL_PATH", DEFAULT_MODEL_PATH)
CONFIG_PATH = os.getenv("PIPER_CONFIG_PATH", DEFAULT_CONFIG_PATH)
HOST = os.getenv("PIPER_HOST", DEFAULT_HOST)
PORT = int(os.getenv("PIPER_PORT", str(DEFAULT_PORT)))

# Global voice instance and concurrency lock
voice_model = None
model_name = Path(MODEL_PATH).stem
synthesis_lock = threading.Lock()


def load_piper_model():
    """Loads the Piper ONNX voice model once into memory."""
    global voice_model

    if not os.path.exists(MODEL_PATH):
        logging.error(f"Piper model file not found: {MODEL_PATH}")
        sys.exit(1)

    if not os.path.exists(CONFIG_PATH):
        logging.error(f"Piper model configuration file not found: {CONFIG_PATH}")
        sys.exit(1)

    logging.info(f"Loading Piper voice model from: {MODEL_PATH}")
    logging.info(f"Using configuration from: {CONFIG_PATH}")

    try:
        from piper.voice import PiperVoice
        voice_model = PiperVoice.load(MODEL_PATH, CONFIG_PATH)
        logging.info(f"Piper voice '{model_name}' successfully loaded into memory.")
    except Exception as e:
        logging.error(f"Failed to load Piper voice model: {e}", exc_info=True)
        sys.exit(1)


def clean_telugu_tts_text(text: str) -> str:
    """Normalizes and sanitizes Telugu text for natural speech pronunciation in Piper TTS."""
    if not text or not isinstance(text, str):
        return ""

    cleaned = text

    # 1. Remove HTML tags and entities
    cleaned = re.sub(r"<[^>]+>", " ", cleaned)
    cleaned = re.sub(r"&nbsp;", " ", cleaned, flags=re.IGNORECASE)
    cleaned = re.sub(r"&amp;", " మరియు ", cleaned, flags=re.IGNORECASE)
    cleaned = re.sub(r"&quot;", '"', cleaned, flags=re.IGNORECASE)
    cleaned = re.sub(r"&#39;", "'", cleaned, flags=re.IGNORECASE)
    cleaned = re.sub(r"&lt;|&gt;", " ", cleaned, flags=re.IGNORECASE)
    cleaned = re.sub(r"&[a-z0-9#]+;", " ", cleaned, flags=re.IGNORECASE)

    # 2. Markdown removal
    cleaned = re.sub(r"^#{1,6}\s+", "", cleaned, flags=re.MULTILINE)
    cleaned = re.sub(r"```[\s\S]*?```", "", cleaned)
    cleaned = re.sub(r"`([^`]+)`", r"\1", cleaned)
    cleaned = re.sub(r"[*_]{1,3}([^*_]+)[*_]{1,3}", r"\1", cleaned)
    cleaned = re.sub(r"~~([^~]+)~~", r"\1", cleaned)
    cleaned = re.sub(r"^[\s]*[-*+]\s+", "", cleaned, flags=re.MULTILINE)
    cleaned = re.sub(r"^>\s+", "", cleaned, flags=re.MULTILINE)

    # 3. URLs and Web Portals
    cleaned = re.sub(
        r"https?://(?:www\.)?([a-zA-Z0-9.-]+)(?:/[^\s]*)?",
        lambda m: " డాట్ ".join(m.group(1).split(".")),
        cleaned,
        flags=re.IGNORECASE
    )
    cleaned = re.sub(
        r"\b([a-zA-Z0-9-]+\.(?:gov|nic|in|org|com|edu)(?:\.in)?)\b",
        lambda m: " డాట్ ".join(m.group(1).split(".")),
        cleaned,
        flags=re.IGNORECASE
    )

    # 4. Common Civic & Scheme Abbreviations
    abbreviations = [
        (r"\bRTF\s*/\s*MTF\b", "ఆర్ టీ ఎఫ్ మరియు ఎం టీ ఎఫ్"),
        (r"\bRTF\b", "ఆర్ టీ ఎఫ్"),
        (r"\bMTF\b", "ఎం టీ ఎఫ్"),
        (r"\bPM-?KISAN\b", "పీఎం కిసాన్"),
        (r"\bPM-?Kisan\b", "పీఎం కిసాన్"),
        (r"\bPMFBY\b", "పీఎం ఫసల్ బీమా యోజన"),
        (r"\bPMJJBY\b", "పీఎం జీవన్ జ్యోతి బీమా యోజన"),
        (r"\bPMSBY\b", "పీఎం సురక్షా బీమా యోజన"),
        (r"\bAB-?PM-?JAY\b", "ఆయుష్మాన్ భారత్ పీఎం జేఏవై"),
        (r"\bPM-?JAY\b", "పీఎం జేఏవై"),
        (r"\bPMAY\b", "పీఎం ఆవాస్ యోజన"),
        (r"\bPMEGP\b", "పీఎం ఈజీపీ"),
        (r"\bPMMVY\b", "పీఎం మాతృ వందన యోజన"),
        (r"\bPMJDY\b", "పీఎం జన్ ధన్ యోజన"),
        (r"\bAPY\b", "అటల్ పెన్షన్ యోజన"),
        (r"\bNMMSS\b", "ఎన్ ఎమ్ ఎమ్ ఎస్ ఎస్"),
        (r"\bKYC\b", "కేవైసీ"),
        (r"\bATM\b", "ఏటీఎం"),
        (r"\bUPI\b", "యూపీఐ"),
        (r"\bCSC\b", "సీఎస్ సీ"),
        (r"\bRSK\b", "రైతు సేవ కేంద్రం"),
        (r"\bRTO\b", "ఆర్టీవో"),
        (r"\bOVD\b", "ఓవీడీ"),
        (r"\bPACS\b", "పీఏసీఎస్"),
        (r"\bRBI\b", "ఆర్ బీ ఐ"),
        (r"\bSHG\b", "డ్వాక్రా సంఘం"),
        (r"\be-?Panta\b", "ఈ-పంట"),
        (r"\be-?Crop\b", "ఈ-క్రాప్")
    ]
    for pattern, repl in abbreviations:
        cleaned = re.sub(pattern, repl, cleaned, flags=re.IGNORECASE)

    # 5. Currency conversions (రూ., ₹, Rs., INR) to natural spoken Telugu
    curr_prefix = r"(?<![\u0C00-\u0C7F\w])(?:రూ\.|రూ(?=\s*[0-9])|₹|Rs\.?|INR)"
    oblique_post = r"(?:నుండి|నుంచీ|వరకు|దాకా|లోపు|కంటే|కోసం|కొరకు|తో|లో|మధ్య|పైగా)"

    # 5a. Amounts with Lakhs / Crores: e.g. "రూ. 1.20 లక్షలు", "రూ. 1.20 లక్షల వరకు", "₹5 కోట్లు"
    def _replace_lakhs(m):
        num = m.group(1)
        unit = m.group(2)
        post = m.group(3)
        norm_unit = "కోట్ల" if unit.startswith("కో") else "లక్షల"
        if post:
            return f"{num} {norm_unit} రూపాయల {post}"
        return f"{num} {norm_unit} రూపాయలు"

    cleaned = re.sub(
        rf"{curr_prefix}\s*([0-9]+(?:\.[0-9]+)?)\s*(లక్షల?|కోట్ల?|లక్ష|కోటి)(?:\s*({oblique_post}))?",
        _replace_lakhs,
        cleaned,
        flags=re.IGNORECASE
    )

    # 5b. Singular ₹1 / రూ. 1 -> 1 రూపాయి
    cleaned = re.sub(rf"{curr_prefix}\s*1(?!\d)", "1 రూపాయి", cleaned, flags=re.IGNORECASE)

    # 5c. Currency range with hyphen: e.g. "రూ. 4,000 - రూ. 15,000" or "రూ. 4,000 - 15,000"
    def _replace_range(m):
        num1 = m.group(1)
        num2 = m.group(2)
        post = m.group(3)
        if post:
            return f"{num1} రూపాయల నుండి {num2} రూపాయల {post}"
        return f"{num1} రూపాయల నుండి {num2} రూపాయలు"

    cleaned = re.sub(
        rf"{curr_prefix}\s*([0-9]+(?:,[0-9]+)*(?:\.[0-9]+)?)\s*-\s*(?:{curr_prefix}\s*)?([0-9]+(?:,[0-9]+)*(?:\.[0-9]+)?)(?:\s*({oblique_post}))?",
        _replace_range,
        cleaned,
        flags=re.IGNORECASE
    )

    # 5d. Amount followed by oblique postposition (e.g. "రూ. 4,000 నుండి", "రూ. 15,000 వరకు")
    cleaned = re.sub(
        rf"{curr_prefix}\s*([0-9]+(?:,[0-9]+)*(?:\.[0-9]+)?)\s*(?:రూపాయల?|/-)?\s*({oblique_post})",
        r"\1 రూపాయల \2",
        cleaned,
        flags=re.IGNORECASE
    )

    # 5e. General amount (e.g. "రూ. 4,000", "రూ. 15,000", "రూ. 6,000")
    cleaned = re.sub(
        rf"{curr_prefix}\s*([0-9]+(?:,[0-9]+)*(?:\.[0-9]+)?)\s*(?:రూపాయల?|/-)?",
        r"\1 రూపాయలు",
        cleaned,
        flags=re.IGNORECASE
    )

    # 5f. Standalone number with /- (e.g. "4,000/-")
    cleaned = re.sub(r"\b([0-9]+(?:,[0-9]+)*(?:\.[0-9]+)?)\s*/-", r"\1 రూపాయలు", cleaned)

    # 5g. Standalone abbreviation రూ. (e.g. not followed by digit) -> రూపాయలు
    cleaned = re.sub(r"(?<![\u0C00-\u0C7F\w])రూ\.(?![\u0C00-\u0C7F\w])", "రూపాయలు", cleaned)

    # 6. Percentages
    cleaned = re.sub(r"([0-9]+(?:\.[0-9]+)?)\s*%", r"\1 శాతం", cleaned)

    # 7. Age and number ranges with hyphens
    cleaned = re.sub(r"\b([0-9]+)\s*-\s*([0-9]+)\s*సంవత్సరాల", r"\1 నుండి \2 సంవత్సరాల", cleaned)
    cleaned = re.sub(r"\b([0-9]+)\s*-\s*([0-9]+)\s*ఏళ్ల", r"\1 నుండి \2 ఏళ్ల", cleaned)
    cleaned = re.sub(r"\b([0-9]+)\+\s*సంవత్సరాల", r"\1 ఏళ్లు పైబడిన", cleaned)
    cleaned = re.sub(r"\b([0-9]+)\+", r"\1 పైబడిన", cleaned)

    # 8. Slashes ('/') - Eliminate ANY occurrence that causes "కుడి వాలు గీత"
    cleaned = re.sub(r"(\S)\s*/\s*(\S)", r"\1 లేదా \2", cleaned)
    cleaned = re.sub(r"/", ", ", cleaned)

    # 9. Pipes and Backslashes
    cleaned = re.sub(r"\|", ", ", cleaned)
    cleaned = re.sub(r"\\", " ", cleaned)

    # 10. Parentheses and Brackets: (text) -> , text,
    cleaned = re.sub(r"\(([^)]+)\)", r", \1, ", cleaned)
    cleaned = re.sub(r"\[([^\]]+)\]", r", \1, ", cleaned)
    cleaned = re.sub(r"\{([^}]+)\}", r", \1, ", cleaned)

    # 11. Colons and em/en dashes
    cleaned = re.sub(r"\s*[—–]\s*", ", ", cleaned)
    cleaned = re.sub(r":", ", ", cleaned)

    # 12. Remove remaining unwanted non-spoken symbols
    cleaned = re.sub(r"[*#~^@=]", " ", cleaned)

    # 13. Punctuation & Pauses Cleanup
    cleaned = re.sub(r",\s*,+", ",", cleaned)
    cleaned = re.sub(r"\.\s*\.+", ".", cleaned)
    cleaned = re.sub(r",\s*\.", ".", cleaned)
    cleaned = re.sub(r"\.\s*,", ".", cleaned)
    cleaned = re.sub(r"\s+", " ", cleaned)
    cleaned = re.sub(r"([.,!?।])([^\s0-9])", r"\1 \2", cleaned)

    return cleaned.strip()


class PiperHTTPRequestHandler(BaseHTTPRequestHandler):
    """HTTP Request Handler for Piper TTS synthesis and health checks."""

    # Set protocol version for reliable HTTP/1.1 keep-alive
    protocol_version = "HTTP/1.1"

    def _send_cors_headers(self):
        """Sends permissive CORS headers for local inter-service calls."""
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.send_header("Access-Control-Expose-Headers", "X-Piper-Segment-Timings")

    def _send_json_response(self, status_code, data):
        """Helper to send a JSON response."""
        body = json.dumps(data, ensure_ascii=False).encode("utf-8")
        self.send_response(status_code)
        self._send_cors_headers()
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_OPTIONS(self):
        """Handles CORS preflight requests."""
        self.send_response(204)
        self._send_cors_headers()
        self.end_headers()

    def do_GET(self):
        """Handles GET requests (e.g. /health)."""
        path = self.path.split("?")[0]

        if path == "/health":
            self._send_json_response(200, {
                "status": "ok",
                "ready": voice_model is not None,
                "model": model_name,
                "language": "te_IN"
            })
            return

        self._send_json_response(404, {"error": "Not Found"})

    def do_POST(self):
        """Handles POST requests (/synthesize)."""
        path = self.path.split("?")[0]

        if path != "/synthesize":
            self._send_json_response(404, {"error": "Not Found"})
            return

        # 1. Validate Content-Length
        content_length_header = self.headers.get("Content-Length")
        if not content_length_header:
            self._send_json_response(411, {"error": "Content-Length header required"})
            return

        try:
            content_length = int(content_length_header)
        except ValueError:
            self._send_json_response(400, {"error": "Invalid Content-Length header"})
            return

        if content_length > MAX_BODY_SIZE:
            self._send_json_response(413, {"error": f"Request body too large (max {MAX_BODY_SIZE} bytes)"})
            return

        # 2. Read and parse body
        try:
            body_bytes = self.rfile.read(content_length)
            body_str = body_bytes.decode("utf-8")
            data = json.loads(body_str)
        except UnicodeDecodeError:
            self._send_json_response(400, {"error": "Invalid UTF-8 encoding in request body"})
            return
        except json.JSONDecodeError:
            self._send_json_response(400, {"error": "Malformed JSON payload"})
            return

        # 3. Validate text / optional structured segments
        raw_segments = data.get("segments")
        cleaned_segments = None

        if raw_segments is not None:
            if not isinstance(raw_segments, list) or len(raw_segments) == 0 or len(raw_segments) > MAX_SEGMENTS:
                self._send_json_response(400, {
                    "error": f"Field 'segments' must be a non-empty list of at most {MAX_SEGMENTS} items"
                })
                return

            parsed_segments = []
            total_raw_len = 0
            for seg in raw_segments:
                if not isinstance(seg, dict) or not isinstance(seg.get("text"), str):
                    self._send_json_response(400, {"error": "Each segment must be an object with a string 'text' field"})
                    return
                seg_text = seg["text"].strip()
                total_raw_len += len(seg_text) + 1
                try:
                    raw_pause = float(seg.get("pauseAfterMs", 0) or 0)
                except (TypeError, ValueError):
                    raw_pause = 0.0
                pause_ms = max(0.0, min(raw_pause, float(MAX_SEGMENT_PAUSE_MS)))
                cleaned_seg = clean_telugu_tts_text(seg_text) if seg_text else ""
                parsed_segments.append((cleaned_seg, pause_ms))

            if total_raw_len > MAX_TEXT_LENGTH:
                self._send_json_response(400, {
                    "error": f"Combined segments exceed maximum allowed length of {MAX_TEXT_LENGTH} characters"
                })
                return

            if not any(seg_text for seg_text, _ in parsed_segments):
                self._send_json_response(400, {"error": "Segments are empty after sanitization"})
                return

            cleaned_segments = parsed_segments
            speech_text = None
        else:
            text = data.get("text")
            if text is None:
                self._send_json_response(400, {"error": "Missing 'text' field in JSON body"})
                return

            if not isinstance(text, str):
                self._send_json_response(400, {"error": "Field 'text' must be a string"})
                return

            trimmed_text = text.strip()
            if not trimmed_text:
                self._send_json_response(400, {"error": "Text cannot be empty or whitespace only"})
                return

            if len(trimmed_text) > MAX_TEXT_LENGTH:
                self._send_json_response(400, {
                    "error": f"Text exceeds maximum allowed length of {MAX_TEXT_LENGTH} characters"
                })
                return

            # Clean text for natural Telugu pronunciation
            speech_text = clean_telugu_tts_text(trimmed_text)
            if not speech_text:
                self._send_json_response(400, {"error": "Text is empty after sanitization"})
                return

        # 4. Acquire bounded lock to prevent request backlog
        # Non-blocking acquisition: if synthesis is already in progress, immediately return HTTP 429 PIPER_BUSY
        acquired = synthesis_lock.acquire(blocking=False)
        if not acquired:
            self._send_json_response(429, {
                "error": "Synthesis engine is currently busy with another request. Please wait a moment and try again.",
                "code": "PIPER_BUSY"
            })
            return

        try:
            buf = io.BytesIO()
            segment_timings = None

            if cleaned_segments is not None:
                last_non_empty_idx = max(
                    idx for idx, (seg_txt, _) in enumerate(cleaned_segments) if seg_txt
                )
                wav_configured = False
                sample_rate = 22050
                sample_width = 2
                sample_channels = 1
                segment_timings = []

                with wave.open(buf, "wb") as wav_file:
                    for idx, (seg_txt, pause_ms) in enumerate(cleaned_segments):
                        if not seg_txt:
                            segment_timings.append([0.0, 0.0])
                            continue

                        seg_bytes = 0
                        for audio_chunk in voice_model.synthesize(seg_txt):
                            if not wav_configured:
                                sample_rate = audio_chunk.sample_rate
                                sample_width = audio_chunk.sample_width
                                sample_channels = audio_chunk.sample_channels
                                wav_file.setframerate(sample_rate)
                                wav_file.setsampwidth(sample_width)
                                wav_file.setnchannels(sample_channels)
                                wav_configured = True

                            pcm_bytes = audio_chunk.audio_int16_bytes
                            wav_file.writeframes(pcm_bytes)
                            seg_bytes += len(pcm_bytes)

                        bytes_per_sec = sample_rate * sample_width * sample_channels
                        speech_ms = round((seg_bytes / bytes_per_sec) * 1000.0, 2) if (wav_configured and bytes_per_sec > 0) else 0.0
                        actual_pause_ms = 0.0

                        if wav_configured and pause_ms > 0 and idx < last_non_empty_idx:
                            silence_frames = int(round(sample_rate * (pause_ms / 1000.0)))
                            if silence_frames > 0:
                                wav_file.writeframes(b"\x00" * (silence_frames * sample_width * sample_channels))
                                actual_pause_ms = round((silence_frames / sample_rate) * 1000.0, 2)

                        segment_timings.append([speech_ms, actual_pause_ms])

                if not wav_configured:
                    self._send_json_response(400, {"error": "No audio generated from segments"})
                    return
            else:
                with wave.open(buf, "wb") as wav_file:
                    voice_model.synthesize_wav(speech_text, wav_file)

            wav_bytes = buf.getvalue()

            self.send_response(200)
            self._send_cors_headers()
            self.send_header("Content-Type", "audio/wav")
            self.send_header("Content-Length", str(len(wav_bytes)))
            if segment_timings is not None:
                self.send_header("X-Piper-Segment-Timings", json.dumps(segment_timings))
            self.end_headers()
            self.wfile.write(wav_bytes)

        except Exception as e:
            logging.error(f"Error during audio synthesis: {e}", exc_info=True)
            self._send_json_response(500, {
                "error": "Synthesis error",
                "message": "Audio synthesis failed on server.",
                "code": "PIPER_SYNTHESIS_FAILED"
            })
        finally:
            synthesis_lock.release()

    def log_message(self, format, *args):
        """Custom logging format to integrate with Python logging."""
        logging.info(f"{self.client_address[0]} - {format % args}")


def run_server():
    """Initializes the model and starts the HTTP server."""
    load_piper_model()

    server_address = (HOST, PORT)
    httpd = ThreadingHTTPServer(server_address, PiperHTTPRequestHandler)

    logging.info(f"GramAssist Piper TTS service running on http://{HOST}:{PORT}")
    logging.info("Press Ctrl+C to stop.")

    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        logging.info("Server received shutdown signal.")
    finally:
        httpd.server_close()
        logging.info("Piper TTS service cleanly stopped.")


if __name__ == "__main__":
    run_server()
