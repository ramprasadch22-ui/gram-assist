import React from 'react';
import { Award } from 'lucide-react';
import GenericCertificateFlow from './GenericCertificateFlow';
import { CASTE_CERTIFICATE_DATA } from '../data/certificatesPrototype';

export default function CasteCertificateFlow({ onBack, onHome }) {
  return (
    <GenericCertificateFlow
      data={CASTE_CERTIFICATE_DATA}
      onBack={onBack}
      onHome={onHome}
      heroIcon={Award}
    />
  );
}
