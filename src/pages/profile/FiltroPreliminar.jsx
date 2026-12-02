import React, { useEffect, useState, useContext, useCallback } from 'react';
import { parsePhoneNumber } from 'react-phone-number-input';
import { useNavigate } from 'react-router-dom';
import AuthContext from '../../context/AuthContext';
import styled, { keyframes, css } from 'styled-components';
import { useTranslation } from '../../i18n/LanguageContext';
import { useSurgicalProfilingStatus } from '../../hooks/useSurgicalProfilingStatus';

// Segunda sesión del onboarding, inmediatamente después de completar el
// perfil básico (ver Profile.jsx, que redirige aquí al guardar). Mismo
// look & feel que Profile.jsx (mismos tokens/animaciones) a propósito —
// para quien responde, esto es "la siguiente parte del mismo formulario",
// no una pantalla distinta. Paga su propia recompensa de una sola vez al
// completarse (ver payFiltroPreliminarCompletionReward en el backend).

// ─── Tokens (idénticos a Profile.jsx) ──────────────────────────────────────────
const C = {
  bg:       '#EEF3EA',
  card:     '#FFFFFF',
  brand:    '#14B67C',
  brandDk:  '#0B6B3A',
  text:     '#1A1A2E',
  muted:    '#8A8AA0',
  border:   '#E1E8DD',
  error:    '#D1453B',
};

const fadeUp = keyframes`
  from { opacity: 0; transform: translateY(18px); }
  to   { opacity: 1; transform: translateY(0); }
`;
const popIn = keyframes`
  0%   { opacity: 0; transform: scale(0.88); }
  65%  { transform: scale(1.04); }
  100% { opacity: 1; transform: scale(1); }
`;
const spin = keyframes`to { transform: rotate(360deg); }`;
const shimmer = keyframes`
  0%   { background-position: -300% 0; }
  100% { background-position:  300% 0; }
`;
const pulse = keyframes`
  0%, 100% { box-shadow: 0 0 0 0 ${C.brand}40; }
  50%       { box-shadow: 0 0 0 8px ${C.brand}00; }
`;

const Page = styled.div`
  min-height: 100vh;
  background: ${C.bg};
  padding-bottom: 100px;
`;

const Hero = styled.div`
  background: linear-gradient(150deg, #14B67C 0%, #0B6B3A 55%, #0B6B3A 100%);
  padding: 48px 20px 64px;
  position: relative;
  overflow: hidden;

  &::after {
    content: '';
    position: absolute;
    bottom: -2px; left: 0; right: 0;
    height: 32px;
    background: ${C.bg};
    border-radius: 32px 32px 0 0;
  }
`;

const HeroEmoji = styled.div`
  font-size: 2.2rem;
  text-align: center;
  margin-bottom: 8px;
`;

const HeroName = styled.h1`
  color: #fff;
  font-size: 1.4rem;
  font-weight: 800;
  text-align: center;
  margin: 0 0 4px;
  letter-spacing: -0.02em;
`;

const HeroSub = styled.p`
  color: rgba(255,255,255,0.75);
  font-size: 0.88rem;
  text-align: center;
  margin: 0;
  padding: 0 20px;
`;

const ProgressPillWrap = styled.div`
  padding: 0 16px;
  margin-top: -20px;
  margin-bottom: 8px;
  position: relative;
  z-index: 2;
  animation: ${fadeUp} 0.4s ease-out 0.1s both;
`;

const ProgressCard = styled.div`
  background: ${C.card};
  border-radius: 16px;
  padding: 16px 20px;
  box-shadow: 0 4px 20px rgba(42,157,143,0.12), 0 1px 4px rgba(0,0,0,0.06);
  display: flex;
  align-items: center;
  gap: 14px;
`;

const ProgressTrack = styled.div`
  flex: 1;
  height: 8px;
  background: #E1E8DD;
  border-radius: 4px;
  overflow: hidden;
`;

const ProgressFill = styled.div`
  height: 100%;
  width: ${({ $pct }) => $pct}%;
  background: ${({ $pct }) =>
    $pct === 100
      ? `linear-gradient(90deg, ${C.brand}, #3DBE82)`
      : `linear-gradient(90deg, ${C.brand}, #52C7BB)`};
  border-radius: 4px;
  transition: width 0.6s cubic-bezier(0.34, 1.56, 0.64, 1);
