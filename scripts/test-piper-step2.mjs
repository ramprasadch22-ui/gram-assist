// =============================================================================
// Step 2 Acceptance Test Suite for GramAssist Local Piper TTS Integration
// Tests:
// 1. Direct piperClient.js helpers (checkPiperHealth, synthesizeTeluguAudio, offline fallback)
// 2. HTTP API endpoints via handleAiRequest:
//    - GET /api/health (includes piper readiness, status: ok)
//    - GET /api/tts/piper (returns 405 Method Not Allowed)
//    - POST /api/tts/piper (valid Telugu synthesis -> audio/wav, RIFF/WAVE header)
//    - POST /api/tts/piper (empty text -> 400)
//    - POST /api/tts/piper (unsupported language -> 400)
//    - POST /api/tts/piper (malformed JSON -> 400)
//    - Offline fallback resilience (Piper offline -> 503, Node server stays healthy)
//    - Existing /api/ai/intent regression check
// =============================================================================

import http from 'node:http';
import fs from 'node:fs';
import { handleAiRequest } from '../server/index.js';
import { checkPiperHealth, synthesizeTeluguAudio } from '../server/piperClient.js';

if (!fs.existsSync('test_output')) {
  fs.mkdirSync('test_output', { recursive: true });
}

function sendRequest(port, path, method = 'GET', headers = {}, body = null) {
  return new Promise((resolve, reject) => {
    const req = http.request({
      hostname: '127.0.0.1',
      port,
      path,
      method,
      headers
    }, (res) => {
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => {
        const buffer = Buffer.concat(chunks);
        resolve({
          statusCode: res.statusCode,
          headers: res.headers,
          buffer,
          text: buffer.toString('utf-8')
        });
      });
    });

    req.on('error', reject);
    if (body) {
      req.write(body);
    }
    req.end();
  });
}

