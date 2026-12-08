import React from 'react';
import { Users } from 'lucide-react';
import GenericCertificateFlow from './GenericCertificateFlow';
import { FAMILY_MEMBER_CERTIFICATE_DATA } from '../data/certificatesPrototype';

export default function FamilyMemberCertificateFlow({ onBack, onHome }) {
  return (
    <GenericCertificateFlow
      data={FAMILY_MEMBER_CERTIFICATE_DATA}
      onBack={onBack}
      onHome={onHome}
      heroIcon={Users}
    />
  );
}
