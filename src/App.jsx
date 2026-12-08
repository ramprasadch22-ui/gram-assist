import React, { useState } from 'react';
import HomeScreen from './components/HomeScreen';
import BankingScreen from './components/BankingScreen';
import SchemesScreen from './components/SchemesScreen';
import InsuranceScreen from './components/InsuranceScreen';
import CertificatesScreen from './components/CertificatesScreen';
import SchemeSearchFlow from './components/SchemeSearchFlow';
import SchemesDocBenefitsFlow from './components/SchemesDocBenefitsFlow';
import SchemesAppProblemsFlow from './components/SchemesAppProblemsFlow';

// Banking Detailed Flows
import NewAccountFlow from './components/NewAccountFlow';
import KycFlow from './components/KycFlow';
import AtmDebitCardFlow from './components/AtmDebitCardFlow';
import DepositWithdrawalFlow from './components/DepositWithdrawalFlow';
import UpiPhoneBankingFlow from './components/UpiPhoneBankingFlow';
import FraudProblemsFlow from './components/FraudProblemsFlow';

// Insurance Detailed Flows
import LifeInsuranceFlow from './components/LifeInsuranceFlow';
import HealthInsuranceFlow from './components/HealthInsuranceFlow';
import CropInsuranceFlow from './components/CropInsuranceFlow';

// Certificates Detailed Flows
import IncomeCertificateFlow from './components/IncomeCertificateFlow';
import CasteCertificateFlow from './components/CasteCertificateFlow';
import ResidenceCertificateFlow from './components/ResidenceCertificateFlow';
import BirthCertificateFlow from './components/BirthCertificateFlow';
import DeathCertificateFlow from './components/DeathCertificateFlow';
import FamilyMemberCertificateFlow from './components/FamilyMemberCertificateFlow';

// Context
import { LanguageProvider } from './context/LanguageContext';

function App() {
  const [currentPage, setCurrentPage] = useState('home');
  const [navParams, setNavParams] = useState(null);

  const handleNavigate = (page, params = null) => {
    setCurrentPage(page);
    setNavParams(params);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <LanguageProvider>
      <div className="app-root">
        {currentPage === 'home' && (
          <HomeScreen onNavigate={handleNavigate} />
        )}
      {currentPage === 'banking' && (
        <BankingScreen
          onBack={() => handleNavigate('home')}
          onHome={() => handleNavigate('home')}
          onNavigate={handleNavigate}
        />
      )}
      {currentPage === 'schemes' && (
        <SchemesScreen
          onBack={() => handleNavigate('home')}
          onHome={() => handleNavigate('home')}
          onNavigate={handleNavigate}
        />
      )}
      {currentPage === 'insurance' && (
        <InsuranceScreen
          onBack={() => handleNavigate('home')}
          onHome={() => handleNavigate('home')}
          onNavigate={handleNavigate}
        />
      )}
      {currentPage === 'certificates' && (
        <CertificatesScreen
          onBack={() => handleNavigate('home')}
          onHome={() => handleNavigate('home')}
          onNavigate={handleNavigate}
        />
      )}
      {currentPage === 'scheme_search' && (
        <SchemeSearchFlow
          onBack={() => handleNavigate('schemes')}
          onHome={() => handleNavigate('home')}
          onNavigate={handleNavigate}
        />
      )}
      {currentPage === 'scheme_documents_benefits' && (
        <SchemesDocBenefitsFlow
          onBack={() => handleNavigate('schemes')}
          onHome={() => handleNavigate('home')}
          initialSchemeId={navParams?.schemeId || null}
        />
      )}
      {currentPage === 'scheme_application_problems' && (
        <SchemesAppProblemsFlow
          onBack={() => handleNavigate('schemes')}
          onHome={() => handleNavigate('home')}
        />
      )}

      {/* 6 Banking Detailed Flows */}
      {currentPage === 'banking_new_account' && (
        <NewAccountFlow
          onBack={() => handleNavigate('banking')}
          onHome={() => handleNavigate('home')}
        />
      )}
      {currentPage === 'banking_kyc' && (
        <KycFlow
          onBack={() => handleNavigate('banking')}
          onHome={() => handleNavigate('home')}
        />
      )}
      {currentPage === 'banking_atm_card' && (
        <AtmDebitCardFlow
          onBack={() => handleNavigate('banking')}
          onHome={() => handleNavigate('home')}
        />
      )}
      {currentPage === 'banking_deposit_withdrawal' && (
        <DepositWithdrawalFlow
          onBack={() => handleNavigate('banking')}
          onHome={() => handleNavigate('home')}
          onNavigate={handleNavigate}
        />
      )}
      {currentPage === 'banking_upi_phone' && (
        <UpiPhoneBankingFlow
          onBack={() => handleNavigate('banking')}
          onHome={() => handleNavigate('home')}
        />
      )}
      {currentPage === 'banking_fraud_problem' && (
        <FraudProblemsFlow
          onBack={() => handleNavigate('banking')}
          onHome={() => handleNavigate('home')}
          onNavigate={handleNavigate}
        />
      )}

      {/* 3 Insurance Detailed Flows */}
      {currentPage === 'insurance_life' && (
        <LifeInsuranceFlow
          onBack={() => handleNavigate('insurance')}
          onHome={() => handleNavigate('home')}
        />
      )}
      {currentPage === 'insurance_health' && (
        <HealthInsuranceFlow
          onBack={() => handleNavigate('insurance')}
          onHome={() => handleNavigate('home')}
        />
      )}
      {currentPage === 'insurance_crop' && (
        <CropInsuranceFlow
          onBack={() => handleNavigate('insurance')}
          onHome={() => handleNavigate('home')}
        />
      )}

      {/* 6 Certificates Detailed Flows */}
      {currentPage === 'certificate_income' && (
        <IncomeCertificateFlow
          onBack={() => handleNavigate('certificates')}
          onHome={() => handleNavigate('home')}
        />
      )}
      {currentPage === 'certificate_caste' && (
        <CasteCertificateFlow
          onBack={() => handleNavigate('certificates')}
          onHome={() => handleNavigate('home')}
        />
      )}
      {currentPage === 'certificate_residence' && (
        <ResidenceCertificateFlow
          onBack={() => handleNavigate('certificates')}
          onHome={() => handleNavigate('home')}
        />
      )}
      {currentPage === 'certificate_birth' && (
        <BirthCertificateFlow
          onBack={() => handleNavigate('certificates')}
          onHome={() => handleNavigate('home')}
        />
      )}
      {currentPage === 'certificate_death' && (
        <DeathCertificateFlow
          onBack={() => handleNavigate('certificates')}
          onHome={() => handleNavigate('home')}
        />
      )}
      {currentPage === 'certificate_family_member' && (
        <FamilyMemberCertificateFlow
          onBack={() => handleNavigate('certificates')}
          onHome={() => handleNavigate('home')}
        />
      )}
      </div>
    </LanguageProvider>
  );
}

export default App;