`;

const ProgressPct = styled.span`
  font-size: 0.88rem;
  font-weight: 800;
  color: ${({ $done }) => $done ? C.brand : C.muted};
  min-width: 38px;
  text-align: right;
`;

const ProgressMsg = styled.span`
  font-size: 0.78rem;
  color: ${C.muted};
  font-weight: 500;
`;

const FormArea = styled.div`
  padding: 8px 16px 0;
  display: flex;
  flex-direction: column;
  gap: 0;
  animation: ${fadeUp} 0.4s ease-out 0.15s both;
`;

const SectionTitle = styled.div`
  font-size: 0.7rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: ${C.muted};
  padding: 20px 4px 8px;
`;

const FieldCard = styled.div`
  background: ${C.card};
  border-radius: 14px;
  margin-bottom: 10px;
  overflow: hidden;
  box-shadow: 0 1px 3px rgba(0,0,0,0.05), 0 2px 8px rgba(0,0,0,0.04);
  border: 1.5px solid ${({ $error }) => $error ? C.error + '60' : 'transparent'};
  transition: border-color 0.2s;
`;

const FieldInner = styled.div`
  padding: 14px 16px 12px;
`;

const FieldLabel = styled.label`
  display: block;
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: ${({ $error }) => $error ? C.error : C.muted};
  margin-bottom: 6px;
