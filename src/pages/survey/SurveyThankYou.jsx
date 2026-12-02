import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  StatePageWrapper, StateCard, StateIcon,
  StateTitle, StateMessage, CountdownBadge, HomeButton
} from '../../components/survey/Survey.styles.jsx';
import { useTranslation } from '../../i18n/LanguageContext';

// Página mostrada logo após un envío exitoso — distinta de
// SurveyAlreadyResponded, que es para alguien que vuelve a abrir el enlace
// de una encuesta que ya había respondido en otra visita.
const SurveyThankYou = ({ reward, paymentPending }) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [seconds, setSeconds] = useState(8);

  useEffect(() => {
    if (seconds <= 0) { navigate('/'); return; }
    const timer = setTimeout(() => setSeconds(s => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [seconds, navigate]);

  return (
    <StatePageWrapper>
      <StateCard>
        <StateIcon
          $bg="linear-gradient(135deg, #14B67C 0%, #3DBE82 100%)"
          $shadow="0 8px 24px rgba(16,185,129,0.3)"
        >🎉</StateIcon>
        <StateTitle>{t('surveyForm.successTitle')}</StateTitle>
        {Number(reward) > 0 && !paymentPending && (
          <StateTitle style={{ fontSize: '1.6rem', marginTop: 4 }}>
            {t('surveyForm.successReward', { amount: Number(reward).toFixed(2) })}
          </StateTitle>
        )}
        <StateMessage>
          {paymentPending ? t('surveyForm.successPaymentPending') : t('surveyForm.successMessage')}
        </StateMessage>
        <CountdownBadge>{t('surveyAlreadyResponded.countdown', { seconds })}</CountdownBadge>
        <br />
        <HomeButton onClick={() => navigate('/')}>{t('surveyAlreadyResponded.goHomeNow')}</HomeButton>
      </StateCard>
    </StatePageWrapper>
  );
};

export default SurveyThankYou;
