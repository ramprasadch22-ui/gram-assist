import React from 'react';
import { FileText } from 'lucide-react';
import GenericCertificateFlow from './GenericCertificateFlow';
import { DEATH_CERTIFICATE_DATA } from '../data/certificatesPrototype';

export default function DeathCertificateFlow({ onBack, onHome }) {
  return (
    <GenericCertificateFlow
      data={DEATH_CERTIFICATE_DATA}
      onBack={onBack}
      onHome={onHome}
      heroIcon={FileText}
    />
  );
}
