import React, { useState } from 'react';
import Header from './Header';
import VoiceButton from './VoiceButton';
import ServiceCard from './ServiceCard';
import Toast from './Toast';
import {
  Landmark,
  Building2,
  ShieldCheck,
  FileText
} from 'lucide-react';
import '../styles/HomeScreen.css';
import { useLanguage } from '../context/LanguageContext';

export default function HomeScreen({ onNavigate }) {
  const { language, setLanguage } = useLanguage();
  const [toastMessage, setToastMessage] = useState('');

  const servicesData = [
    {
      id: 'schemes',
      icon: Landmark,
      te: { title: 'పథకాలు', subtitle: 'ప్రభుత్వ సంక్షేమ పథకాలు' },
      en: { title: 'Schemes', subtitle: 'Government Welfare Schemes' }
    },
    {
      id: 'banking',
      icon: Building2,
      te: { title: 'బ్యాంకింగ్', subtitle: 'ఖాతా, KYC & కార్డులు' },
      en: { title: 'Banking', subtitle: 'Account Opening, KYC & Cards' }
    },
    {
      id: 'insurance',
      icon: ShieldCheck,
      te: { title: 'బీమా', subtitle: 'జీవిత, ఆరోగ్య & పంట బీమా' },
      en: { title: 'Insurance', subtitle: 'Life, Health & Crop Insurance' }
    },
    {
      id: 'certificates',
      icon: FileText,
      te: { title: 'సర్టిఫికెట్లు', subtitle: 'ఆదాయ, కుల, నివాస & జనన/మరణ' },
      en: { title: 'Certificates', subtitle: 'Income, Caste, Residence & Vital' }
    }
  ];

  const handleVoiceClick = () => {
    const msg =
      language === 'te'
        ? 'వాయిస్ సహాయం త్వరలో అందుబాటులోకి వస్తుంది.'
        : 'Voice assistance will be available soon.';
    setToastMessage(msg);
  };

  const handleCardClick = (service) => {
    if (onNavigate) {
      if (service.id === 'schemes') {
        onNavigate('schemes');
        return;
      }
      if (service.id === 'banking') {
        onNavigate('banking');
        return;
      }
      if (service.id === 'insurance') {
        onNavigate('insurance');
        return;
      }
      if (service.id === 'certificates') {
        onNavigate('certificates');
        return;
      }
    }
    const msg =
      language === 'te'
        ? `"${service.title}" విభాగం త్వరలో అందుబాటులోకి వస్తుంది.`
        : `"${service.title}" section will be available soon.`;
    setToastMessage(msg);
  };

  return (
    <div className="home-page-wrapper">
      <Header language={language} setLanguage={setLanguage} />

      <main className="main-content-container">
        {/* Hero Section */}
        <section className="hero-section" aria-labelledby="hero-heading">
          <div className="greeting-pill">
            <span className="greeting-text">
              {language === 'te' ? 'నమస్కారం 👋' : 'Namaskaram 👋'}
            </span>
          </div>

          <h2 id="hero-heading" className="main-question">
            {language === 'te' ? 'మీకు ఏ సహాయం కావాలి?' : 'What help do you need?'}
          </h2>

          {/* Primary Voice Action */}
          <div className="voice-section">
            <VoiceButton
              onClick={handleVoiceClick}
              label={language === 'te' ? 'మాట్లాడండి' : 'Speak'}
              supportingText={
                language === 'te'
                  ? 'మీ సమస్యను చెప్పండి'
                  : 'Tell us what you need'
              }
            />
          </div>
        </section>

        {/* Divider / Visual Service Fallback Header */}
        <section className="services-section" aria-labelledby="services-heading">
          <div className="section-divider-bar">
            <span className="divider-line" aria-hidden="true"></span>
            <h3 id="services-heading" className="section-selection-title">
              {language === 'te' ? 'లేదా ఒక సేవను ఎంచుకోండి' : 'Or choose a service'}
            </h3>
            <span className="divider-line" aria-hidden="true"></span>
          </div>

          {/* 6 Core Service Cards: 3x2 on desktop, 2-col on mobile */}
          <div className="services-grid" role="list">
            {servicesData.map((item) => {
              const currentLangData = item[language];
              return (
                <div key={item.id} role="listitem">
                  <ServiceCard
                    id={item.id}
                    title={currentLangData.title}
                    subtitle={currentLangData.subtitle}
                    icon={item.icon}
                    onClick={handleCardClick}
                  />
                </div>
              );
            })}
          </div>
        </section>
      </main>

      {/* Trust & Boundary Footer */}
      <footer className="site-footer">
        <p className="footer-note">
          {language === 'te'
            ? 'గ్రామీణ పౌరుల డిజిటల్ మార్గదర్శక సహాయక వ్యవస్థ • కమ్యూనిటీ సర్వీస్ ప్రాజెక్ట్'
            : 'Rural Digital Assistance & Guidance System • Community Service Project'}
        </p>
        <p className="footer-disclaimer">
          {language === 'te'
            ? 'గ్రామ్‌అసిస్ట్ కేవలం మార్గదర్శకత్వం మాత్రమే అందిస్తుంది. సేవల కోసం సంబంధిత ప్రభుత్వ లేదా బ్యాంకింగ్ కార్యాలయాలను సంప్రదించండి.'
            : 'GramAssist provides guidance only. For actual public services, please visit authorized government offices or bank branches.'}
        </p>
      </footer>

      {/* Floating Accessible Feedback Toast */}
      <Toast message={toastMessage} onClose={() => setToastMessage('')} />
    </div>
  );
}