`;

const FieldInput = styled.input`
  width: 100%;
  box-sizing: border-box;
  border: none;
  background: transparent;
  font-size: 1rem;
  font-family: inherit;
  color: ${C.text};
  padding: 0;
  outline: none;
  -webkit-appearance: none;
  appearance: none;

  &::placeholder { color: #E1E8DD; }
  &[type="number"] { -moz-appearance: textfield; }
  &[type="number"]::-webkit-inner-spin-button,
  &[type="number"]::-webkit-outer-spin-button { -webkit-appearance: none; }

  @media (max-width: 480px) { font-size: 16px; }
`;

const FieldSelect = styled.select`
  width: 100%;
  box-sizing: border-box;
  border: none;
  background: transparent;
  font-size: 1rem;
  font-family: inherit;
  color: ${({ value }) => !value ? '#E1E8DD' : C.text};
  padding: 0;
  outline: none;
  -webkit-appearance: none;
  appearance: none;
  cursor: pointer;

  option { color: ${C.text}; }
  option[value=""] { color: #E1E8DD; }

  @media (max-width: 480px) { font-size: 16px; }
`;

const SelectArrow = styled.div`
  position: relative;
  &::after {
    content: '';
    position: absolute;
    right: 0;
    top: 50%;
    transform: translateY(-50%);
    width: 0; height: 0;
    border-left: 5px solid transparent;
    border-right: 5px solid transparent;
    border-top: 6px solid ${C.muted};
    pointer-events: none;
  }
`;

const FieldError = styled.div`
  font-size: 0.72rem;
  color: ${C.error};
  padding: 4px 16px 10px;
  font-weight: 500;
`;

const SubmitWrap = styled.div`
  padding: 0 16px;
  margin-top: 8px;
  animation: ${fadeUp} 0.4s ease-out 0.25s both;
`;

const SubmitBtn = styled.button`
  width: 100%;
  padding: 17px;
  background: ${({ $valid }) =>
    $valid
      ? `linear-gradient(135deg, ${C.brand} 0%, #0B6B3A 100%)`
      : '#E1E8DD'};
  color: ${({ $valid }) => $valid ? '#fff' : '#566258'};
  border: none;
  border-radius: 16px;
  font-size: 1rem;
  font-weight: 800;
  letter-spacing: 0.01em;
  cursor: ${({ $valid }) => $valid ? 'pointer' : 'not-allowed'};
  transition: all 0.2s;
  box-shadow: ${({ $valid }) => $valid ? `0 6px 24px ${C.brand}40` : 'none'};
  -webkit-tap-highlight-color: transparent;
  touch-action: manipulation;
  animation: ${({ $valid }) => $valid ? css`${pulse} 2s ease-in-out infinite` : 'none'};

  &:active:not(:disabled) { transform: scale(0.98); }
`;

const Spinner = styled.span`
  width: 18px; height: 18px;
  border: 2.5px solid rgba(255,255,255,0.35);
  border-top-color: #fff;
  border-radius: 50%;
  display: inline-block;
  animation: ${spin} 0.7s linear infinite;
  margin-right: 8px;
  vertical-align: middle;
`;

const Overlay = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.45);
  display: flex;
  align-items: flex-end;
  justify-content: center;
  z-index: 9999;
  backdrop-filter: blur(4px);

  @media (min-width: 480px) { align-items: center; }
`;

const ModalCard = styled.div`
  background: ${C.card};
  border-radius: 24px 24px 0 0;
  padding: 36px 28px calc(36px + env(safe-area-inset-bottom, 0px));
  width: 100%;
  text-align: center;
  animation: ${popIn} 0.35s ease-out;

  @media (min-width: 480px) {
    border-radius: 24px;
    max-width: 380px;
    padding: 40px 32px;
  }
`;

const ModalEmoji = styled.div`
  font-size: 3rem;
  margin-bottom: 16px;
`;

const ModalTitle = styled.h2`
  font-size: 1.45rem;
  font-weight: 800;
  color: ${C.text};
  margin: 0 0 10px;
  letter-spacing: -0.02em;
`;

const ModalText = styled.p`
  font-size: 0.92rem;
  color: ${C.muted};
  line-height: 1.6;
  margin: 0 0 28px;
`;

const ModalSecondaryBtn = styled.button`
  width: 100%;
  margin-top: 10px;
  padding: 12px;
  background: transparent;
  color: ${C.textSub || '#566258'};
  border: none;
  font-size: 0.95rem;
  cursor: pointer;
`;

const ModalBtn = styled.button`
  width: 100%;
  padding: 15px;
  background: linear-gradient(135deg, ${C.brand} 0%, #0B6B3A 100%);
  color: #fff;
  border: none;
  border-radius: 14px;
  font-size: 1rem;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 4px 16px ${C.brand}40;
  -webkit-tap-highlight-color: transparent;
  &:active { transform: scale(0.98); }
`;

const SkeletonBase = styled.div`
  background: linear-gradient(90deg, #E1E8DD 25%, #EEF3EA 50%, #E1E8DD 75%);
  background-size: 300% 100%;
  animation: ${shimmer} 1.4s infinite;
  border-radius: 10px;
`;

const SkeletonHero = styled(SkeletonBase)`
  height: 160px;
  border-radius: 0;
  margin-bottom: 8px;
`;

const SkeletonCard = styled(SkeletonBase)`
  height: 64px;
  border-radius: 14px;
  margin-bottom: 10px;
`;

// educationCode: 1-5, mismo código que usa el resto de la plataforma
// (config/graffarQuestionMap.js#EDUCACION_CODES en el backend) — un sólo
// mapeo compartido en vez de inventar otro para este formulario.
// Profile-page education values that map unambiguously to a code above.
// ("Secundaria" doesn't say complete/incomplete, so it isn't guessed.)
const EDUCATION_FROM_PROFILE = { Universidad: '1', Posgrado: '1', Primaria: '4' };

const countryFromPhone = (phone, language) => {
  try {
    const parsed = phone ? parsePhoneNumber(phone) : null;
    if (!parsed?.country) return '';
    const names = new Intl.DisplayNames([language === 'pt-BR' ? 'pt-BR' : 'es'], { type: 'region' });
    return names.of(parsed.country) || '';
  } catch {
    return '';
  }
};

const EDUCATION_OPTIONS = (t) => [
  { value: '',  label: t('filtroPreliminar.fields.educationPlaceholder') },
  { value: '1', label: t('filtroPreliminar.fields.educationUniversity') },
  { value: '2', label: t('filtroPreliminar.fields.educationTechnical') },
  { value: '3', label: t('filtroPreliminar.fields.educationSecondaryIncomplete') },
  { value: '4', label: t('filtroPreliminar.fields.educationPrimary') },
  { value: '5', label: t('filtroPreliminar.fields.educationNone') },
];

const getFields = (t) => [
  { name: 'country',       label: t('filtroPreliminar.fields.countryLabel'),     type: 'text',   required: true, placeholder: t('filtroPreliminar.fields.countryPlaceholder') },
  { name: 'postalCode',    label: t('filtroPreliminar.fields.postalCodeLabel'),  type: 'text',   required: true, placeholder: t('filtroPreliminar.fields.postalCodePlaceholder') },
  { name: 'birthYear',     label: t('filtroPreliminar.fields.birthYearLabel'),   type: 'number', required: true, placeholder: t('filtroPreliminar.fields.birthYearPlaceholder') },
  { name: 'educationCode', label: t('filtroPreliminar.fields.educationLabel'),   type: 'select', required: true, options: EDUCATION_OPTIONS(t) },
  { name: 'occupation',    label: t('filtroPreliminar.fields.occupationLabel'),  type: 'text',   required: true, placeholder: t('filtroPreliminar.fields.occupationPlaceholder') },
  { name: 'hasChildren',   label: t('filtroPreliminar.fields.hasChildrenLabel'), type: 'select', required: true,
    options: [
      { value: '',      label: t('filtroPreliminar.fields.selectPlaceholder') },
      { value: 'true',  label: t('filterPanel.yes') },
      { value: 'false', label: t('filterPanel.no') },
    ]},
];

const validate = (form, fields, t) => {
  const errors = {};
  fields.forEach(({ name, required }) => {
    if (!required) return;
    const v = form[name];
    if (v === undefined || v === null || (typeof v === 'string' && !v.trim())) errors[name] = t('profile.requiredField');
  });
  return errors;
};

const progressPct = (form, fields) => {
  const filled = fields.filter(({ name }) => {
    const v = form[name];
    return v !== undefined && v !== null && (typeof v !== 'string' || v.trim());
  }).length;
  return Math.round((filled / fields.length) * 100);
};

export default function FiltroPreliminar() {
  const { t, language } = useTranslation();
  const FIELDS = getFields(t);
  const { authFetch, refreshUser } = useContext(AuthContext);
  const navigate = useNavigate();

  const [form,      setForm]      = useState(null);
  const [errors,    setErrors]    = useState({});
  const [touched,   setTouched]   = useState({});
  const [saving,    setSaving]    = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [rewardWon, setRewardWon] = useState(0);
  // Se consulta recién cuando el modal de "guardado" va a mostrarse —
  // justo el momento en que Fase 3 (Perfilación Quirúrgica) pasa a ser
  // relevante, porque Fase 2 (esta misma pantalla) se acaba de completar.
  const { needsSurgicalProfiling, surveyAccessToken } = useSurgicalProfilingStatus(showModal);

  useEffect(() => {
    async function load() {
      try {
        const res = await authFetch('/users/me');
        const d = res.data;
        // Don't make people answer twice what they just told us on the
        // profile page (found in the end-to-end run): country from the phone
        // number, birth year from the age, education when it maps 1:1.
        setForm({
          country: d.country || countryFromPhone(d.phone_number, language),
          postalCode: d.postalCode || '',
          birthYear: d.birthYear || (Number(d.age) > 0 ? String(new Date().getFullYear() - Number(d.age)) : ''),
          educationCode: d.educationCode ? String(d.educationCode) : (EDUCATION_FROM_PROFILE[d.educationLevel] || ''),
          occupation: d.occupation || '',
          hasChildren: d.hasChildren === true ? 'true' : d.hasChildren === false ? 'false' : '',
        });
      } catch (e) {
        console.error('Error loading Filtro Preliminar:', e);
      }
    }
    load();
  }, [authFetch]);

  useEffect(() => {
    if (form) setErrors(validate(form, FIELDS, t));
  }, [form]);

  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
    setTouched(prev => ({ ...prev, [name]: true }));
  }, []);

  const handleSubmit = async () => {
    setTouched(Object.fromEntries(FIELDS.map(f => [f.name, true])));

    const currentErrors = validate(form, FIELDS, t);
    if (Object.keys(currentErrors).length > 0) {
      const first = Object.keys(currentErrors)[0];
      document.getElementById(`field-${first}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    setSaving(true);
    setSaveError('');
    try {
      const payload = {
        country: form.country,
        postalCode: form.postalCode,
        birthYear: parseInt(form.birthYear, 10) || null,
        educationCode: parseInt(form.educationCode, 10) || null,
        occupation: form.occupation,
        hasChildren: form.hasChildren === 'true',
      };
      const res = await authFetch('/users/me', { method: 'PATCH', data: payload });
      setRewardWon(res.data?.filtroPreliminarRewardJustPaid || 0);
      await refreshUser().catch(() => {});
      setShowModal(true);
    } catch (e) {
      console.error('Error saving Filtro Preliminar:', e);
      setSaveError(t('profile.saveError'));
    } finally {
      setSaving(false);
    }
  };

  if (!form) return (
    <Page>
      <SkeletonHero />
      <div style={{ padding: '0 16px' }}>
        {[...Array(4)].map((_, i) => <SkeletonCard key={i} style={{ animationDelay: `${i * 0.07}s` }} />)}
      </div>
    </Page>
  );

  const pct = progressPct(form, FIELDS);
  const isValid = Object.keys(validate(form, FIELDS, t)).length === 0;

  const pctMsg = pct === 100 ? t('profile.pctMsgComplete')
    : pct > 60 ? t('profile.pctMsgAlmost')
    : t('profile.pctMsgStart');

  const renderField = (field) => {
    const { name, label, type, options, placeholder, required } = field;
    const hasErr = touched[name] && errors[name];
    const value = form[name] ?? '';

    return (
      <FieldCard key={name} $error={hasErr} id={`field-${name}`}>
        <FieldInner>
          <FieldLabel htmlFor={name} $error={hasErr}>
            {label}{required && ' *'}
          </FieldLabel>

          {type === 'select' ? (
            <SelectArrow>
              <FieldSelect id={name} name={name} value={value} onChange={handleChange}>
                {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </FieldSelect>
            </SelectArrow>
          ) : (
            <FieldInput
              id={name}
              name={name}
              type={type}
              value={value}
              placeholder={placeholder}
              onChange={handleChange}
            />
          )}
        </FieldInner>
        {hasErr && <FieldError>{errors[name]}</FieldError>}
      </FieldCard>
    );
  };

  return (
    <Page>
      <Hero>
        <HeroEmoji>🌎</HeroEmoji>
        <HeroName>{t('filtroPreliminar.heroTitle')}</HeroName>
        <HeroSub>{t('filtroPreliminar.heroSub')}</HeroSub>
      </Hero>

      <ProgressPillWrap>
        <ProgressCard>
          <ProgressMsg>{pctMsg}</ProgressMsg>
          <ProgressTrack><ProgressFill $pct={pct} /></ProgressTrack>
          <ProgressPct $done={pct === 100}>{pct}%</ProgressPct>
        </ProgressCard>
      </ProgressPillWrap>

      <FormArea>
        <SectionTitle>{t('filtroPreliminar.sectionTitle')}</SectionTitle>
        {FIELDS.map(renderField)}
      </FormArea>

      <SubmitWrap>
        {saveError && (
          <p style={{ color: C.error, fontSize: '0.85rem', textAlign: 'center', marginBottom: 12 }}>
            {saveError}
          </p>
        )}
        <SubmitBtn $valid={isValid && !saving} onClick={handleSubmit} disabled={saving}>
          {saving ? <><Spinner />{t('profile.savingButton')}</> : isValid ? t('profile.saveButton') : t('profile.incompleteButton')}
        </SubmitBtn>
      </SubmitWrap>

      {showModal && (() => {
        const offersSurgical = needsSurgicalProfiling && surveyAccessToken;
        return (
        <Overlay>
          <ModalCard>
            <ModalEmoji>🎉</ModalEmoji>
            <ModalTitle>{t('filtroPreliminar.modalTitle')}</ModalTitle>
            <ModalText>
              {rewardWon > 0
                ? t('filtroPreliminar.modalTextPaid', { amount: rewardWon.toFixed(2) })
                : t('filtroPreliminar.modalTextSaved')}
              {offersSurgical && ` ${t('filtroPreliminar.modalTextSurgicalAppend')}`}
            </ModalText>
            <ModalBtn onClick={() => {
              setShowModal(false);
              navigate(offersSurgical ? `/survey/${surveyAccessToken}` : '/');
            }}>
              {offersSurgical ? t('profile.modalButtonSurgical') : t('profile.modalButton')}
            </ModalBtn>
            {/* The next survey is optional — give a clear way out. */}
            {offersSurgical && (
              <ModalSecondaryBtn onClick={() => { setShowModal(false); navigate('/'); }}>
                {t('filtroPreliminar.modalButtonLater')}
              </ModalSecondaryBtn>
            )}
          </ModalCard>
        </Overlay>
        );
      })()}
    </Page>
  );
}
