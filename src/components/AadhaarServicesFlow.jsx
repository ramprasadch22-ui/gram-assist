import React, { useState } from 'react';
import {
  ArrowLeft,
  Home,
  IdCard,
  UserPlus,
  FileEdit,
  Download,
  AlertTriangle,
  Clock,
  Building2,
  Info,
  ChevronRight,
  ShieldCheck,
  XCircle,
  HelpCircle,
  Lock,
  Smartphone,
  Globe,
  Fingerprint,
  CheckCircle2,
  FileText
} from 'lucide-react';
import VoiceButton from './VoiceButton';
import Toast from './Toast';
import LanguageSelector from './LanguageSelector';
import { useLanguage } from '../context/LanguageContext';
import { AADHAAR_SERVICES_DATA } from '../data/certificatesPrototype';
import '../styles/BankingFlows.css';
import '../styles/CertificatesFlows.css';

export default function AadhaarServicesFlow({ onBack, onHome }) {
  const { language, t, resolveText } = useLanguage();

  // view: 'hub' | 'new_aadhaar' | 'update_details' | 'download_aadhaar' | 'problems'
  const [view, setView] = useState('hub');
  const [selectedProblemId, setSelectedProblemId] = useState('mobile_not_linked');
  const [toastMessage, setToastMessage] = useState('');

  const data = AADHAAR_SERVICES_DATA;

  const handleVoiceClick = () => {
    setToastMessage(t('voiceComingSoon'));
  };

  const handleBack = () => {
    if (view !== 'hub') {
      setView('hub');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      onBack();
    }
  };

  const selectedProblem =
    data.problems.find((p) => p.id === selectedProblemId) || data.problems[0];

  const getOptionIcon = (id) => {
    switch (id) {
      case 'new_aadhaar':
        return <UserPlus size={26} strokeWidth={2.2} />;
      case 'update_details':
        return <FileEdit size={26} strokeWidth={2.2} />;
      case 'download_aadhaar':
        return <Download size={26} strokeWidth={2.2} />;
      case 'problems':
        return <AlertTriangle size={26} strokeWidth={2.2} />;
      default:
        return <HelpCircle size={26} strokeWidth={2.2} />;
    }
  };

  const getProblemIcon = (id) => {
    switch (id) {
      case 'mobile_not_linked':
        return <Smartphone size={22} color="#ea580c" />;
      case 'update_failed':
        return <XCircle size={22} color="#dc2626" />;
      case 'not_received':
        return <Clock size={22} color="#d97706" />;
      default:
        return <Info size={22} color="#475569" />;
    }
  };

  return (
    <div className="banking-flow-wrapper">
      {/* Top Header */}
      <header className="banking-flow-header">
        <div className="banking-flow-header-inner">
          <div className="header-left-group">
            <button
              type="button"
              className="nav-icon-btn"
              onClick={handleBack}
              aria-label={language === 'te' ? 'వెనుకకు' : 'Back'}
            >
              <ArrowLeft size={24} />
            </button>
            <h1 className="nav-title">{resolveText(data.title)}</h1>
          </div>

          <div className="header-right-group">
            <LanguageSelector />
            <button
              type="button"
              className="nav-icon-btn"
              onClick={onHome}
              aria-label={language === 'te' ? 'హోమ్' : 'Home'}
            >
              <Home size={24} />
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="banking-flow-container">
        {/* Screen 1: Choice Hub */}
        {view === 'hub' && (
          <>
            <section className="banking-flow-hero">
              <div className="banking-flow-hero-icon" aria-hidden="true">
                <IdCard size={36} strokeWidth={2.3} />
              </div>
              <h2 className="banking-flow-heading">{resolveText(data.title)}</h2>
              <p className="banking-flow-question">{t('whatDoYouNeed')}</p>

              <div className="banking-flow-voice-wrapper">
                <VoiceButton
                  onClick={handleVoiceClick}
                  label={t('speak')}
                  supportingText={resolveText(data.heroVoiceSupporting)}
                  showTapCue={false}
                />
              </div>
            </section>

            {/* 4 Cards Grid: New Aadhaar, Update details, Download Aadhaar, Problems */}
            <div className="certificates-hub-grid" role="list">
              {data.options.map((opt) => (
                <div key={opt.id} role="listitem">
                  <button
                    type="button"
                    className="certificates-card"
                    onClick={() => {
                      setView(opt.id);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                  >
                    <div className="certificates-card-icon" aria-hidden="true">
                      {getOptionIcon(opt.id)}
                    </div>
                    <span className="certificates-card-title">{resolveText(opt.title)}</span>
                    <span className="certificates-card-subtitle">{resolveText(opt.subtitle)}</span>
                    <ChevronRight
                      size={18}
                      color="var(--primary-color)"
                      style={{ marginTop: '2px' }}
                      aria-hidden="true"
                    />
                  </button>
                </div>
              ))}
            </div>

            <div className="banking-disclaimer-box" style={{ marginTop: '8px' }}>
              <Info size={18} />
              <span>{t('prototypeNotice')}</span>
            </div>
          </>
        )}

        {/* Screen 2A: New Aadhaar */}
        {view === 'new_aadhaar' && (
          <div className="certificates-detail-box">
            <div className="certificates-detail-header">
              <span className="certificates-detail-badge">
                <UserPlus size={16} />
                {language === 'te' ? 'కొత్త ఆధార్ నమోదు' : 'New Aadhaar Enrollment'}
              </span>
              <h2 className="certificates-detail-title">{resolveText(data.options[0].title)}</h2>
              <p className="certificates-detail-subtitle">
                {language === 'te'
                  ? 'కొత్త ఆధార్ తీసుకోవడానికి కేంద్రం సందర్శన మరియు బయోమెట్రిక్ నమోదు విధానం:'
                  : 'Center visit instructions and biometric steps for new Aadhaar enrollment:'}
              </p>
            </div>

            <p className="flow-text-card" style={{ fontWeight: '600' }}>
              {resolveText(data.newAadhaar.overview)}
            </p>

            {/* Center Visit */}
            <section className="flow-content-block">
              <h3 className="flow-block-title">
                <Building2 size={22} color="var(--primary-color)" />
                <span>{resolveText(data.newAadhaar.centerVisit.title)}</span>
              </h3>
              <div className="channel-cards-list">
                {data.newAadhaar.centerVisit.places.map((place, idx) => (
                  <div key={idx} className="channel-card-item" style={{ padding: '12px 16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <CheckCircle2 size={18} color="var(--primary-color)" />
                      <span style={{ fontSize: '15px', color: 'var(--text-main)', fontWeight: '600' }}>
                        {resolveText(place)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
              <p style={{ fontSize: '13.5px', color: 'var(--text-supporting)', margin: '8px 0 0' }}>
                ℹ️ {resolveText(data.newAadhaar.centerVisit.appointmentNote)}
              </p>
            </section>

            {/* Biometric Steps */}
            <section className="flow-content-block">
              <h3 className="flow-block-title">
                <Fingerprint size={22} color="var(--primary-color)" />
                <span>{language === 'te' ? 'బయోమెట్రిక్ & నమోదు దశలు' : 'Biometric Steps & Enrollment'}</span>
              </h3>
              <ol className="flow-ordered-list">
                {data.newAadhaar.biometricSteps.map((st) => (
                  <li key={st.step} className="flow-ordered-item">
                    <span className="flow-number-badge">{st.step}</span>
                    <div>
                      <strong style={{ display: 'block', fontSize: '15px', color: 'var(--text-main)', marginBottom: '3px' }}>
                        {resolveText(st.title)}
                      </strong>
                      <span style={{ fontSize: '14px', color: 'var(--text-supporting)', lineHeight: '1.5' }}>
                        {resolveText(st.desc)}
                      </span>
                    </div>
                  </li>
                ))}
              </ol>
            </section>

            {/* Fee & Delivery */}
            <section className="timeline-card-highlight">
              <div className="timeline-badge-row">
                <Clock size={20} />
                <span>{language === 'te' ? 'రుసుము & డెలివరీ గడువు' : 'Fee & Delivery Timeline'}</span>
              </div>
              <p className="timeline-card-desc">
                💰 <strong>{language === 'te' ? 'నమోదు రుసుము:' : 'Enrollment Fee:'}</strong>{' '}
                {resolveText(data.newAadhaar.timelineFee.fee)}
              </p>
              <p className="timeline-card-desc">
                📬 <strong>{language === 'te' ? 'కార్డ్ చేరే సమయం:' : 'Delivery Time:'}</strong>{' '}
                {resolveText(data.newAadhaar.timelineFee.delivery)}
              </p>
            </section>

            <div className="certificates-action-pills-row">
              <button
                type="button"
                className="certificates-action-pill"
                onClick={() => {
                  setView('download_aadhaar');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              >
                📥 {language === 'te' ? 'ఆధార్ డౌన్‌లోడ్ విధానం' : 'Download Aadhaar Guide'}
              </button>
              <button
                type="button"
                className="certificates-action-pill"
                onClick={() => {
                  setView('update_details');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              >
                ✏️ {language === 'te' ? 'వివరాల మార్పు విధానం' : 'Update Details Guide'}
              </button>
            </div>

            <div className="banking-disclaimer-box">
              <Info size={18} />
              <span>{t('prototypeNotice')}</span>
            </div>

            <button
              type="button"
              className="certificates-back-hub-btn"
              onClick={() => setView('hub')}
            >
              {language === 'te' ? '← అన్ని ఆధార్ సేవలు' : '← All Aadhaar Services'}
            </button>
          </div>
        )}

        {/* Screen 2B: Update Details */}
        {view === 'update_details' && (
          <div className="certificates-detail-box">
            <div className="certificates-detail-header">
              <span className="certificates-detail-badge">
                <FileEdit size={16} />
                {language === 'te' ? 'వివరాల మార్పు / నవీకరణ' : 'Aadhaar Updates'}
              </span>
              <h2 className="certificates-detail-title">{resolveText(data.options[1].title)}</h2>
              <p className="certificates-detail-subtitle">
                {language === 'te'
                  ? 'పేరు, చిరునామా, మొబైల్ నంబర్ మార్పులు - ఆన్‌లైన్ vs ఆఫ్‌లైన్ విధానాల పోలిక:'
                  : 'Name, address, mobile updates - comparison between Online vs Offline channels:'}
              </p>
            </div>

            {/* Online vs Offline Comparison Cards */}
            <section className="flow-content-block">
              <h3 className="flow-block-title">
                <Globe size={22} color="var(--primary-color)" />
                <span>{language === 'te' ? 'ఆన్‌లైన్ vs ఆఫ్‌లైన్ తేడాలు' : 'Online vs Offline Channels'}</span>
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '14px' }}>
                {/* Online */}
                <div
                  style={{
                    backgroundColor: '#f0fdf4',
                    border: '1.5px solid #86efac',
                    borderRadius: 'var(--radius-md)',
                    padding: '16px 18px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '8px'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#166534', fontWeight: '700', fontSize: '16px' }}>
                    <Globe size={18} />
                    <span>{resolveText(data.updateDetails.onlineVsOffline.online.title)}</span>
                  </div>
                  <p style={{ margin: 0, fontSize: '14px', color: '#14532d', lineHeight: '1.5' }}>
                    <strong>{language === 'te' ? 'సాధ్యమయ్యే మార్పులు:' : 'Scope:'}</strong>{' '}
                    {resolveText(data.updateDetails.onlineVsOffline.online.scope)}
                  </p>
                  <p style={{ margin: 0, fontSize: '13px', color: '#15803d' }}>
                    ⚠️ {resolveText(data.updateDetails.onlineVsOffline.online.condition)}
                  </p>
                  <span className="channel-fee-badge" style={{ alignSelf: 'flex-start', marginTop: '4px' }}>
                    {resolveText(data.updateDetails.onlineVsOffline.online.fee)}
                  </span>
                </div>

                {/* Offline */}
                <div
                  style={{
                    backgroundColor: '#eff6ff',
                    border: '1.5px solid #bfdbfe',
                    borderRadius: 'var(--radius-md)',
                    padding: '16px 18px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '8px'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#1d4ed8', fontWeight: '700', fontSize: '16px' }}>
                    <Building2 size={18} />
                    <span>{resolveText(data.updateDetails.onlineVsOffline.offline.title)}</span>
                  </div>
                  <p style={{ margin: 0, fontSize: '14px', color: '#1e3a8a', lineHeight: '1.5' }}>
                    <strong>{language === 'te' ? 'సాధ్యమయ్యే మార్పులు:' : 'Scope:'}</strong>{' '}
                    {resolveText(data.updateDetails.onlineVsOffline.offline.scope)}
                  </p>
                  <p style={{ margin: 0, fontSize: '13px', color: '#1d4ed8' }}>
                    ℹ️ {resolveText(data.updateDetails.onlineVsOffline.offline.condition)}
                  </p>
                  <span className="channel-fee-badge" style={{ alignSelf: 'flex-start', marginTop: '4px' }}>
                    {resolveText(data.updateDetails.onlineVsOffline.offline.fee)}
                  </span>
                </div>
              </div>
            </section>

            {/* Updatable Fields List */}
            <section className="flow-content-block">
              <h3 className="flow-block-title">
                <FileText size={22} color="var(--primary-color)" />
                <span>{language === 'te' ? 'ఏ వివరాలు ఎలా మార్చుకోవచ్చు?' : 'Details Updatable & Requirements'}</span>
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {data.updateDetails.updatableFields.map((f, idx) => (
                  <div
                    key={idx}
                    style={{
                      backgroundColor: '#ffffff',
                      border: '1.5px solid var(--border-soft)',
                      borderRadius: 'var(--radius-sm)',
                      padding: '14px 16px'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '6px', marginBottom: '4px' }}>
                      <strong style={{ fontSize: '16px', color: 'var(--text-main)' }}>
                        {resolveText(f.field)}
                      </strong>
                      <span className="channel-fee-badge">{resolveText(f.method)}</span>
                    </div>
                    <p style={{ margin: 0, fontSize: '13.5px', color: 'var(--text-supporting)' }}>
                      📄 <strong>{language === 'te' ? 'అవసరమైన రుజువు:' : 'Requirement:'}</strong> {resolveText(f.requirement)}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            <section className="timeline-card-highlight">
              <div className="timeline-badge-row">
                <Clock size={19} />
                <span>{language === 'te' ? 'సవరణ సమయం:' : 'Processing Timeline:'}</span>
              </div>
              <p className="timeline-card-desc">{resolveText(data.updateDetails.timeline)}</p>
            </section>

            <div className="certificates-action-pills-row">
              <button
                type="button"
                className="certificates-action-pill"
                onClick={() => {
                  setView('download_aadhaar');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              >
                📥 {language === 'te' ? 'మార్పుల తర్వాత డౌన్‌లోడ్ ఎలా చేయాలి?' : 'How to Download after Update?'}
              </button>
            </div>

            <div className="banking-disclaimer-box">
              <Info size={18} />
              <span>{t('prototypeNotice')}</span>
            </div>

            <button
              type="button"
              className="certificates-back-hub-btn"
              onClick={() => setView('hub')}
            >
              {language === 'te' ? '← అన్ని ఆధార్ సేవలు' : '← All Aadhaar Services'}
            </button>
          </div>
        )}

        {/* Screen 2C: Download Aadhaar */}
        {view === 'download_aadhaar' && (
          <div className="certificates-detail-box">
            <div className="certificates-detail-header">
              <span className="certificates-detail-badge">
                <Download size={16} />
                {language === 'te' ? 'e-ఆధార్ డౌన్‌లోడ్' : 'Download Aadhaar'}
              </span>
              <h2 className="certificates-detail-title">{resolveText(data.options[2].title)}</h2>
              <p className="certificates-detail-subtitle">
                {language === 'te'
                  ? 'అధికారిక myAadhaar పోర్టల్ ద్వారా సులభంగా e-ఆధార్ పొందే పూర్తి విధానం:'
                  : 'Official portal access steps to download legally valid e-Aadhaar PDF:'}
              </p>
            </div>

            {/* Portal Access Explanation */}
            <div className="guidance-callout-box">
              <h4 className="guidance-callout-title">
                <Globe size={19} />
                <span>
                  {language === 'te' ? 'అధికారిక పోర్టల్:' : 'Official UIDAI Portal:'}{' '}
                  <span style={{ textDecoration: 'underline' }}>{data.downloadAadhaar.portalExplanation.portalUrl}</span>
                </span>
              </h4>
              <p className="guidance-callout-text">
                {language === 'te'
                  ? 'క్రింది రెండు విధానాలలో దేని ద్వారా అయినా మీ e-ఆధార్‌ను డౌన్‌లోడ్ చేసుకోవచ్చు:'
                  : 'You can download your e-Aadhaar using either of the following identifiers:'}
              </p>
              <ul style={{ margin: '4px 0 0', paddingLeft: '20px', fontSize: '14px', color: 'var(--text-main)', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {data.downloadAadhaar.portalExplanation.methods.map((m, idx) => (
                  <li key={idx}>
                    <strong>{resolveText(m.title)}:</strong> {resolveText(m.desc)}
                  </li>
                ))}
              </ul>
            </div>

            {/* 4 Steps to Download */}
            <section className="flow-content-block">
              <h3 className="flow-block-title">
                <Download size={22} color="var(--primary-color)" />
                <span>{language === 'te' ? 'డౌన్‌లోడ్ దశలవారీ విధానం' : 'Step-by-Step Download Steps'}</span>
              </h3>
              <ol className="flow-ordered-list">
                {data.downloadAadhaar.steps.map((st) => (
                  <li key={st.step} className="flow-ordered-item">
                    <span className="flow-number-badge">{st.step}</span>
                    <div>
                      <strong style={{ display: 'block', fontSize: '15px', color: 'var(--text-main)', marginBottom: '3px' }}>
                        {resolveText(st.title)}
                      </strong>
                      <span style={{ fontSize: '14px', color: 'var(--text-supporting)', lineHeight: '1.5' }}>
                        {resolveText(st.desc)}
                      </span>
                    </div>
                  </li>
                ))}
              </ol>
            </section>

            {/* Masked Aadhaar Explanation */}
            <section className="channel-card-item" style={{ backgroundColor: '#f8fafc' }}>
              <h4 className="channel-name" style={{ color: 'var(--primary-color)' }}>
                <ShieldCheck size={20} />
                <span>{resolveText(data.downloadAadhaar.maskedAadhaarInfo.title)}</span>
              </h4>
              <p className="channel-desc">{resolveText(data.downloadAadhaar.maskedAadhaarInfo.desc)}</p>
            </section>

            {/* PDF Password Guide */}
            <section className="timeline-card-highlight" style={{ background: '#fefce8', borderColor: '#fde047' }}>
              <div className="timeline-badge-row" style={{ color: '#854d0e' }}>
                <Lock size={20} />
                <span>{resolveText(data.downloadAadhaar.passwordGuide.title)}</span>
              </div>
              <p className="timeline-card-desc" style={{ color: '#713f12' }}>
                {resolveText(data.downloadAadhaar.passwordGuide.desc)}
              </p>
              <div style={{ backgroundColor: '#fef9c3', border: '1px dashed #ca8a04', padding: '8px 12px', borderRadius: '4px', fontSize: '13.5px', color: '#854d0e', fontWeight: '600' }}>
                💡 {resolveText(data.downloadAadhaar.passwordGuide.example)}
              </div>
            </section>

            <div className="certificates-action-pills-row">
              <button
                type="button"
                className="certificates-action-pill"
                onClick={() => {
                  setView('problems');
                  setSelectedProblemId('mobile_not_linked');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              >
                ⚠️ {language === 'te' ? 'OTP రాలేదా? ఇక్కడ పరిష్కారం చూడండి' : 'Did not receive OTP? See solution'}
              </button>
            </div>

            <div className="banking-disclaimer-box">
              <Info size={18} />
              <span>{t('prototypeNotice')}</span>
            </div>

            <button
              type="button"
              className="certificates-back-hub-btn"
              onClick={() => setView('hub')}
            >
              {language === 'te' ? '← అన్ని ఆధార్ సేవలు' : '← All Aadhaar Services'}
            </button>
          </div>
        )}

        {/* Screen 2D: Problems */}
        {view === 'problems' && (
          <div className="certificates-detail-box">
            <div className="certificates-detail-header">
              <span
                className="certificates-detail-badge"
                style={{ backgroundColor: '#fef2f2', borderColor: '#fecaca', color: '#b91c1c' }}
              >
                <AlertTriangle size={16} />
                {language === 'te' ? 'సమస్యల పరిష్కారం' : 'Problem Resolution'}
              </span>
              <h2 className="certificates-detail-title">{resolveText(data.options[3].title)}</h2>
              <p className="certificates-detail-subtitle">
                {language === 'te'
                  ? 'ఆధార్ సేవల్లో ఎదురయ్యే 3 ప్రధాన సమస్యలు మరియు వాటి సులభ పరిష్కారాలు:'
                  : 'Solutions for common Aadhaar issues (mobile linking, failed updates, postal delays):'}
              </p>
            </div>

            {/* Problem selector tabs: Mobile not linked, Update failed, Not received */}
            <div className="selector-chips-grid">
              {data.problems.map((p) => {
                const isSelected = selectedProblemId === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    className={`selector-chip-btn ${isSelected ? 'selected' : ''}`}
                    onClick={() => setSelectedProblemId(p.id)}
                  >
                    {resolveText(p.title)}
                  </button>
                );
              })}
            </div>

            {/* Selected Problem Detail */}
            {selectedProblem && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  {getProblemIcon(selectedProblem.id)}
                  <div>
                    <h3 style={{ margin: 0, fontSize: '18px', fontWeight: '700', color: 'var(--text-main)' }}>
                      {resolveText(selectedProblem.title)}
                    </h3>
                    <p style={{ margin: '2px 0 0', fontSize: '14px', color: 'var(--text-supporting)' }}>
                      {resolveText(selectedProblem.subtitle)}
                    </p>
                  </div>
                </div>

                {/* Reason */}
                <div className="flow-content-block">
                  <h4 style={{ margin: '0 0 6px', fontSize: '15px', fontWeight: '700', color: 'var(--text-main)' }}>
                    {language === 'te' ? 'సాధారణ కారణాలు (Common Reasons):' : 'Common Reasons:'}
                  </h4>
                  <p className="flow-text-card">{resolveText(selectedProblem.reasons)}</p>
                </div>

                {/* Solutions */}
                <div className="flow-content-block">
                  <h4 style={{ margin: '0 0 6px', fontSize: '15px', fontWeight: '700', color: 'var(--text-main)' }}>
                    {language === 'te' ? 'పరిష్కార మార్గాలు & మీరు చేయాల్సినవి:' : 'Resolution & What to Do:'}
                  </h4>
                  <ol className="flow-ordered-list">
                    {selectedProblem.solution.map((sol, idx) => (
                      <li key={idx} className="flow-ordered-item">
                        <span className="flow-number-badge">{idx + 1}</span>
                        <span>{resolveText(sol)}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            )}

            <div className="banking-disclaimer-box">
              <Info size={18} />
              <span>{t('prototypeNotice')}</span>
            </div>

            <button
              type="button"
              className="certificates-back-hub-btn"
              onClick={() => setView('hub')}
            >
              {language === 'te' ? '← అన్ని ఆధార్ సేవలు' : '← All Aadhaar Services'}
            </button>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="site-footer">
        <p className="footer-note">{t('footerNote')}</p>
        <p className="footer-disclaimer">{t('footerDisclaimer')}</p>
      </footer>

      {/* Toast Feedback */}
      <Toast message={toastMessage} onClose={() => setToastMessage('')} />
    </div>
  );
}
