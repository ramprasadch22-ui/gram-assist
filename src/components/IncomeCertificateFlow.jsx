import React from 'react';
import { Banknote } from 'lucide-react';
import GenericCertificateFlow from './GenericCertificateFlow';
import { INCOME_CERTIFICATE_DATA } from '../data/certificatesPrototype';

export default function IncomeCertificateFlow({ onBack, onHome }) {
  return (
    <GenericCertificateFlow
      data={INCOME_CERTIFICATE_DATA}
      onBack={onBack}
      onHome={onHome}
      heroIcon={Banknote}
    />
  );
}
