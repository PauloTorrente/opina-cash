import React, { useEffect, useState, useContext, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthContext from '../../context/AuthContext';
import styled, { keyframes, css } from 'styled-components';
import SafePhoneInput, { isPhoneValid } from '../../components/common/SafePhoneInput';
import { useTranslation } from '../../i18n/LanguageContext';
import { hasCompletedFiltroPreliminar } from '../../utils/profileCompletion';
import { useSurgicalProfilingStatus } from '../../hooks/useSurgicalProfilingStatus';

// ─── Tokens ───────────────────────────────────────────────────────────────────
const C = {
  bg:       '#EEF3EA',
  card:     '#FFFFFF',
  brand:    '#14B67C',
  brandDk:  '#0B6B3A',
  accent:   '#E76F51',
  text:     '#1A1A2E',
  textMid:  '#3D3D5C',
  muted:    '#8A8AA0',
  border:   '#E1E8DD',
  error:    '#D1453B',
  success:  '#14B67C',
  inputBg:  '#EEF3EA',
};

// ─── Animations ───────────────────────────────────────────────────────────────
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

// ─── Layout ───────────────────────────────────────────────────────────────────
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
  &::before {
    content: '';
    position: absolute;
    top: -60px; right: -40px;
    width: 200px; height: 200px;
    border-radius: 50%;
    background: rgba(255,255,255,0.06);
  }
`;

const AvatarWrap = styled.div`
  position: relative;
  width: 80px;
  height: 80px;
  margin: 0 auto 16px;
`;

const Avatar = styled.div`
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: rgba(255,255,255,0.2);
  border: 3px solid rgba(255,255,255,0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2.2rem;
  backdrop-filter: blur(4px);
`;

const HeroName = styled.h1`
  color: #fff;
  font-size: 1.5rem;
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
`;

// ─── Progress pill ────────────────────────────────────────────────────────────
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
  position: relative;
  &::after {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent);
    background-size: 300% 100%;
    animation: ${shimmer} 2s infinite;
    display: ${({ $pct }) => $pct > 0 && $pct < 100 ? 'block' : 'none'};
  }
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

// ─── Form area ────────────────────────────────────────────────────────────────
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
  transition: color 0.2s;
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

  /* iOS no-zoom */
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

const FieldDivider = styled.div`
  height: 1px;
  background: ${C.border};
  margin: 0 16px;
`;

// Phone input override
const PhoneWrap = styled.div`
  .PhoneInput {
    display: flex;
    align-items: center;
    gap: 10px;
    background: transparent;
    border: none;
  }
  .PhoneInputCountry { display: flex; align-items: center; }
  .PhoneInputCountryIcon { width: 20px; height: 14px; border-radius: 2px; }
  /* Arrow visible so people abroad notice they can change the country. */
  .PhoneInputCountrySelectArrow { display: block; margin-left: 4px; opacity: 0.6; }
  .PhoneInputCountrySelect {
    position: absolute;
    inset: 0;
    opacity: 0;
    cursor: pointer;
  }
  .PhoneInputInput {
    flex: 1;
    border: none;
    background: transparent;
    font-size: 1rem;
    font-family: inherit;
    color: ${C.text};
    outline: none;
    &::placeholder { color: #E1E8DD; }
    @media (max-width: 480px) { font-size: 16px; }
  }
`;

// ─── Submit button ────────────────────────────────────────────────────────────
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

// ─── Success modal ────────────────────────────────────────────────────────────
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
  color: #566258;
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

// ─── Loading skeleton ─────────────────────────────────────────────────────────
const SkeletonBase = styled.div`
  background: linear-gradient(90deg, #E1E8DD 25%, #EEF3EA 50%, #E1E8DD 75%);
  background-size: 300% 100%;
  animation: ${shimmer} 1.4s infinite;
  border-radius: 10px;
`;

const SkeletonHero = styled(SkeletonBase)`
  height: 180px;
  border-radius: 0;
  margin-bottom: 8px;
`;

const SkeletonCard = styled(SkeletonBase)`
  height: 64px;
  border-radius: 14px;
  margin-bottom: 10px;
`;

// ─── Field definitions ────────────────────────────────────────────────────────
// Field labels/placeholders come from `t`, but option `value`s stay fixed —
// they're the enums stored on the backend, matching FilterPanel's approach.
const getSections = (t) => [
  {
    title: t('profile.sections.personal.title'),
    fields: [
      { name: 'firstName',  label: t('profile.sections.personal.firstNameLabel'),   type: 'text',   required: true, placeholder: t('profile.sections.personal.firstNamePlaceholder') },
      { name: 'lastName',   label: t('profile.sections.personal.lastNameLabel'),  type: 'text',   required: true, placeholder: t('profile.sections.personal.lastNamePlaceholder') },
      { name: 'gender',     label: t('profile.sections.personal.genderLabel'),      type: 'select', required: true,
        options: [
          { value: '', label: t('profile.sections.personal.genderPlaceholder') },
          { value: 'Masculino',         label: t('filterPanel.genderMale') },
          { value: 'Femenino',          label: t('filterPanel.genderFemale') },
          { value: 'Otro',              label: t('filterPanel.genderOther') },
          { value: 'Prefiero no decir', label: t('filterPanel.genderPreferNotToSay') },
        ]},
      { name: 'age', label: t('profile.sections.personal.ageLabel'), type: 'number', required: true, placeholder: t('profile.sections.personal.agePlaceholder') },
    ],
  },
  {
    title: t('profile.sections.contact.title'),
    fields: [
      { name: 'phone_number',    label: t('profile.sections.contact.phoneLabel'),           type: 'phone',  required: true },
      { name: 'city',            label: t('profile.sections.contact.cityLabel'),             type: 'text',   required: true, placeholder: t('profile.sections.contact.cityPlaceholder') },
      { name: 'residentialArea', label: t('profile.sections.contact.residentialAreaLabel'), type: 'text',   required: true, placeholder: t('profile.sections.contact.residentialAreaPlaceholder') },
    ],
  },
  {
    title: t('profile.sections.household.title'),
    fields: [
      { name: 'purchaseResponsibility',
        label: t('profile.sections.household.purchaseResponsibilityLabel'),
        type: 'select', required: true,
        options: [
          { value: '',             label: t('profile.sections.household.selectOptionPlaceholder') },
          { value: 'Sí',           label: t('filterPanel.yes') },
          { value: 'Parcialmente', label: t('filterPanel.partially') },
          { value: 'No',           label: t('filterPanel.no') },
        ]},
      { name: 'educationLevel',
        label: t('profile.sections.household.educationLevelLabel'),
        type: 'select', required: true,
        options: [
          { value: '',           label: t('profile.sections.household.educationLevelPlaceholder') },
          { value: 'Primaria',   label: t('filterPanel.educationPrimary') },
          { value: 'Secundaria', label: t('filterPanel.educationSecondary') },
          { value: 'Universidad',label: t('filterPanel.educationUniversity') },
          { value: 'Posgrado',   label: t('filterPanel.educationPostgraduate') },
          { value: 'Otro',       label: t('filterPanel.educationOther') },
        ]},
      { name: 'children',
        label: t('profile.sections.household.hasChildrenLabel'),
        type: 'select', required: true,
        options: [
          { value: '', label: t('profile.sections.household.selectOptionPlaceholder') },
          { value: 'Sí', label: t('filterPanel.yes') },
          { value: 'No', label: t('filterPanel.no') },
        ]},
    ],
  },
];

const getChildrenFields = (t) => [
  { name: 'children_count', label: t('profile.childrenSection.countLabel'),          type: 'number', placeholder: t('profile.childrenSection.countPlaceholder'),         required: true },
  { name: 'children_ages',  label: t('profile.childrenSection.agesLabel'), type: 'text', placeholder: t('profile.childrenSection.agesPlaceholder'), required: true },
];

// ─── Validation ───────────────────────────────────────────────────────────────
const validate = (form, hasChildren, sections, childrenFields, t) => {
  const errors = {};
  const allFields = sections.flatMap(s => s.fields);
  allFields.forEach(({ name, required }) => {
    if (!required) return;
    const v = form[name];
    if (!v || (typeof v === 'string' && !v.trim())) errors[name] = t('profile.requiredField');
  });
  // A number the person typed wrong would be saved and then WhatsApp
  // surveys never reach them — block it with a clear message instead.
  if (form.phone_number && !errors.phone_number && !isPhoneValid(form.phone_number)) {
    errors.phone_number = t('profile.phoneInvalid');
  }
  if (hasChildren) {
    childrenFields.forEach(({ name }) => {
      const v = form[name];
      if (!v || (typeof v === 'string' && !v.trim())) errors[name] = t('profile.requiredField');
    });
  }
  return errors;
};

const allRequired = (form, hasChildren, sections, childrenFields, t) =>
  Object.keys(validate(form, hasChildren, sections, childrenFields, t)).length === 0;

const progressPct = (form, hasChildren, sections, childrenFields) => {
  const allFields = [
    ...sections.flatMap(s => s.fields).filter(f => f.required),
    ...(hasChildren ? childrenFields : []),
  ];
  const filled = allFields.filter(({ name }) => {
    const v = form[name];
    return v && (typeof v !== 'string' || v.trim());
  }).length;
  return Math.round((filled / allFields.length) * 100);
};

// ─── Main component ───────────────────────────────────────────────────────────
export default function Profile() {
  const { t } = useTranslation();
  const SECTIONS = getSections(t);
  const CHILDREN_FIELDS = getChildrenFields(t);
  const { authFetch, user, refreshUser } = useContext(AuthContext);
  const navigate = useNavigate();

  const [form,        setForm]        = useState(null);
  const [errors,      setErrors]      = useState({});
  const [touched,     setTouched]     = useState({});
  const [saving,      setSaving]      = useState(false);
  const [showModal,   setShowModal]   = useState(false);
  // Amount actually credited by this save (from the API) — shown in the modal
  // so the person SEES they got paid, not just a number changing behind it.
  const [rewardWon,   setRewardWon]   = useState(0);
  const [saveError,   setSaveError]   = useState('');
  const [hasChildren, setHasChildren] = useState(false);
  const [needsFiltroPreliminar, setNeedsFiltroPreliminar] = useState(false);
  // Sólo se consulta una vez que el modal de "guardado" va a mostrar la
  // rama genérica (Filtro Preliminar ya completo) — si todavía falta esa,
  // ésa sigue siendo la prioridad y no hace falta esta llamada de más.
  const { needsSurgicalProfiling, surveyAccessToken } =
    useSurgicalProfilingStatus(showModal && !needsFiltroPreliminar);

  // Carrega dados do usuário
  useEffect(() => {
    async function load() {
      try {
        const res = await authFetch('/users/me');
        const d   = res.data;
        if (d.phone_number && typeof d.phone_number !== 'string') d.phone_number = '';
        if (typeof d.children_ages === 'string') d.children_ages = d.children_ages.replace(/[{}]/g, '');
        // El select usa 'Sí'/'No' pero el backend guarda hasChildren como
        // booleano — sin este mapeo el select siempre cargaba en blanco.
        d.children = d.hasChildren === true ? 'Sí' : d.hasChildren === false ? 'No' : '';
        setForm(d);
        setHasChildren(d.hasChildren === true || d.children_count > 0);
      } catch (e) {
        console.error('Error loading profile:', e);
      }
    }
    load();
  }, [authFetch]);

  // Recalcula erros sempre que form ou hasChildren mudam
  useEffect(() => {
    if (form) setErrors(validate(form, hasChildren, SECTIONS, CHILDREN_FIELDS, t));
  }, [form, hasChildren]);

  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
    setTouched(prev => ({ ...prev, [name]: true }));
    if (name === 'children') setHasChildren(value === 'Sí');
  }, []);

  const handlePhone = useCallback((value) => {
    setForm(prev => ({ ...prev, phone_number: value || '' }));
    setTouched(prev => ({ ...prev, phone_number: true }));
  }, []);

  const handleBlur = useCallback((name) => {
    setTouched(prev => ({ ...prev, [name]: true }));
  }, []);

  const handleSubmit = async () => {
    // Marca todos os campos como tocados para mostrar erros
    const allNames = [
      ...SECTIONS.flatMap(s => s.fields).map(f => f.name),
      ...(hasChildren ? CHILDREN_FIELDS.map(f => f.name) : []),
    ];
    setTouched(Object.fromEntries(allNames.map(n => [n, true])));

    const currentErrors = validate(form, hasChildren, SECTIONS, CHILDREN_FIELDS, t);
    if (Object.keys(currentErrors).length > 0) {
      // Scroll ao primeiro campo com erro
      const first = Object.keys(currentErrors)[0];
      document.getElementById(`field-${first}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    setSaving(true);
    setSaveError('');
    try {
      const payload = {
        ...form,
        phone_number:  form.phone_number || null,
        // El backend sólo reconoce el campo booleano hasChildren — "children"
        // ('Sí'/'No') es sólo el valor local de este select y nunca se
        // guardaba antes de este mapeo (bug: se perdía en cada envío).
        hasChildren:   form.children === 'Sí',
        childrenCount: hasChildren ? (parseInt(form.children_count) || null) : null,
        childrenAges:  hasChildren
          ? (form.children_ages || '').split(',').map(a => parseInt(a.trim())).filter(n => !isNaN(n))
          : [],
      };
      const res = await authFetch('/users/me', { method: 'PATCH', data: payload });
      // Sin esto, el `user` del AuthContext (lo que Home.jsx usa para
      // decidir needsBasicInfo/needsFiltroPreliminar) se quedaba con los
      // datos de ANTES de este guardado — el aviso de Fase 2 en Home
      // nunca se activaba porque seguía viendo el perfil básico como
      // incompleto aunque recién se acabara de completar aquí.
      await refreshUser().catch(() => {});
      // Sólo se manda a la Filtro Preliminar si todavía no la completó —
      // si vuelve aquí después a editar algo, no lo hacemos repetir esa
      // sesión ya cobrada.
      setNeedsFiltroPreliminar(!hasCompletedFiltroPreliminar(res.data));
      setRewardWon(Number(res.data?.basicProfileRewardJustPaid) || 0);
      setShowModal(true);
    } catch (e) {
      console.error('Error saving profile:', e);
      setSaveError(t('profile.saveError'));
    } finally {
      setSaving(false);
    }
  };

  // ── Loading ────────────────────────────────────────────────────────────────
  if (!form) return (
    <Page>
      <SkeletonHero />
      <div style={{ padding: '0 16px' }}>
        {[...Array(6)].map((_, i) => <SkeletonCard key={i} style={{ animationDelay: `${i * 0.07}s` }} />)}
      </div>
    </Page>
  );

  const pct      = progressPct(form, hasChildren, SECTIONS, CHILDREN_FIELDS);
  const isValid  = allRequired(form, hasChildren, SECTIONS, CHILDREN_FIELDS, t);
  const initials = `${form.firstName?.[0] || ''}${form.lastName?.[0] || ''}`.toUpperCase() || '👤';

  const pctMsg = pct === 100 ? t('profile.pctMsgComplete')
    : pct > 70 ? t('profile.pctMsgAlmost')
    : pct > 40 ? t('profile.pctMsgGood')
    : t('profile.pctMsgStart');

  // ── Render field ───────────────────────────────────────────────────────────
  const renderField = (field) => {
    const { name, label, type, options, placeholder, required } = field;
    const hasErr  = touched[name] && errors[name];
    const value   = form[name] ?? '';

    return (
      <FieldCard key={name} $error={hasErr} id={`field-${name}`}>
        <FieldInner>
          <FieldLabel htmlFor={name} $error={hasErr}>
            {label}{required && ' *'}
          </FieldLabel>

          {type === 'phone' ? (
            <PhoneWrap>
              <SafePhoneInput
                id={name}
                value={value}
                onChange={handlePhone}
                onBlur={() => handleBlur(name)}
                placeholder={t('profile.phonePlaceholder')}
              />
            </PhoneWrap>
          ) : type === 'select' ? (
            <SelectArrow>
              <FieldSelect
                id={name}
                name={name}
                value={value}
                onChange={handleChange}
                onBlur={() => handleBlur(name)}
              >
                {options.map(o => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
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
              onBlur={() => handleBlur(name)}
              autoComplete={name === 'firstName' ? 'given-name' : name === 'lastName' ? 'family-name' : 'off'}
            />
          )}
        </FieldInner>
        {hasErr && <FieldError>{errors[name]}</FieldError>}
      </FieldCard>
    );
  };

  return (
    <Page>
      {/* ── Hero ── */}
      <Hero>
        <AvatarWrap>
          <Avatar>{initials}</Avatar>
        </AvatarWrap>
        <HeroName>
          {form.firstName ? `${form.firstName} ${form.lastName || ''}`.trim() : t('profile.defaultName')}
        </HeroName>
        <HeroSub>
          {form.email || t('profile.defaultSub')}
        </HeroSub>
      </Hero>

      {/* ── Barra de progresso ── */}
      <ProgressPillWrap>
        <ProgressCard>
          <ProgressMsg>{pctMsg}</ProgressMsg>
          <ProgressTrack>
            <ProgressFill $pct={pct} />
          </ProgressTrack>
          <ProgressPct $done={pct === 100}>{pct}%</ProgressPct>
        </ProgressCard>
      </ProgressPillWrap>

      {/* ── Secciones ── */}
      <FormArea>
        {SECTIONS.map((section) => (
          <React.Fragment key={section.title}>
            <SectionTitle>{section.title}</SectionTitle>
            {section.fields.map(renderField)}
          </React.Fragment>
        ))}

        {/* Campos de hijos condicionales */}
        {hasChildren && (
          <>
            <SectionTitle>{t('profile.childrenSection.title')}</SectionTitle>
            {CHILDREN_FIELDS.map(renderField)}
          </>
        )}
      </FormArea>

      {/* ── Botão ── */}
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

      {/* ── Modal de sucesso ──
          Tres ramas, en orden de prioridad: Filtro Preliminar (Fase 2) si
          todavía falta, si no Perfilación Quirúrgica (Fase 3) si todavía
          falta, si no el genérico "listo, vuelve al inicio". */}
      {showModal && (() => {
        const offersSurgical = !needsFiltroPreliminar && needsSurgicalProfiling && surveyAccessToken;
        const text = needsFiltroPreliminar
          ? t('profile.modalTextNextStep')
          : offersSurgical
          ? t('profile.modalTextSurgical')
          : t('profile.modalText');
        const buttonLabel = needsFiltroPreliminar
          ? t('profile.modalButtonNextStep')
          : offersSurgical
          ? t('profile.modalButtonSurgical')
          : t('profile.modalButton');
        const target = needsFiltroPreliminar
          ? '/profile/filtro-preliminar'
          : offersSurgical
          ? `/survey/${surveyAccessToken}`
          : '/';

        return (
          <Overlay>
            <ModalCard>
              <ModalEmoji>🎉</ModalEmoji>
              <ModalTitle>{rewardWon > 0 ? t('profile.modalTitlePaid', { amount: rewardWon.toFixed(2) }) : t('profile.modalTitle')}</ModalTitle>
              <ModalText>{text}</ModalText>
              <ModalBtn onClick={() => {
                setShowModal(false);
                navigate(target);
              }}>
                {buttonLabel}
              </ModalBtn>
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
