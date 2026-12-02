import React, { useContext, useState, useEffect } from 'react';
import { useNavigate, useLocation, useParams } from 'react-router-dom';
import {
  LoadingWrapper, LoadingSpinnerLarge, LoadingText,
  StatePageWrapper, StateCard, StateIcon, StateTitle, StateMessage, HomeButton
} from '../../components/survey/Survey.styles.jsx';
import { useSurvey } from '../../hooks/useSurveys.js';
import { useIncompleteProfile } from '../../hooks/useIncompleteProfile';
import AuthContext, { getCsrfToken } from '../../context/AuthContext';
import SurveyForm from './SurveyForm';
import SurveyAlreadyResponded from './SurveyAlreadyResponded';
import SurveyResponseLimitReached from './SurveyResponseLimitReached';
import SurveyThankYou from './SurveyThankYou';
import { useTranslation } from '../../i18n/LanguageContext';
import { API_BASE_URL } from '../../config/apiBaseUrl';

// ─── Verificação se o usuário já respondeu ────────────────────────────────────
const checkAlreadyResponded = async (accessToken) => {
  if (!accessToken) return false;
  // Preferred: read-only status endpoint (never writes anything).
  try {
    const res = await fetch(`${API_BASE_URL}/surveys/respond/status?accessToken=${encodeURIComponent(accessToken)}`, { credentials: 'include' });
    if (res.ok) {
      const s = await res.json();
      if (s.alreadyResponded) return 'already';
      if (s.limitReached) return 'limit';
      return false;
    }
    if (res.status !== 404) return false; // 401/5xx: don't block the form on a status check
  } catch {
    return false;
  }
  // Fallback for a backend without the status endpoint yet (404): legacy probe.
  try {
    // csrfToken cookie is cross-origin and unreadable here — see the note
    // in AuthContext.jsx. Use its in-memory copy instead.
    const csrfToken = getCsrfToken();

    // Tentamos o POST com corpo vazio — o backend retorna 400 "already responded"
    // se o user já respondeu, antes de qualquer validação de payload.
    const res = await fetch(
      `${API_BASE_URL}/surveys/respond?accessToken=${accessToken}`,
      {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          ...(csrfToken ? { 'X-CSRF-Token': csrfToken } : {}),
        },
        body: JSON.stringify([]),   // array vazio — não cria resultado, só aciona a guard
      }
    );
    if (res.status === 400) {
      const data = await res.json().catch(() => ({}));
      const msg  = (data.message || '').toLowerCase();
      if (msg.includes('already responded') || msg.includes('já respondeu')) return 'already';
      if (msg.includes('response limit') || msg.includes('limit reached'))   return 'limit';
    }
    return false;
  } catch {
    return false;
  }
};

