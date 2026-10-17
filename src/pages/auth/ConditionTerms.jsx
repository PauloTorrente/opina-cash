import React, { useState } from 'react';
import styled from 'styled-components';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from '../../i18n/LanguageContext';

const TermsContainer = styled.div`
  width: 90%;
  max-width: 600px;
  margin: 0 auto;
  padding: 1.5rem;
  background-color: var(--surface);
  border: 1px solid var(--line);
  border-radius: var(--r);
  box-shadow: var(--shadow);
  font-family: 'Manrope', sans-serif;

  @media (max-width: 480px) {
    padding: 1rem;
  }
`;

const Title = styled.h2`
  text-align: center;
  color: var(--brand-deep);
  margin-bottom: 1rem;
  font-size: 1.5rem;
`;

const TermsContent = styled.div`
  max-height: 60vh;
  overflow-y: auto;
  padding-right: 10px;
  margin-bottom: 1.5rem;

  /* Scrollbar styling */
  &::-webkit-scrollbar {
    width: 6px;
  }
  
  &::-webkit-scrollbar-track {
    background: var(--line);
    border-radius: 10px;
  }

  &::-webkit-scrollbar-thumb {
    background: var(--brand-light);
    border-radius: 10px;
  }
`;

const TermsText = styled.p`
  font-size: 0.95rem;
  color: var(--ink);
  margin-bottom: 1rem;
  line-height: 1.6;
  text-align: justify;

  @media (max-width: 480px) {
    font-size: 0.85rem;
  }
`;

const Highlight = styled.span`
  background-color: var(--surface-2);
  color: var(--brand-deep);
  padding: 2px 4px;
  border-radius: 3px;
  font-weight: 700;
`;

const ButtonContainer = styled.div`
  display: flex;
  justify-content: space-between;
  margin-top: 1rem;
  gap: 1rem;

  @media (max-width: 480px) {
    flex-direction: column;
  }
`;

const Button = styled.button`
  flex: 1;
  padding: 0.9rem;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  text-align: center;
  transition: all 0.2s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1);
  }

  @media (max-width: 480px) {
    width: 100%;
  }
`;

const AcceptButton = styled(Button)`
  background-color: var(--brand);
  color: white;
  font-family: 'Archivo', sans-serif;
  font-weight: 700;

  &:hover {
    background-color: var(--brand-deep);
  }
`;

const DeclineButton = styled(Button)`
  background-color: var(--surface-2);
  color: var(--muted);
  border: 1px solid var(--line);
  font-weight: 700;

  &:hover {
    background-color: var(--line);
  }
`;

const ConditionTerms = () => {
  const { t } = useTranslation();
  const [accepted, setAccepted] = useState(false);
  const navigate = useNavigate();

  const handleAccept = () => {
    setAccepted(true);
    navigate('/register');
  };

  const handleDecline = () => {
    alert(t('terms.declineAlert'));
  };

  return (
    <TermsContainer>
      <Title>{t('terms.title')}</Title>

      <TermsContent>
        <TermsText>
          <strong>{t('terms.agreementLabel')}</strong> {t('terms.intro')}
          <br /><br />

          <strong>{t('terms.section1.heading')}</strong>
          <br />
          {t('terms.section1.p1')}
          <br />
          {t('terms.section1.p2')}
          <br /><br />

          <strong>{t('terms.section2.heading')}</strong>
          <br />
          {t('terms.section2.p1')}
          <br />
          {t('terms.section2.p2')}
          <br /><br />

          <strong>{t('terms.section3.heading')}</strong>
          <br />
          {t('terms.section3.p1')}
          <br />
          {t('terms.section3.p2Before')}<Highlight>{t('terms.section3.p2Highlight1')}</Highlight>{t('terms.section3.p2Middle')}<Highlight>{t('terms.section3.p2Highlight2')}</Highlight>{t('terms.section3.p2After')}
        </TermsText>
      </TermsContent>

      <ButtonContainer>
        <DeclineButton onClick={handleDecline}>
          {t('terms.decline')}
        </DeclineButton>
        <AcceptButton onClick={handleAccept}>
          {t('terms.accept')}
        </AcceptButton>
      </ButtonContainer>
    </TermsContainer>
  );
};

export default ConditionTerms;
