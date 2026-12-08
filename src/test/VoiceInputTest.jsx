import React, { useState, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import {
  startListening,
  stopListening,
  abortListening,
  isSpeechRecognitionSupported,
  getLocale
} from '../services/speechService';
import './voiceTest.css';

export function VoiceInputTestApp() {
  const [isSupported] = useState(() => isSpeechRecognitionSupported());
  const [language, setLanguage] = useState('te'); // 'te' or 'en'
  const [status, setStatus] = useState('idle'); // 'idle' | 'listening' | 'stopping' | 'aborted' | 'ended' | 'error'
  const [finalTranscript, setFinalTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [errorInfo, setErrorInfo] = useState(null);
  const [logs, setLogs] = useState(() => [
    {
      id: 'init-1',
      time: new Date().toLocaleTimeString('en-US', { hour12: false }),
      text: `System initialized. Web Speech API supported: ${isSpeechRecognitionSupported() ? 'YES' : 'NO'}`,
      type: 'info'
    }
  ]);

  const controllerRef = useRef(null);

  const addLog = (text, type = 'info') => {
    const time = new Date().toLocaleTimeString('en-US', { hour12: false });
    setLogs((prev) => [{ id: `${Date.now()}-${Math.random()}`, time, text, type }, ...prev.slice(0, 49)]);
  };

  const handleLanguageChange = (lang) => {
    if (status === 'listening') {
      addLog(`Cannot switch language while listening is active. Please stop or abort first.`, 'error');
      return;
    }
    setLanguage(lang);
    const locale = getLocale(lang);
    addLog(`Language selected: ${lang === 'te' ? 'Telugu' : 'English'} (${locale})`, 'info');
  };

  const handleStartListening = () => {
    if (status === 'listening') {
      addLog(`Listening already in progress; duplicate start ignored.`, 'info');
      return;
    }

    setErrorInfo(null);
    setInterimTranscript('');
    setStatus('listening');

    const locale = getLocale(language);
    addLog(`startListening() initiated for locale: ${locale}`, 'info');

    try {
      const controller = startListening({
        language,
        interimResults: true,
        onStart: () => {
          setStatus('listening');
          addLog(`onStart: Microphone stream active and listening.`, 'success');
        },
        onResult: ({ transcript, isFinal }) => {
          if (isFinal) {
            addLog(`onResult (final): "${transcript}"`, 'success');
            setFinalTranscript((prev) => (prev ? `${prev} ${transcript}` : transcript));
            setInterimTranscript('');
          } else {
            addLog(`onResult (interim): "${transcript}"`, 'interim');
            setInterimTranscript(transcript);
          }
        },
        onError: ({ code, message }) => {
          addLog(`onError: [${code}] ${message}`, 'error');
          setErrorInfo({ code, message });
          setStatus('error');
        },
        onEnd: () => {
          addLog(`onEnd: Session closed cleanly.`, 'info');
          setInterimTranscript('');
          setStatus((prev) => (prev === 'listening' || prev === 'stopping' ? 'ended' : prev));
          controllerRef.current = null;
        }
      });

      controllerRef.current = controller;
    } catch (err) {
      addLog(`Exception starting recognition: ${err?.message || err}`, 'error');
      setErrorInfo({ code: 'exception', message: err?.message || 'Failed to start listening' });
      setStatus('error');
    }
  };

  const handleStopListening = () => {
    if (status !== 'listening') return;
    setStatus('stopping');
    addLog(`stopListening() called — capturing trailing audio...`, 'info');
    stopListening();
  };

  const handleAbortListening = () => {
    if (status !== 'listening' && status !== 'stopping') return;
    setStatus('aborted');
    addLog(`abortListening() called — canceling recognition session.`, 'info');
    abortListening();
  };

  const handleClearTranscript = () => {
    setFinalTranscript('');
    setInterimTranscript('');
    setErrorInfo(null);
    if (status !== 'listening') {
      setStatus('idle');
    }
    addLog(`Transcript cleared.`, 'info');
  };

  const isListening = status === 'listening';
  const isStopping = status === 'stopping';

  return (
    <div className="voice-test-container">
      {/* Header */}
      <header className="test-header">
        <h1>GramAssist Voice Input Test</h1>
        <p>
          Isolated browser testing harness for <code>src/services/speechService.js</code>. Tests real microphone
          speech-to-text recognition in Telugu (<code>te-IN</code>) and English (<code>en-IN</code>).
        </p>

        {isSupported ? (
          <div className="compat-badge supported">
            <span>✔</span> Browser Speech Recognition is supported (Web Speech API active)
          </div>
        ) : (
          <div className="compat-badge unsupported">
            <span>✖</span> Web Speech API is NOT supported in this browser. Please use Chrome, Edge, or Android Chrome.
          </div>
        )}
      </header>

      {/* Permission & Network Notice */}
      <div className="guide-box">
        <strong>Important Browser Testing Notes:</strong>
        <ul>
          <li>
            <strong>Microphone Permission:</strong> When you click <em>Start Listening</em> for the first time, your
            browser will show a permission popup. Click <strong>Allow</strong>.
          </li>
          <li>
            <strong>Cloud Recognition Engine:</strong> Chrome and Edge send speech data to Google&apos;s speech service to
            transcribe Telugu (<code>te-IN</code>) and Indian English (<code>en-IN</code>). An active internet connection is
            required.
          </li>
          <li>
            <strong>Headset / Microphone:</strong> Ensure your microphone is plugged in, active in Windows sound settings,
            and not muted.
          </li>
        </ul>
      </div>

      {/* Step 1: Language Selection */}
      <section className="test-card">
        <h2>
          <span>1. Select Language</span>
          <span style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: 'normal' }}>
            Current Locale: <code>{getLocale(language)}</code>
          </span>
        </h2>

        <div className="language-selector-group">
          <button
            type="button"
            className={`lang-btn ${language === 'te' ? 'active' : ''}`}
            onClick={() => handleLanguageChange('te')}
            disabled={isListening || isStopping}
          >
            <span className="lang-btn-name">తెలుగు (Telugu)</span>
            <span className="lang-btn-locale">Locale: te-IN</span>
          </button>

          <button
            type="button"
            className={`lang-btn ${language === 'en' ? 'active' : ''}`}
            onClick={() => handleLanguageChange('en')}
            disabled={isListening || isStopping}
          >
            <span className="lang-btn-name">English (India)</span>
            <span className="lang-btn-locale">Locale: en-IN</span>
          </button>
        </div>
      </section>

      {/* Step 2: Controls & Status */}
      <section className="test-card">
        <h2>
          <span>2. Recognition Controls</span>
          <span style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: 'normal' }}>
            State: <code>{status}</code>
          </span>
        </h2>

        <div className="controls-grid">
          <button
            type="button"
            className="btn btn-start"
            onClick={handleStartListening}
            disabled={isListening || isStopping || !isSupported}
          >
            🎤 Start Listening
          </button>

          <button
            type="button"
            className="btn btn-stop"
            onClick={handleStopListening}
            disabled={!isListening}
          >
            ⏹ Stop Listening
          </button>

          <button
            type="button"
            className="btn btn-abort"
            onClick={handleAbortListening}
            disabled={!isListening && !isStopping}
          >
            ❌ Abort
          </button>

          <button
            type="button"
            className="btn btn-clear"
            onClick={handleClearTranscript}
          >
            🗑 Clear Text
          </button>
        </div>

        {/* Live Status Bar */}
        <div className="status-bar">
          <div
            className={`status-dot ${
              isListening ? 'listening' : isStopping ? 'stopping' : status === 'error' ? 'error' : ''
            }`}
          />
          <span className="status-text">
            {status === 'idle' && 'Ready. Select language and click Start Listening.'}
            {status === 'listening' && `Listening in ${language === 'te' ? 'Telugu (te-IN)' : 'English (en-IN)'}... Speak into your microphone now.`}
            {status === 'stopping' && 'Stopping recognition... Processing trailing audio.'}
            {status === 'aborted' && 'Recognition aborted by user.'}
            {status === 'ended' && 'Session completed.'}
            {status === 'error' && 'Recognition halted due to an error.'}
          </span>
        </div>

        {/* Error Notification */}
        {errorInfo && (
          <div className="error-banner">
            <div className="error-banner-title">
              <span>⚠️ Error Code:</span> <code>{errorInfo.code}</code>
            </div>
            <p className="error-banner-desc">{errorInfo.message}</p>
          </div>
        )}
      </section>

      {/* Step 3: Live Transcript Area */}
      <section className="test-card">
        <h2>
          <span>3. Live Transcript Area</span>
          <span style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: 'normal' }}>
            {finalTranscript.trim() ? `${finalTranscript.trim().split(/\s+/).length} words` : '0 words'}
          </span>
        </h2>

        <div className="transcript-box" aria-live="polite">
          {finalTranscript && <span className="transcript-final">{finalTranscript}</span>}
          {interimTranscript && <span className="transcript-interim">{interimTranscript}</span>}
          {!finalTranscript && !interimTranscript && (
            <span className="transcript-empty">
              Recognized speech will appear here in real time as you speak...
            </span>
          )}
        </div>

        {/* Sample phrases to test */}
        <div className="sample-phrases">
          <div className="sample-card">
            <strong>Sample Telugu phrases to test:</strong>
            <div className="sample-phrase-item">రైతు భరోసా పథకం వివరాలు కావాలి</div>
            <div className="sample-phrase-item">నాకు ఆదాయ ధ్రువీకరణ పత్రం కావాలి</div>
            <div className="sample-phrase-item">బ్యాంక్ ఖాతా ఎలా తెరవాలి</div>
          </div>

          <div className="sample-card">
            <strong>Sample English phrases to test:</strong>
            <div className="sample-phrase-item">How to apply for crop insurance</div>
            <div className="sample-phrase-item">I need an income certificate</div>
            <div className="sample-phrase-item">What is the procedure for new bank account</div>
          </div>
        </div>
      </section>

      {/* Step 4: Event & Diagnostics Log */}
      <section className="test-card">
        <h2>
          <span>4. Activity & Diagnostics Log</span>
          <button
            type="button"
            className="btn btn-clear"
            style={{ padding: '4px 10px', fontSize: '0.75rem' }}
            onClick={() => setLogs([])}
          >
            Clear Log
          </button>
        </h2>

        <div className="event-log-container">
          {logs.length === 0 ? (
            <div style={{ color: '#64748b', fontStyle: 'italic' }}>No events recorded yet.</div>
          ) : (
            logs.map((log) => (
              <div key={log.id} className="log-entry">
                <span className="log-time">[{log.time}]</span>
                <span className={`log-msg ${log.type}`}>{log.text}</span>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}

// Mount the test application to #test-root
const rootElement = document.getElementById('test-root');
if (rootElement) {
  createRoot(rootElement).render(<VoiceInputTestApp />);
}
