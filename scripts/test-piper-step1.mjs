// =============================================================================
// Step 1 Acceptance Test Suite for GramAssist Local Piper TTS Server
// Tests:
// 1. GET /health -> 200 OK, ready: true
// 2. POST /synthesize with Telugu text -> 200 OK, Content-Type: audio/wav, RIFF/WAVE header
// 3. Save audio to test_output/piper_test.wav
// 4. POST /synthesize with empty text -> 400 Bad Request
// 5. POST /synthesize with malformed JSON -> 400 Bad Request
// 6. GET /health after errors -> 200 OK, server remains running and healthy
// =============================================================================

import fs from 'node:fs';
import http from 'node:http';

if (!fs.existsSync('test_output')) {
  fs.mkdirSync('test_output', { recursive: true });
}

function sendRequest(options, data) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => {
        const bodyBuffer = Buffer.concat(chunks);
        resolve({
          statusCode: res.statusCode,
          headers: res.headers,
          bodyBuffer,
          bodyText: bodyBuffer.toString('utf-8')
        });
      });
    });
    req.on('error', reject);
    if (data) req.write(data);
    req.end();
  });
}

async function run() {
  console.log('================================================================');
  console.log('GramAssist: Step 1 Piper TTS Server Acceptance Tests');
  console.log('================================================================\n');

  let passed = 0;
  let total = 0;

  // Test 1: GET /health
  total++;
  const healthRes = await sendRequest({
    hostname: '127.0.0.1',
    port: 5002,
    path: '/health',
    method: 'GET'
  });
  console.log('[Test 1] GET /health:');
  console.log('         Status:', healthRes.statusCode);
  console.log('         Body:', healthRes.bodyText);
  const healthJson = JSON.parse(healthRes.bodyText);
  if (healthRes.statusCode === 200 && healthJson.status === 'ok' && healthJson.ready === true) {
    passed++;
    console.log('         -> RESULT: PASS\n');
  } else {
    console.log('         -> RESULT: FAIL\n');
  }

  // Test 2: POST /synthesize Telugu sentence
  total++;
  const promptText = 'నమస్కారం, మీకు నేను ఎలా సహాయం చేయగలను?';
  const payload = JSON.stringify({ text: promptText });
  console.log('[Test 2] POST /synthesize with Telugu prompt:');
  console.log('         Prompt:', promptText);

  const synthRes = await sendRequest({
    hostname: '127.0.0.1',
    port: 5002,
    path: '/synthesize',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(payload)
    }
  }, payload);

  console.log('         Status:', synthRes.statusCode);
  console.log('         Content-Type:', synthRes.headers['content-type']);
  console.log('         Audio size:', synthRes.bodyBuffer.length, 'bytes');

  const isRiff = synthRes.bodyBuffer.subarray(0, 4).toString('ascii') === 'RIFF';
  const isWave = synthRes.bodyBuffer.subarray(8, 12).toString('ascii') === 'WAVE';
  console.log('         Header check: RIFF =', isRiff, ', WAVE =', isWave);

  const outputPath = 'test_output/piper_test.wav';
  fs.writeFileSync(outputPath, synthRes.bodyBuffer);
  console.log('         Saved to:', outputPath, `(size: ${fs.statSync(outputPath).size} bytes)`);

  if (synthRes.statusCode === 200 && synthRes.headers['content-type'] === 'audio/wav' && isRiff && isWave) {
    passed++;
    console.log('         -> RESULT: PASS\n');
  } else {
    console.log('         -> RESULT: FAIL\n');
  }

  // Test 3: POST /synthesize with empty text
  total++;
  console.log('[Test 3] POST /synthesize with empty whitespace text:');
  const emptyRes = await sendRequest({
    hostname: '127.0.0.1',
    port: 5002,
    path: '/synthesize',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(JSON.stringify({ text: '   ' }))
    }
  }, JSON.stringify({ text: '   ' }));
  console.log('         Status:', emptyRes.statusCode);
  console.log('         Body:', emptyRes.bodyText);
  if (emptyRes.statusCode === 400) {
    passed++;
    console.log('         -> RESULT: PASS (Properly rejected with 400)\n');
  } else {
    console.log('         -> RESULT: FAIL\n');
  }

  // Test 4: POST /synthesize with malformed JSON
  total++;
  console.log('[Test 4] POST /synthesize with malformed JSON:');
  const malformedPayload = '{"text": "unclosed string...';
  const malformedRes = await sendRequest({
    hostname: '127.0.0.1',
    port: 5002,
    path: '/synthesize',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(malformedPayload)
    }
  }, malformedPayload);
  console.log('         Status:', malformedRes.statusCode);
  console.log('         Body:', malformedRes.bodyText);
  if (malformedRes.statusCode === 400) {
    passed++;
    console.log('         -> RESULT: PASS (Properly rejected with 400)\n');
  } else {
    console.log('         -> RESULT: FAIL\n');
  }

  // Test 5: Verify server remains running and responsive after errors
  total++;
  console.log('[Test 5] Verify server liveness after invalid requests:');
  const healthAfterRes = await sendRequest({
    hostname: '127.0.0.1',
    port: 5002,
    path: '/health',
    method: 'GET'
  });
  console.log('         Status:', healthAfterRes.statusCode);
  console.log('         Body:', healthAfterRes.bodyText);
  const healthAfterJson = JSON.parse(healthAfterRes.bodyText);
  if (healthAfterRes.statusCode === 200 && healthAfterJson.ready === true) {
    passed++;
    console.log('         -> RESULT: PASS (Server healthy and ready)\n');
  } else {
    console.log('         -> RESULT: FAIL\n');
  }

  console.log('================================================================');
  console.log(`Final Outcome: ${passed} / ${total} tests passed.`);
  console.log('================================================================');

  if (passed === total) {
    process.exit(0);
  } else {
    process.exit(1);
  }
}

run().catch((err) => {
  console.error('Test execution error:', err);
  process.exit(1);
});