async function runTests() {
  console.log('================================================================');
  console.log('GramAssist: Step 2 Piper Node.js Integration Acceptance Tests');
  console.log('================================================================\n');

  let passed = 0;
  let total = 0;

  function assert(desc, condition, details = '') {
    total++;
    if (condition) {
      passed++;
      console.log(`[PASS] ${desc}`);
    } else {
      console.error(`[FAIL] ${desc} - ${details}`);
    }
  }

  // Part 1: Direct client testing
  console.log('--- Part 1: Direct piperClient tests ---');

  // Test 1.1: Live checkPiperHealth()
  try {
    const health = await checkPiperHealth(2000);
    assert(
      'checkPiperHealth() detects running Piper server',
      health.available === true && health.ready === true,
      `available=${health.available}, ready=${health.ready}`
    );
  } catch (err) {
    assert('checkPiperHealth() detects running Piper server', false, err.message);
  }

  // Test 1.2: synthesizeTeluguAudio with valid Telugu
  try {
    const sampleText = 'నమస్కారం, ఇది గ్రామ సహాయక్ పరీక్షా సందేశం.';
    const result = await synthesizeTeluguAudio(sampleText);
    const isWav = result.buffer.length > 1000 &&
      result.buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
      result.buffer.subarray(8, 12).toString('ascii') === 'WAVE';
    assert(
      'synthesizeTeluguAudio() produces valid WAV audio buffer',
      isWav && result.contentType.includes('audio/wav'),
      `size=${result.buffer.length}, type=${result.contentType}`
    );
    if (isWav) {
      fs.writeFileSync('test_output/step2_direct_test.wav', result.buffer);
      console.log('       Saved sample audio to test_output/step2_direct_test.wav');
    }
  } catch (err) {
    assert('synthesizeTeluguAudio() produces valid WAV audio buffer', false, err.message);
  }

  // Test 1.3: synthesizeTeluguAudio empty text rejects
  try {
    await synthesizeTeluguAudio('');
    assert('synthesizeTeluguAudio() rejects empty text', false, 'Did not throw');
  } catch (err) {
    assert(
      'synthesizeTeluguAudio() rejects empty text',
      err.statusCode === 400 && err.code === 'INVALID_TEXT',
      `code=${err.code}, status=${err.statusCode}`
    );
  }

  // Part 2: HTTP API server testing via handleAiRequest
  console.log('\n--- Part 2: HTTP API endpoint tests ---');
  const TEST_PORT = 5099;
  const server = http.createServer((req, res) => handleAiRequest(req, res));
  await new Promise((resolve) => server.listen(TEST_PORT, '127.0.0.1', resolve));

  try {
    // Test 2.1: GET /api/health
    const healthRes = await sendRequest(TEST_PORT, '/api/health', 'GET');
    const healthJson = JSON.parse(healthRes.text);
    assert(
      'GET /api/health returns 200 with Piper readiness block',
      healthRes.statusCode === 200 &&
      healthJson.status === 'ok' &&
      healthJson.piper &&
      healthJson.piper.available === true,
      `status=${healthRes.statusCode}, body=${healthRes.text}`
    );

    // Test 2.2: GET /api/tts/piper returns 405 Method Not Allowed
    const getTtsRes = await sendRequest(TEST_PORT, '/api/tts/piper', 'GET');
    const getTtsJson = JSON.parse(getTtsRes.text);
    assert(
      'GET /api/tts/piper returns 405 Method Not Allowed',
      getTtsRes.statusCode === 405 &&
      getTtsRes.headers.allow === 'POST' &&
      getTtsJson.error === 'Method Not Allowed',
      `status=${getTtsRes.statusCode}, body=${getTtsRes.text}`
    );

    // Test 2.3: POST /api/tts/piper with valid Telugu
    const postPayload = JSON.stringify({
      text: 'రైతు భరోసా పథకం ద్వారా రైతులకు ఆర్థిక సహాయం అందుతుంది.',
      language: 'te'
    });
    const postTtsRes = await sendRequest(
      TEST_PORT,
      '/api/tts/piper',
      'POST',
      { 'Content-Type': 'application/json' },
      postPayload
    );
    const postIsWav = postTtsRes.statusCode === 200 &&
      postTtsRes.headers['content-type'].includes('audio/wav') &&
      postTtsRes.buffer.length > 2000 &&
      postTtsRes.buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
      postTtsRes.buffer.subarray(8, 12).toString('ascii') === 'WAVE';
    assert(
      'POST /api/tts/piper returns 200 with streamed WAV audio',
      postIsWav,
      `status=${postTtsRes.statusCode}, type=${postTtsRes.headers['content-type']}, bytes=${postTtsRes.buffer.length}`
    );
    if (postIsWav) {
      fs.writeFileSync('test_output/step2_endpoint_test.wav', postTtsRes.buffer);
      console.log('       Saved sample audio to test_output/step2_endpoint_test.wav');
    }

    // Test 2.4: POST /api/tts/piper with empty text -> 400
    const emptyPayload = JSON.stringify({ text: '   ', language: 'te' });
    const emptyRes = await sendRequest(
      TEST_PORT,
      '/api/tts/piper',
      'POST',
      { 'Content-Type': 'application/json' },
      emptyPayload
    );
    const emptyJson = JSON.parse(emptyRes.text);
    assert(
      'POST /api/tts/piper with empty text returns 400',
      emptyRes.statusCode === 400 && Boolean(emptyJson.error),
      `status=${emptyRes.statusCode}, body=${emptyRes.text}`
    );

    // Test 2.5: POST /api/tts/piper with unsupported language -> 400
    const langPayload = JSON.stringify({ text: 'Hello world', language: 'en' });
    const langRes = await sendRequest(
      TEST_PORT,
      '/api/tts/piper',
      'POST',
      { 'Content-Type': 'application/json' },
      langPayload
    );
    const langJson = JSON.parse(langRes.text);
    assert(
      'POST /api/tts/piper with unsupported language returns 400',
      langRes.statusCode === 400 && emptyJson && langJson.error.includes('Piper TTS currently only supports Telugu'),
      `status=${langRes.statusCode}, body=${langRes.text}`
    );

    // Test 2.6: POST /api/tts/piper with malformed JSON -> 400
    const malformedRes = await sendRequest(
      TEST_PORT,
      '/api/tts/piper',
      'POST',
      { 'Content-Type': 'application/json' },
      '{"text": "broken...'
    );
    const malformedJson = JSON.parse(malformedRes.text);
    assert(
      'POST /api/tts/piper with malformed JSON returns 400',
      malformedRes.statusCode === 400 && malformedJson.error === 'Malformed JSON payload',
      `status=${malformedRes.statusCode}, body=${malformedRes.text}`
    );

    // Test 2.7: Regression check for POST /api/ai/intent
    const aiPayload = JSON.stringify({ transcript: 'రైతు భరోసా అర్హత', language: 'te' });
    const aiRes = await sendRequest(
      TEST_PORT,
      '/api/ai/intent',
      'POST',
      { 'Content-Type': 'application/json' },
      aiPayload
    );
    const aiJson = JSON.parse(aiRes.text);
    assert(
      'POST /api/ai/intent still functions normally (regression check)',
      aiRes.statusCode === 200 && Boolean(aiJson.service_id) && aiJson.requested_field === 'eligibility',
      `status=${aiRes.statusCode}, service_id=${aiJson.service_id}, field=${aiJson.requested_field}`
    );

    // Test 2.8: Offline Piper resilience
    console.log('\n--- Part 3: Offline resilience simulation ---');
    const originalUrl = process.env.PIPER_SERVICE_URL;
    process.env.PIPER_SERVICE_URL = 'http://127.0.0.1:59998'; // Port where nothing listens

    // Direct checkPiperHealth against offline port
    const offlineHealth = await checkPiperHealth(500);
    assert(
      'checkPiperHealth() against offline service reports available=false without throwing',
      offlineHealth.available === false && (offlineHealth.error === 'ECONNREFUSED' || offlineHealth.error === 'TIMEOUT'),
      `available=${offlineHealth.available}, error=${offlineHealth.error}`
    );

    // GET /api/health with offline Piper still returns 200 OK
    const healthWithOfflinePiper = await sendRequest(TEST_PORT, '/api/health', 'GET');
    const healthWithOfflineJson = JSON.parse(healthWithOfflinePiper.text);
    assert(
      'GET /api/health still returns 200 OK when Piper is offline',
      healthWithOfflinePiper.statusCode === 200 &&
      healthWithOfflineJson.status === 'ok' &&
      healthWithOfflineJson.piper.available === false,
      `status=${healthWithOfflinePiper.statusCode}, piperAvailable=${healthWithOfflineJson.piper?.available}`
    );

    // POST /api/tts/piper when Piper is offline returns 503 Service Unavailable
    const offlineTtsRes = await sendRequest(
      TEST_PORT,
      '/api/tts/piper',
      'POST',
      { 'Content-Type': 'application/json' },
      JSON.stringify({ text: 'పరీక్ష', language: 'te' })
    );
    const offlineTtsJson = JSON.parse(offlineTtsRes.text);
    assert(
      'POST /api/tts/piper returns 503 when Piper is offline',
      offlineTtsRes.statusCode === 503 && offlineTtsJson.code === 'PIPER_OFFLINE',
      `status=${offlineTtsRes.statusCode}, body=${offlineTtsRes.text}`
    );

    // Restore original URL
    if (originalUrl) {
      process.env.PIPER_SERVICE_URL = originalUrl;
    } else {
      delete process.env.PIPER_SERVICE_URL;
    }

  } finally {
    server.close();
  }

  console.log('\n================================================================');
  console.log(`Results: ${passed} / ${total} tests passed`);
  console.log('================================================================\n');

  if (passed !== total) {
    process.exit(1);
  }
}

runTests().catch((err) => {
  console.error('Fatal test runner error:', err);
  process.exit(1);
});
