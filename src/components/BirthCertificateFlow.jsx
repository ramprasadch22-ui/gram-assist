import React from 'react';
import { Baby } from 'lucide-react';
import GenericCertificateFlow from './GenericCertificateFlow';
import { BIRTH_CERTIFICATE_DATA } from '../data/certificatesPrototype';

export default function BirthCertificateFlow({ onBack, onHome }) {
  return (
    <GenericCertificateFlow
      data={BIRTH_CERTIFICATE_DATA}
      onBack={onBack}
      onHome={onHome}
      heroIcon={Baby}
    />
  );
}
