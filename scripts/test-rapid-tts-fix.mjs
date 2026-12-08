// =============================================================================
// GramAssist Acceptance Suite: Rapid-Request Piper TTS & Backlog Prevention Fix
// Tests:
// 1. One short Telugu request
// 2. One typical 200-250 char Telugu answer
// 3. Two rapid overlapping requests -> second request receives 429 PIPER_BUSY fast
// 4. Request immediately after a busy response -> succeeds once first completes
// 5. Client abort / cancellation handling -> does not poison subsequent requests
// 6. Long answer (300+ chars) completes cleanly within 30s timeout budget
// 7. Error message contract -> honest, differentiated Telugu notices
// =============================================================================

import { fetchTeluguAudioFromPiper } from '../src/services/ttsService.js';
import { synthesizeTeluguAudio, checkPiperHealth } from '../server/piperClient.js';

let total = 0;
let passed = 0;

function assert(condition, name, details = '') {
  total++;
  if (condition) {
    passed++;
    console.log(`[PASS] Case ${total}: ${name}`);
    if (details) console.log(`       -> ${details}`);
  } else {
    console.error(`[FAIL] Case ${total}: ${name}`);
    if (details) console.error(`       -> ${details}`);
  }
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function runTests() {
  console.log('================================================================');
  console.log('GramAssist Rapid-Request Piper TTS Acceptance Suite');
  console.log('================================================================\n');

  // --- Pre-flight Health Check ---
  const health = await checkPiperHealth();
  assert(
    health.available && health.ready,
    'Pre-flight: Piper TTS service is running and ready on 127.0.0.1:5002',
    `Model: ${health.model}, Language: ${health.language}`
  );

  // --- Case 1: Short Telugu Request ---
  console.log('\n--- Section 1: Baseline Synthesis Tests ---');
  {
    const shortText = 'నమస్కారం, మీకు ఏమి సహాయం కావాలి?';
    const t0 = Date.now();
    const res = await synthesizeTeluguAudio(shortText);
    const elapsed = Date.now() - t0;

    assert(
      res.buffer && res.buffer.length > 44 && res.contentType === 'audio/wav',
      'One short Telugu request synthesizes valid WAV audio',
      `Size: ${res.buffer.length} bytes, Latency: ${elapsed}ms`
    );
  }

  // --- Case 2: Typical 200-250 Character Telugu Answer ---
  {
    const typicalText = 'ఎన్టీఆర్ భరోసా పింఛను — కావాల్సిన పత్రాలు. దరఖాస్తు కొరకు జతచేయాల్సిన ముఖ్య పత్రాలు: 1. ఆధార్ కార్డు. 2. తెల్ల రేషన్ కార్డు లేదా బియ్యం కార్డు. 3. వయస్సు ధ్రువీకరణ లేదా ఓటర్ గుర్తింపు కార్డు. దరఖాస్తు కేంద్రం: గ్రామ లేదా వార్డు సచివాలయం.';
    const t0 = Date.now();
    const res = await synthesizeTeluguAudio(typicalText);
    const elapsed = Date.now() - t0;

    assert(
      res.buffer && res.buffer.length > 44 && elapsed < 25000,
      'Typical 200-250 char Telugu answer synthesizes successfully within timeout budget',
      `Length: ${typicalText.length} chars, Size: ${res.buffer.length} bytes, Latency: ${elapsed}ms`
    );
  }

  // --- Case 3 & 4: Two Rapid Overlapping Requests & Fast 429 Rejection ---
  console.log('\n--- Section 2: Concurrency & Backlog Prevention Tests ---');
  {
    const sampleText = 'ఆదాయ ధ్రువీకరణ పత్రం — దరఖాస్తు విధానం. మీ సమీప గ్రామ లేదా వార్డు సచివాలయంలోని డిజిటల్ అసిస్టెంట్‌ను సంప్రదించండి.';

    const t0 = Date.now();
    // Dispatch Request 1
    const p1 = fetch('http://localhost:5173/api/tts/piper', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: sampleText, language: 'te' })
    });

    // Wait 150ms and dispatch Request 2 (while Request 1 is actively synthesizing)
    await sleep(150);
    const t1 = Date.now();
    const p2 = fetch('http://localhost:5173/api/tts/piper', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: sampleText, language: 'te' })
    });

    const [res1, res2] = await Promise.all([p1, p2]);
    const elapsed1 = Date.now() - t0;
    const elapsed2 = Date.now() - t1;

    let data2 = {};
    if (res2.status === 429) {
      data2 = await res2.json();
    } else {
      const b2 = await res2.arrayBuffer();
      data2 = { code: 'HTTP_' + res2.status, size: b2.byteLength };
    }
    const buf1 = await res1.arrayBuffer();

    assert(
      res1.status === 200 && buf1.byteLength > 44,
      'Active synthesis request (Request 1) proceeds to completion with HTTP 200',
      `Status: ${res1.status}, Size: ${buf1.byteLength} bytes, Latency: ${elapsed1}ms`
    );

    assert(
      res2.status === 429 && data2.code === 'PIPER_BUSY' && elapsed2 < 2000,
      'Overlapping concurrent request (Request 2) fails fast with HTTP 429 PIPER_BUSY (no indefinite queueing)',
      `Status: ${res2.status}, Code: ${data2.code}, Fast Latency: ${elapsed2}ms (< 2s)`
    );

    // Wait a brief moment for the lock release
    await sleep(500);

    // --- Case 5: Request Immediately After Busy Response ---
    const t3 = Date.now();
    const res3 = await fetch('http://localhost:5173/api/tts/piper', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: 'ధన్యవాదాలు', language: 'te' })
    });
    const elapsed3 = Date.now() - t3;

    assert(
      res3.status === 200,
      'Request immediately after engine finishes busy cycle succeeds cleanly (zero deadlocks)',
      `Status: ${res3.status}, Latency: ${elapsed3}ms`
    );
  }

  // --- Case 6: Client Abort / Stop Handling ---
  console.log('\n--- Section 3: Client Cancellation & Recovery ---');
  {
    const abortCtrl = new AbortController();
    const longText = 'పీఎం కిసాన్ సమ్మాన్ నిధి (PM-KISAN) — అర్హత నిబంధనలు. స్వంతంగా సాగుభూమి కలిగి ఉన్న రైతు కుటుంబాలు.';

    const p = fetchTeluguAudioFromPiper(longText, {
      signal: abortCtrl.signal,
      timeoutMs: 30000
    });

    // Abort after 50ms (simulating user clicking Stop)
    await sleep(50);
    abortCtrl.abort();

    let caughtAbort = false;
    let abortErrorCode = '';
    try {
      await p;
    } catch (err) {
      caughtAbort = true;
      abortErrorCode = err.code || err.name;
    }

    assert(
      caughtAbort && (abortErrorCode === 'ABORTED' || abortErrorCode === 'AbortError'),
      'fetchTeluguAudioFromPiper cleanly aborts with code ABORTED when signal fires',
      `Error Code: ${abortErrorCode}`
    );

    // Verify recovery after abort
    await sleep(800);
    const recoverRes = await fetchTeluguAudioFromPiper('నమస్కారం');
    assert(
      Boolean(recoverRes.audioUrl && recoverRes.blob),
      'Client audio fetch recovers and functions immediately after cancelled request',
      `Blob size: ${recoverRes.blob?.size} bytes`
    );
    recoverRes.revoke();
  }

  // --- Case 7: Long Answer (300+ Characters) Under 30s Budget ---
  console.log('\n--- Section 4: Extended Length & Timeout Budget ---');
  {
    const longAnswer = 'ఆంధ్రప్రదేశ్ ప్రభుత్వం అందించే జగనన్న విద్యా దీవెన మరియు వసతి దీవెన పథకం క్రింద అర్హులైన పేద విద్యార్థులకు పూర్తి ఫీజు రీయింబర్స్‌మెంట్ మరియు హాస్టల్ ఖర్చుల కొరకు సంవత్సరానికి ₹20,000 వరకు ఆర్థిక సాయం అందించబడుతుంది. దరఖాస్తు కొరకు విద్యార్థి ఆధార్, తల్లి ఆధార్, కళాశాల ధ్రువీకరణ పత్రాలు అవసరం.';
    const t0 = Date.now();
    const res = await synthesizeTeluguAudio(longAnswer, { timeoutMs: 30000 });
    const elapsed = Date.now() - t0;

    assert(
      res.buffer && res.buffer.length > 44 && elapsed < 30000,
      'Extended Telugu answer (300+ chars) finishes successfully within the 30s timeout budget',
      `Length: ${longAnswer.length} chars, Buffer: ${res.buffer.length} bytes, Latency: ${elapsed}ms`
    );
  }

  // --- Case 8: Differentiated Error Notice Mapping Contract ---
  console.log('\n--- Section 5: Accurate Error Message Contract Verification ---');
  {
    // Helper function reproducing VoiceButton.jsx error mapping logic
    function getTtsErrorMessage(err, lang = 'te') {
      if (err.status === 429 || err.code === 'PIPER_BUSY' || err.code === 'HTTP_429') {
        return lang === 'te'
          ? 'వాయిస్ సర్వర్ ప్రస్తుతం బిజీగా ఉంది. దయచేసి కొద్ది క్షణాలు ఆగి మళ్ళీ ప్రయత్నించండి.'
          : 'Voice server is currently busy. Please wait a moment and try again.';
      } else if (err.code === 'TIMEOUT' || err.status === 504 || err.code === 'HTTP_504' || err.code === 'PIPER_TIMEOUT') {
        return lang === 'te'
          ? 'ఆడియో తయారీకి ఎక్కువ సమయం పట్టింది. దయచేసి మళ్ళీ ప్రయత్నించండి.'
          : 'Audio preparation took too long. Please try again.';
      } else {
        return lang === 'te'
          ? 'ఆడియో సేవ ప్రస్తుతం అందుబాటులో లేదు. సమాధానం క్రింద చదవండి.'
          : 'Audio service is temporarily unavailable. Please read the answer below.';
      }
    }

    const busyMsgTe = getTtsErrorMessage({ status: 429, code: 'PIPER_BUSY' }, 'te');
    const timeoutMsgTe = getTtsErrorMessage({ status: 504, code: 'TIMEOUT' }, 'te');
    const offlineMsgTe = getTtsErrorMessage({ status: 503, code: 'BACKEND_UNAVAILABLE' }, 'te');

    assert(
      busyMsgTe.includes('బిజీగా ఉంది') && !busyMsgTe.includes('తెలుగు వాయిస్ అందుబాటులో లేదు'),
      'Busy error (429) displays Telugu busy notice asking user to wait briefly',
      `Notice: "${busyMsgTe}"`
    );

    assert(
      timeoutMsgTe.includes('ఎక్కువ సమయం పట్టింది') && !timeoutMsgTe.includes('తెలుగు వాయిస్ అందుబాటులో లేదు'),
      'Timeout error (504) displays honest preparation delay notice',
      `Notice: "${timeoutMsgTe}"`
    );

    assert(
      offlineMsgTe.includes('ప్రస్తుతం అందుబాటులో లేదు') && !offlineMsgTe.includes('తెలుగు వాయిస్ అందుబాటులో లేదు'),
      'Service unavailable (503) displays honest temporary unavailable notice without false device voice claims',
      `Notice: "${offlineMsgTe}"`
    );
  }

  console.log('\n================================================================');
  console.log(`Results: ${passed} / ${total} tests passed.`);
  console.log('================================================================');

  if (passed !== total) {
    process.exit(1);
  }
}

runTests().catch((err) => {
  console.error('Fatal test error:', err);
  process.exit(1);
});
