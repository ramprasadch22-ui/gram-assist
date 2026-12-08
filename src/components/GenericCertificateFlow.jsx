import React, { useState } from 'react';
import {
  ArrowLeft,
  Home,
  FileText,
  Building2,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Shield,
  ShieldAlert,
  Info,
  ChevronRight,
  HelpCircle,
  AlertCircle,
  Users,
  MapPin,
  Layers,
  FileCheck
} from 'lucide-react';
import VoiceButton from './VoiceButton';
import Toast from './Toast';
import LanguageSelector from './LanguageSelector';
import { useLanguage } from '../context/LanguageContext';
import '../styles/BankingFlows.css';
import '../styles/CertificatesFlows.css';

export default function GenericCertificateFlow({ data, onBack, onHome, heroIcon: HeroIcon = FileText }) {
  const { t, resolveText } = useLanguage();

  // view: 'hub' | 'about' | 'eligibility_channels' | 'documents' | 'steps' | 'timeline_fees_validity' | 'problems_safety'
  const [view, setView] = useState('hub');
  const [toastMessage, setToastMessage] = useState('');

  const handleVoiceClick = () => {
    setToastMessage(t('voiceComingSoon', 'వాయిస్ సహాయం త్వరలో అందుబాటులోకి వస్తుంది.'));
  };

  const handleBack = () => {
    if (view !== 'hub') {
      setView('hub');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      onBack();
    }
  };

  const navigateTo = (targetView) => {
    setView(targetView);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const getOptionIcon = (id) => {
    switch (id) {
      case 'about':
        return <Info size={26} strokeWidth={2.2} />;
      case 'eligibility_channels':
        return <Building2 size={26} strokeWidth={2.2} />;
      case 'documents':
        return <FileCheck size={26} strokeWidth={2.2} />;
      case 'steps':
        return <Layers size={26} strokeWidth={2.2} />;
      case 'timeline_fees_validity':
        return <Clock size={26} strokeWidth={2.2} />;
      case 'problems_safety':
        return <ShieldAlert size={26} strokeWidth={2.2} />;
      default:
        return <HelpCircle size={26} strokeWidth={2.2} />;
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
              aria-label={resolveText(data.backToAllCertificates)}
            >
              <ArrowLeft size={24} />
            </button>
            <h1 className="nav-title">{resolveText(data.navTitle)}</h1>
          </div>

          <div className="header-right-group">
            <LanguageSelector />
            <button
              type="button"
              className="nav-icon-btn"
              onClick={onHome}
              aria-label="Home"
            >
              <Home size={24} />
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="banking-flow-container">
        {/* ================================================================= */}
        {/* Screen 1: Choice Hub (6 Section Cards)                            */}
        {/* ================================================================= */}
        {view === 'hub' && (
          <>
            <section className="banking-flow-hero">
              <div className="banking-flow-hero-icon" aria-hidden="true">
                <HeroIcon size={36} strokeWidth={2.3} color="var(--primary-color)" />
              </div>
              <h2 className="banking-flow-heading">{resolveText(data.title)}</h2>
              <p className="banking-flow-question">{resolveText(data.headingQuestion)}</p>

              <div className="banking-flow-voice-wrapper">
                <VoiceButton
                  onClick={handleVoiceClick}
                  label={t('voice.speak', 'మాట్లాడండి')}
                  supportingText={resolveText(data.heroVoiceSupporting)}
                  showTapCue={false}
                />
              </div>
            </section>

            {/* 6 Section Cards Grid */}
            <div className="certificates-hub-grid" role="list">
              {data.options.map((opt) => (
                <div key={opt.id} role="listitem">
                  <button
                    type="button"
                    className="certificates-card"
                    onClick={() => navigateTo(opt.id)}
                    aria-label={`${resolveText(opt.title)} - ${resolveText(opt.subtitle)}`}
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

            <div className="banking-disclaimer-box" style={{ marginTop: '12px' }}>
              <Info size={18} />
              <span>{t('prototypeNotice')}</span>
            </div>
          </>
        )}

        {/* ================================================================= */}
        {/* Section 1: About & Purpose                                        */}
        {/* ================================================================= */}
        {view === 'about' && data.about && (
          <div className="certificates-detail-box">
            <div className="certificates-detail-header">
              <span className="certificates-detail-badge">
                <Info size={16} />
                {resolveText(data.about.badge)}
              </span>
              <h2 className="certificates-detail-title">{resolveText(data.about.title)}</h2>
              <p className="certificates-detail-subtitle">{resolveText(data.about.subtitle)}</p>
            </div>

            {/* Critical warning if present (Residence vs Nativity) */}
            {data.about.criticalWarning && (
              <div className="guidance-callout-box" style={{ borderColor: '#ea580c', borderLeftColor: '#c2410c', backgroundColor: '#fff7ed' }}>
                <h4 className="guidance-callout-title" style={{ color: '#c2410c' }}>
                  <AlertTriangle size={20} color="#c2410c" />
                  {resolveText(data.about.criticalWarning.title)}
                </h4>
                <p className="guidance-callout-text" style={{ color: '#9a3412', fontWeight: 500 }}>
                  {resolveText(data.about.criticalWarning.desc)}
                </p>
              </div>
            )}

            {/* Core Definition */}
            {data.about.definition && (
              <div className="guidance-callout-box">
                <h3 className="guidance-callout-title">
                  <FileText size={20} />
                  {resolveText(data.about.definition.title)}
                </h3>
                <p className="guidance-callout-text">
                  {resolveText(data.about.definition.desc)}
                </p>
              </div>
            )}

            {/* Registration vs Certificate if present (Birth / Death) */}
            {data.about.registrationVsCertificate && (
              <div className="guidance-callout-box">
                <h3 className="guidance-callout-title">
                  <Layers size={20} />
                  {resolveText(data.about.registrationVsCertificate.title)}
                </h3>
                <p className="guidance-callout-text">
                  {resolveText(data.about.registrationVsCertificate.desc)}
                </p>
              </div>
            )}

            {/* Residence Concept if present */}
            {data.about.residenceConcept && (
              <div className="channel-card-item" style={{ borderColor: 'var(--primary-border)' }}>
                <h4 className="channel-name" style={{ color: 'var(--primary-color)' }}>
                  <MapPin size={20} />
                  {resolveText(data.about.residenceConcept.title)}
                </h4>
                <p className="channel-desc">{resolveText(data.about.residenceConcept.desc)}</p>
                <ul style={{ margin: '6px 0 0 0', paddingLeft: '20px', fontSize: '14px', color: 'var(--text-supporting)' }}>
                  {data.about.residenceConcept.uses.map((uItem, uIdx) => (
                    <li key={uIdx} style={{ marginBottom: '4px' }}>{resolveText(uItem)}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Nativity Concept if present */}
            {data.about.nativityConcept && (
              <div className="channel-card-item" style={{ borderColor: 'var(--primary-border)' }}>
                <h4 className="channel-name" style={{ color: 'var(--primary-color)' }}>
                  <Building2 size={20} />
                  {resolveText(data.about.nativityConcept.title)}
                </h4>
                <p className="channel-desc">{resolveText(data.about.nativityConcept.desc)}</p>
                <ul style={{ margin: '6px 0 0 0', paddingLeft: '20px', fontSize: '14px', color: 'var(--text-supporting)' }}>
                  {data.about.nativityConcept.uses.map((uItem, uIdx) => (
                    <li key={uIdx} style={{ marginBottom: '4px' }}>{resolveText(uItem)}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Cause of death note if present */}
            {data.about.causeOfDeathClarification && (
              <div className="guidance-callout-box" style={{ backgroundColor: '#f0fdf4', borderColor: '#86efac', borderLeftColor: '#16a34a' }}>
                <h4 className="guidance-callout-title" style={{ color: '#166534' }}>
                  <CheckCircle2 size={20} color="#16a34a" />
                  {resolveText(data.about.causeOfDeathClarification.title)}
                </h4>
                <p className="guidance-callout-text" style={{ color: '#14532d' }}>
                  {resolveText(data.about.causeOfDeathClarification.desc)}
                </p>
              </div>
            )}

            {/* Common Uses List */}
            {data.about.commonUses && (
              <section className="flow-content-block">
                <h3 className="flow-block-title">
                  <CheckCircle2 size={22} color="var(--primary-color)" />
                  <span>{resolveText(data.about.commonUses.title)}</span>
                </h3>
                <div className="channel-cards-list">
                  {data.about.commonUses.items.map((item, idx) => (
                    <div key={idx} className="channel-card-item">
                      <h4 className="channel-name" style={{ fontSize: '16px' }}>
                        <CheckCircle2 size={18} color="var(--primary-color)" />
                        <span>{resolveText(item.title)}</span>
                      </h4>
                      <p className="channel-desc">{resolveText(item.desc)}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Important Boundary Note */}
            {data.about.importantBoundary && (
              <div className="guidance-callout-box" style={{ backgroundColor: '#fffbeb', borderColor: '#fde68a', borderLeftColor: '#d97706' }}>
                <h4 className="guidance-callout-title" style={{ color: '#92400e' }}>
                  <AlertCircle size={20} color="#d97706" />
                  {resolveText(data.about.importantBoundary.title)}
                </h4>
                <p className="guidance-callout-text" style={{ color: '#78350f' }}>
                  {resolveText(data.about.importantBoundary.desc)}
                </p>
              </div>
            )}

            {/* Critical Legal Boundary for Family Member */}
            {data.about.criticalLegalBoundary && (
              <div className="guidance-callout-box" style={{ backgroundColor: '#fef2f2', borderColor: '#fecaca', borderLeftColor: '#dc2626' }}>
                <h4 className="guidance-callout-title" style={{ color: '#991b1b' }}>
                  <AlertTriangle size={20} color="#dc2626" />
                  {resolveText(data.about.criticalLegalBoundary.title)}
                </h4>
                <p className="guidance-callout-text" style={{ color: '#7f1d1d', fontWeight: 500 }}>
                  {resolveText(data.about.criticalLegalBoundary.desc)}
                </p>
              </div>
            )}

            {/* No rigid rule note */}
            {data.about.noRigidRuleNote && (
              <div className="guidance-callout-box">
                <h4 className="guidance-callout-title">
                  <Info size={18} />
                  {resolveText(data.about.noRigidRuleNote.title)}
                </h4>
                <p className="guidance-callout-text">
                  {resolveText(data.about.noRigidRuleNote.desc)}
                </p>
              </div>
            )}

            {/* Cross Navigation Actions */}
            <div className="certificates-action-pills-row">
              <button
                type="button"
                className="certificates-action-pill"
                onClick={() => navigateTo('documents')}
              >
                📄 {resolveText(data.options[2].title)}
              </button>
              <button
                type="button"
                className="certificates-action-pill"
                onClick={() => navigateTo('steps')}
              >
                ⚡ {resolveText(data.options[3].title)}
              </button>
            </div>

            <button
              type="button"
              className="certificates-back-hub-btn"
              onClick={() => navigateTo('hub')}
            >
              {resolveText(data.backToAllCertificates)}
            </button>
          </div>
        )}

        {/* ================================================================= */}
        {/* Section 2: Who Can Apply & Where                                  */}
        {/* ================================================================= */}
        {view === 'eligibility_channels' && data.eligibilityChannels && (
          <div className="certificates-detail-box">
            <div className="certificates-detail-header">
              <span className="certificates-detail-badge">
                <Building2 size={16} />
                {resolveText(data.eligibilityChannels.badge)}
              </span>
              <h2 className="certificates-detail-title">{resolveText(data.eligibilityChannels.title)}</h2>
              <p className="certificates-detail-subtitle">{resolveText(data.eligibilityChannels.subtitle)}</p>
            </div>

            {/* Prerequisite if present (Family Member Certificate) */}
            {data.eligibilityChannels.prerequisite && (
              <div className="guidance-callout-box" style={{ backgroundColor: '#fff7ed', borderColor: '#fed7aa', borderLeftColor: '#ea580c' }}>
                <h4 className="guidance-callout-title" style={{ color: '#c2410c' }}>
                  <AlertTriangle size={20} color="#ea580c" />
                  {resolveText(data.eligibilityChannels.prerequisite.title)}
                </h4>
                <p className="guidance-callout-text" style={{ color: '#9a3412', fontWeight: 500 }}>
                  {resolveText(data.eligibilityChannels.prerequisite.desc)}
                </p>
              </div>
            )}

            {/* Eligibility Guidance */}
            {data.eligibilityChannels.eligibilityGuidance && (
              <div className="guidance-callout-box">
                <h3 className="guidance-callout-title">
                  <Users size={20} />
                  {resolveText(data.eligibilityChannels.eligibilityGuidance.title)}
                </h3>
                <p className="guidance-callout-text">
                  {resolveText(data.eligibilityChannels.eligibilityGuidance.desc)}
                </p>
                {data.eligibilityChannels.eligibilityGuidance.note && (
                  <p style={{ margin: '6px 0 0 0', fontSize: '13.5px', color: 'var(--text-supporting)' }}>
                    ℹ️ {resolveText(data.eligibilityChannels.eligibilityGuidance.note)}
                  </p>
                )}
              </div>
            )}

            {/* Issuing Authority */}
            {data.eligibilityChannels.issuingAuthority && (
              <div className="guidance-callout-box" style={{ backgroundColor: '#f0fdf4', borderColor: '#86efac', borderLeftColor: '#16a34a' }}>
                <h3 className="guidance-callout-title" style={{ color: '#166534' }}>
                  <Building2 size={20} color="#16a34a" />
                  {resolveText(data.eligibilityChannels.issuingAuthority.title)}
                </h3>
                <p className="guidance-callout-text" style={{ color: '#14532d' }}>
                  {resolveText(data.eligibilityChannels.issuingAuthority.desc)}
                </p>
              </div>
            )}

            {/* Channels List */}
            {data.eligibilityChannels.channels && (
              <section className="flow-content-block">
                <h3 className="flow-block-title">
                  <Building2 size={22} color="var(--primary-color)" />
                  <span>{resolveText(data.options[1].title)}</span>
                </h3>
                <div className="channel-cards-list">
                  {data.eligibilityChannels.channels.map((ch) => (
                    <div key={ch.id} className="channel-card-item">
                      <h4 className="channel-name">
                        <Building2 size={19} color="var(--primary-color)" />
                        <span>{resolveText(ch.name)}</span>
                      </h4>
                      <p className="channel-desc">{resolveText(ch.desc)}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            <button
              type="button"
              className="certificates-back-hub-btn"
              onClick={() => navigateTo('hub')}
            >
              {resolveText(data.backToAllCertificates)}
            </button>
          </div>
        )}

        {/* ================================================================= */}
        {/* Section 3: Documents Checklist                                    */}
        {/* ================================================================= */}
        {view === 'documents' && data.documents && (
          <div className="certificates-detail-box">
            <div className="certificates-detail-header">
              <span className="certificates-detail-badge">
                <FileCheck size={16} />
                {resolveText(data.documents.badge)}
              </span>
              <h2 className="certificates-detail-title">{resolveText(data.documents.title)}</h2>
              <p className="certificates-detail-subtitle">{resolveText(data.documents.subtitle)}</p>
            </div>

            <p style={{ margin: 0, fontSize: '15px', color: 'var(--text-main)', lineHeight: 1.5 }}>
              {resolveText(data.documents.intro)}
            </p>

            {/* Standard document items */}
            {data.documents.items && (
              <div className="channel-cards-list">
                {data.documents.items.map((doc, idx) => (
                  <div key={idx} className="channel-card-item">
                    <h4 className="channel-name">
                      <FileText size={19} color="var(--primary-color)" />
                      <span>{resolveText(doc.name)}</span>
                    </h4>
                    <p className="channel-desc">{resolveText(doc.desc)}</p>
                  </div>
                ))}
              </div>
            )}

            {/* Special split: Residence vs Nativity docs */}
            {data.documents.residenceDocs && (
              <section className="flow-content-block">
                <h3 className="flow-block-title" style={{ color: 'var(--primary-color)' }}>
                  <MapPin size={20} />
                  <span>{resolveText(data.documents.residenceDocs.title)}</span>
                </h3>
                <div className="channel-cards-list">
                  {data.documents.residenceDocs.items.map((doc, idx) => (
                    <div key={idx} className="channel-card-item">
                      <h4 className="channel-name">
                        <FileText size={18} color="var(--primary-color)" />
                        <span>{resolveText(doc.name)}</span>
                      </h4>
                      <p className="channel-desc">{resolveText(doc.desc)}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {data.documents.nativityDocs && (
              <section className="flow-content-block">
                <h3 className="flow-block-title" style={{ color: 'var(--primary-color)' }}>
                  <Building2 size={20} />
                  <span>{resolveText(data.documents.nativityDocs.title)}</span>
                </h3>
                <div className="channel-cards-list">
                  {data.documents.nativityDocs.items.map((doc, idx) => (
                    <div key={idx} className="channel-card-item">
                      <h4 className="channel-name">
                        <FileText size={18} color="var(--primary-color)" />
                        <span>{resolveText(doc.name)}</span>
                      </h4>
                      <p className="channel-desc">{resolveText(doc.desc)}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Institutional vs Home Birth/Death docs */}
            {data.documents.institutionalBirths && (
              <div className="channel-card-item">
                <h4 className="channel-name" style={{ color: 'var(--primary-color)' }}>
                  <Building2 size={19} />
                  <span>{resolveText(data.documents.institutionalBirths.title)}</span>
                </h4>
                <p className="channel-desc">{resolveText(data.documents.institutionalBirths.desc)}</p>
              </div>
            )}
            {data.documents.homeBirths && (
              <div className="channel-card-item">
                <h4 className="channel-name" style={{ color: 'var(--primary-color)' }}>
                  <Home size={19} />
                  <span>{resolveText(data.documents.homeBirths.title)}</span>
                </h4>
                <p className="channel-desc">{resolveText(data.documents.homeBirths.desc)}</p>
              </div>
            )}
            {data.documents.institutionalDeaths && (
              <div className="channel-card-item">
                <h4 className="channel-name" style={{ color: 'var(--primary-color)' }}>
                  <Building2 size={19} />
                  <span>{resolveText(data.documents.institutionalDeaths.title)}</span>
                </h4>
                <p className="channel-desc">{resolveText(data.documents.institutionalDeaths.desc)}</p>
              </div>
            )}
            {data.documents.homeDeaths && (
              <div className="channel-card-item">
                <h4 className="channel-name" style={{ color: 'var(--primary-color)' }}>
                  <Home size={19} />
                  <span>{resolveText(data.documents.homeDeaths.title)}</span>
                </h4>
                <p className="channel-desc">{resolveText(data.documents.homeDeaths.desc)}</p>
              </div>
            )}

            {data.documents.generalRecords && (
              <div className="channel-cards-list">
                {data.documents.generalRecords.map((doc, idx) => (
                  <div key={idx} className="channel-card-item">
                    <h4 className="channel-name">
                      <FileText size={18} color="var(--primary-color)" />
                      <span>{resolveText(doc.name)}</span>
                    </h4>
                    <p className="channel-desc">{resolveText(doc.desc)}</p>
                  </div>
                ))}
              </div>
            )}

            {/* Note on Documentation Flexibility */}
            {data.documents.note && (
              <div className="guidance-callout-box">
                <h4 className="guidance-callout-title">
                  <Info size={18} />
                  {resolveText(data.documents.note.title)}
                </h4>
                <p className="guidance-callout-text">
                  {resolveText(data.documents.note.desc)}
                </p>
              </div>
            )}

            <button
              type="button"
              className="certificates-back-hub-btn"
              onClick={() => navigateTo('hub')}
            >
              {resolveText(data.backToAllCertificates)}
            </button>
          </div>
        )}

        {/* ================================================================= */}
        {/* Section 4: Application Steps                                      */}
        {/* ================================================================= */}
        {view === 'steps' && data.steps && (
          <div className="certificates-detail-box">
            <div className="certificates-detail-header">
              <span className="certificates-detail-badge">
                <Layers size={16} />
                {resolveText(data.steps.badge)}
              </span>
              <h2 className="certificates-detail-title">{resolveText(data.steps.title)}</h2>
              <p className="certificates-detail-subtitle">{resolveText(data.steps.subtitle)}</p>
            </div>

            <ol className="flow-ordered-list">
              {data.steps.list.map((st) => (
                <li key={st.step} className="flow-ordered-item">
                  <span className="flow-number-badge">{st.step}</span>
                  <div>
                    <strong style={{ display: 'block', fontSize: '16px', color: 'var(--text-main)', marginBottom: '4px' }}>
                      {resolveText(st.title)}
                    </strong>
                    <span style={{ fontSize: '14.5px', color: 'var(--text-supporting)', lineHeight: 1.55 }}>
                      {resolveText(st.desc)}
                    </span>
                  </div>
                </li>
              ))}
            </ol>

            <button
              type="button"
              className="certificates-back-hub-btn"
              onClick={() => navigateTo('hub')}
            >
              {resolveText(data.backToAllCertificates)}
            </button>
          </div>
        )}

        {/* ================================================================= */}
        {/* Section 5: Timeline, Fee & Validity                               */}
        {/* ================================================================= */}
        {view === 'timeline_fees_validity' && data.timelineFeesValidity && (
          <div className="certificates-detail-box">
            <div className="certificates-detail-header">
              <span className="certificates-detail-badge">
                <Clock size={16} />
                {resolveText(data.timelineFeesValidity.badge)}
              </span>
              <h2 className="certificates-detail-title">{resolveText(data.timelineFeesValidity.title)}</h2>
              <p className="certificates-detail-subtitle">{resolveText(data.timelineFeesValidity.subtitle)}</p>
            </div>

            {/* Timeline Block */}
            <div className="timeline-card-highlight">
              <div className="timeline-badge-row">
                <Clock size={20} />
                <span>{resolveText(data.timelineFeesValidity.timeline.title)}</span>
              </div>
              <p className="timeline-card-desc">
                {resolveText(data.timelineFeesValidity.timeline.desc)}
              </p>
            </div>

            {/* Fee Policy Block */}
            <div className="guidance-callout-box" style={{ backgroundColor: '#eff6ff', borderColor: '#bfdbfe', borderLeftColor: '#2563eb' }}>
              <h3 className="guidance-callout-title" style={{ color: '#1e40af' }}>
                <Shield size={20} color="#2563eb" />
                {resolveText(data.timelineFeesValidity.feePolicy.title)}
              </h3>
              <p className="guidance-callout-text" style={{ color: '#1e3a8a' }}>
                {resolveText(data.timelineFeesValidity.feePolicy.desc)}
              </p>
            </div>

            {/* Validity Block */}
            <div className="guidance-callout-box">
              <h3 className="guidance-callout-title">
                <CheckCircle2 size={20} />
                {resolveText(data.timelineFeesValidity.validity.title)}
              </h3>
              <p className="guidance-callout-text">
                {resolveText(data.timelineFeesValidity.validity.desc)}
              </p>
            </div>

            <button
              type="button"
              className="certificates-back-hub-btn"
              onClick={() => navigateTo('hub')}
            >
              {resolveText(data.backToAllCertificates)}
            </button>
          </div>
        )}

        {/* ================================================================= */}
        {/* Section 6: Problems, Grievance & Safety                           */}
        {/* ================================================================= */}
        {view === 'problems_safety' && data.problemsSafety && (
          <div className="certificates-detail-box">
            <div className="certificates-detail-header">
              <span className="certificates-detail-badge">
                <ShieldAlert size={16} />
                {resolveText(data.problemsSafety.badge)}
              </span>
              <h2 className="certificates-detail-title">{resolveText(data.problemsSafety.title)}</h2>
              <p className="certificates-detail-subtitle">{resolveText(data.problemsSafety.subtitle)}</p>
            </div>

            {/* Common Issues */}
            <section className="flow-content-block">
              <h3 className="flow-block-title">
                <AlertTriangle size={22} color="#ea580c" />
                <span>{resolveText(data.options[5].title)}</span>
              </h3>
              <div className="channel-cards-list">
                {data.problemsSafety.commonIssues.map((issue) => (
                  <div key={issue.id} className="channel-card-item" style={{ borderColor: '#fed7aa' }}>
                    <h4 className="channel-name" style={{ color: '#c2410c' }}>
                      <AlertCircle size={18} color="#ea580c" />
                      <span>{resolveText(issue.title)}</span>
                    </h4>
                    <p style={{ margin: '4px 0', fontSize: '14px', color: 'var(--text-supporting)' }}>
                      <strong>{resolveText(data.options[0].title).includes('About') ? 'Reasons:' : 'కారణాలు:'}</strong> {resolveText(issue.reasons)}
                    </p>
                    <p style={{ margin: '4px 0 0 0', fontSize: '14px', color: 'var(--text-main)', fontWeight: 500 }}>
                      <strong>{resolveText(data.options[0].title).includes('About') ? 'Remedy:' : 'పరిష్కారం:'}</strong> {resolveText(issue.remedy)}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* Grievance Hierarchy */}
            {data.problemsSafety.grievanceHierarchy && (
              <section className="flow-content-block">
                <h3 className="flow-block-title">
                  <Building2 size={22} color="var(--primary-color)" />
                  <span>{resolveText(data.problemsSafety.grievanceHierarchy.title)}</span>
                </h3>
                <ol className="flow-ordered-list">
                  {data.problemsSafety.grievanceHierarchy.steps.map((st) => (
                    <li key={st.level} className="flow-ordered-item">
                      <span className="flow-number-badge">{st.level}</span>
                      <div>
                        <strong style={{ display: 'block', fontSize: '15px', color: 'var(--text-main)', marginBottom: '3px' }}>
                          {resolveText(st.name)}
                        </strong>
                        <span style={{ fontSize: '14px', color: 'var(--text-supporting)', lineHeight: 1.5 }}>
                          {resolveText(st.desc)}
                        </span>
                      </div>
                    </li>
                  ))}
                </ol>
              </section>
            )}

            {/* Safety Advisories */}
            {data.problemsSafety.safetyAdvisories && (
              <section className="flow-content-block">
                <h3 className="flow-block-title">
                  <ShieldAlert size={22} color="#dc2626" />
                  <span>{resolveText(data.problemsSafety.badge)}</span>
                </h3>
                <div className="channel-cards-list">
                  {data.problemsSafety.safetyAdvisories.map((adv, idx) => (
                    <div key={idx} className="channel-card-item" style={{ borderLeft: '4px solid #dc2626' }}>
                      <h4 className="channel-name" style={{ color: '#991b1b' }}>
                        <ShieldAlert size={18} color="#dc2626" />
                        <span>{resolveText(adv.title)}</span>
                      </h4>
                      <p className="channel-desc">{resolveText(adv.desc)}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            <button
              type="button"
              className="certificates-back-hub-btn"
              onClick={() => navigateTo('hub')}
            >
              {resolveText(data.backToAllCertificates)}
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