const Survey = () => {
  const { t, language } = useTranslation();
  const navigate    = useNavigate();
  const location    = useLocation();
  const { accessToken: accessTokenFromPath } = useParams();
  const { user, refreshUser } = useContext(AuthContext);
  const profileStatus = useIncompleteProfile();
  // Enova Pulse's "copiar enlace" generates /survey/<token> (path form —
  // see Enova-Pulse's handleCopyLink); /survey/respond?accessToken=...
  // (query form) is kept for any link already shared with that shape.
  // Path param wins when both are somehow present.
  const accessToken = accessTokenFromPath || new URLSearchParams(location.search).get('accessToken');

  const [hasResponded,         setHasResponded]         = useState(false);
  const [justSubmitted,        setJustSubmitted]        = useState(false);
  const [submitResult,         setSubmitResult]         = useState({});
  const [responseLimitReached, setResponseLimitReached] = useState(false);
  const [isChecking,           setIsChecking]           = useState(true);

  const { survey, loading, error } = useSurvey(accessToken);

  // Assim que o survey carregar, verifica se o usuário já respondeu
  useEffect(() => {
    if (!survey || !user || !accessToken) {
      setIsChecking(false);
      return;
    }
    let cancelled = false;
    (async () => {
      const result = await checkAlreadyResponded(accessToken);
      if (cancelled) return;
      if (result === 'already') setHasResponded(true);
      if (result === 'limit')   setResponseLimitReached(true);
      setIsChecking(false);
    })();
    return () => { cancelled = true; };
  }, [survey, user, accessToken]);

  // ── Estados de carregamento ────────────────────────────────────────────────
  if (loading || isChecking) {
    return (
      <LoadingWrapper>
        <LoadingSpinnerLarge />
        <LoadingText>{t('survey.loading')}</LoadingText>
      </LoadingWrapper>
    );
  }

  if (error) {
    return (
      <StatePageWrapper>
        <StateCard>
          <StateIcon $bg="linear-gradient(135deg,#D1453B,#D1453B)" $shadow="0 8px 24px rgba(239,68,68,0.3)">❌</StateIcon>
          <StateTitle>{t('survey.errorTitle')}</StateTitle>
          <StateMessage>{error}</StateMessage>
          <HomeButton onClick={() => window.location.reload()}>{t('survey.retry')}</HomeButton>
        </StateCard>
      </StatePageWrapper>
    );
  }

  if (!survey) {
    return (
      <StatePageWrapper>
        <StateCard>
          <StateIcon $bg="linear-gradient(135deg,#566258,#E1E8DD)" $shadow="0 8px 24px rgba(148,163,184,0.3)">🔍</StateIcon>
          <StateTitle>{t('survey.notFoundTitle')}</StateTitle>
          <StateMessage>{t('survey.notFoundMessage')}</StateMessage>
          <HomeButton onClick={() => navigate('/')}>{t('survey.goHome')}</HomeButton>
        </StateCard>
      </StatePageWrapper>
    );
  }

  if (!user) {
    return (
      <StatePageWrapper>
        <StateCard>
          <StateIcon $bg="linear-gradient(135deg,#0F9A53,#0B6B3A)" $shadow="0 8px 24px rgba(15, 154, 83,0.3)">🔐</StateIcon>
          <StateTitle>{t('survey.authRequiredTitle')}</StateTitle>
          <StateMessage>{t('survey.authRequiredMessage')}</StateMessage>
          <HomeButton onClick={() => navigate('/login')}>{t('survey.goLogin')}</HomeButton>
        </StateCard>
      </StatePageWrapper>
    );
  }

  // Bloqueamos antes de dejar pasar a alguien con el perfil demográfico
  // incompleto (género, teléfono) — de lo contrario, esas encuestas quedan
  // registradas sin esos datos y los porcentajes por género en los
  // resultados dejan de sumar 100%.
  if (profileStatus.needsBasicInfo) {
    return (
      <StatePageWrapper>
        <StateCard>
          <StateIcon $bg="linear-gradient(135deg,#0F9A53,#0B6B3A)" $shadow="0 8px 24px rgba(15, 154, 83,0.3)">📝</StateIcon>
          <StateTitle>{t('survey.profileRequiredTitle')}</StateTitle>
          <StateMessage>{t('survey.profileRequiredMessage')}</StateMessage>
          <HomeButton onClick={() => navigate('/profile')}>{t('survey.goProfile')}</HomeButton>
        </StateCard>
      </StatePageWrapper>
    );
  }

  if (responseLimitReached) return <SurveyResponseLimitReached />;
  // justSubmitted (acabas de enviar) tiene que evaluarse antes que hasResponded
  // (ya habías enviado en otra visita) — de lo contrario, la respuesta exitosa
  // de ahora mismo caería en la página equivocada ("ya participaste" en vez
  // de "gracias por participar").
  if (justSubmitted)        return <SurveyThankYou reward={submitResult?.reward} paymentPending={submitResult?.paymentPending} />;
  if (hasResponded)         return <SurveyAlreadyResponded />;

  const now            = new Date();
  const expirationTime = new Date(survey.expirationTime);
  if (now > expirationTime) {
    return (
      <StatePageWrapper>
        <StateCard>
          <StateIcon $bg="linear-gradient(135deg,#B8860B,#B8860B)" $shadow="0 8px 24px rgba(245,158,11,0.3)">⏰</StateIcon>
          <StateTitle>{t('survey.expiredTitle')}</StateTitle>
          <StateMessage>
            {t('survey.expiredMessage', {
              date: expirationTime.toLocaleDateString(language === 'pt-BR' ? 'pt-BR' : 'es-ES', { day: 'numeric', month: 'long', year: 'numeric' }),
            })}
          </StateMessage>
          <HomeButton onClick={() => navigate('/')}>{t('survey.goHome')}</HomeButton>
        </StateCard>
      </StatePageWrapper>
    );
  }

  return (
    <SurveyForm
      survey={survey}
      accessToken={accessToken}
      userId={user.userId}
      onResponseSuccess={(result) => {
        setSubmitResult(result || {});
        setJustSubmitted(true);
        // The reward just landed in the wallet server-side — refresh so the
        // badge in the navbar shows the new balance without a page reload.
        refreshUser().catch(() => {});
      }}
      onResponseError={(err) => {
        const msg = typeof err === 'string' ? err : err?.message || '';
        if (msg.includes('already responded') || msg.includes('ALREADY_RESPONDED')) {
          setHasResponded(true);
        } else if (msg.includes('response limit') || msg.includes('limit')) {
          setResponseLimitReached(true);
        }
      }}
    />
  );
};

export default Survey;
