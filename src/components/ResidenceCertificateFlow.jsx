import React from 'react';
import { Home } from 'lucide-react';
import GenericCertificateFlow from './GenericCertificateFlow';
import { RESIDENCE_NATIVITY_CERTIFICATE_DATA } from '../data/certificatesPrototype';

export default function ResidenceCertificateFlow({ onBack, onHome }) {
  return (
    <GenericCertificateFlow
      data={RESIDENCE_NATIVITY_CERTIFICATE_DATA}
      onBack={onBack}
      onHome={onHome}
      heroIcon={Home}
    />
  );
}
