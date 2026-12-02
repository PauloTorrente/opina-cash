import React, { useState, useContext, useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { FaCheck } from 'react-icons/fa';
import Button from '../../components/common/Button/Button';
import Footer from '../../components/layout/Footer';
import AuthContext from '../../context/AuthContext';
import InfoReminder, { isSurgicalReminderSnoozed } from '../../components/common/InfoReminder';
import LoginSuccessModal from '../../components/Auth/LoginSuccessModal';
import { useIncompleteProfile } from '../../hooks/useIncompleteProfile';
import { useSurgicalProfilingStatus } from '../../hooks/useSurgicalProfilingStatus';
import { useTranslation } from '../../i18n/LanguageContext';
import logo from '../../assets/images/logo.png';
import {
  Container,
  Hero,
  Logo,
  Eyebrow,
  MainTitle,
  Pay,
  SubTitle,
  HeroActions,
  Chips,
  Chip,
  Section,
  SectionEyebrow,
  SectionTitle,
  Steps,
  Step,
  StepNumber,
  StepTitle,
  StepText,
  SurveyInfoSection,
  headerVariants,
  titleVariants,
} from './Home.styles';

const Home = () => {
  const { t } = useTranslation();
  // State management for user choices and UI visibility
  const [userChoice, setUserChoice] = useState(null);
  const [showStartButton, setShowStartButton] = useState(true);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  // "Cuenta reconocida" was shown on EVERY visit to the home page (this
  // state resets on each mount). Remember it per browser session instead.
  const [hasShownSuccessModal, setHasShownSuccessModal] = useState(() => {
    try { return window.sessionStorage.getItem('oc_login_modal_shown') === '1'; } catch { return false; }
  });
  const [surgicalSnoozed, setSurgicalSnoozed] = useState(() => isSurgicalReminderSnoozed());

  // Navigation and authentication hooks
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const profileStatus = useIncompleteProfile();
  // Fase 3 (Perfilación Quirúrgica) sólo se revisa una vez que Fase 1 y 2
  // ya están completas — evita una llamada de red de más mientras el
  // usuario sigue en pasos más básicos.
  const readyForSurgicalProfiling = Boolean(
    user && !profileStatus.needsBasicInfo && !profileStatus.needsFiltroPreliminar
  );
  const { needsSurgicalProfiling, surveyAccessToken } = useSurgicalProfilingStatus(readyForSurgicalProfiling);

  // Effect to show success modal when profile is complete after registration
  useEffect(() => {
    if (user && !profileStatus.needsBasicInfo && !hasShownSuccessModal) {
      setShowSuccessModal(true);
      setHasShownSuccessModal(true);
      try { window.sessionStorage.setItem('oc_login_modal_shown', '1'); } catch { /* ignore */ }
    }
  }, [user, profileStatus.needsBasicInfo, hasShownSuccessModal]);

  // Handles user choice between new/existing account
  const handleChoice = (choice) => {
    setUserChoice(choice);
    navigate(choice === 'new' ? '/register' : '/login');
  };

  // Handles click on main CTA button
  const handleStartNow = () => {
    setShowStartButton(false);
  };

  // Handles closing the success modal
  const handleCloseSuccessModal = () => {
    setShowSuccessModal(false);
  };

  return (
    <Container>
      {/* Shows profile completion reminder if needed, but not when success modal is shown.
          Fase 1 (datos básicos) takes priority; once that's done, Fase 2
          (Filtro Preliminar), and once THAT's done, Fase 3 (Perfilación
          Quirúrgica / Graffar) — each one gets its own reminder instead
          of going silent once the simpler ones are out of the way. */}
      {user && profileStatus.needsBasicInfo && !showSuccessModal && (
        <InfoReminder variant="basic" missingFields={profileStatus.missingFieldsCount} />
      )}
      {user && profileStatus.needsFiltroPreliminar && !showSuccessModal && (
        <InfoReminder variant="filtroPreliminar" />
      )}
      {readyForSurgicalProfiling && needsSurgicalProfiling && !showSuccessModal && !surgicalSnoozed && (
        <InfoReminder
          variant="surgicalProfiling"
          surveyAccessToken={surveyAccessToken}
          onDismiss={() => setSurgicalSnoozed(true)}
        />
      )}

      {/* Animation wrapper for success modal - has priority over InfoReminder */}
      <AnimatePresence>
        {showSuccessModal && (
          <LoginSuccessModal onClose={handleCloseSuccessModal} />
        )}
      </AnimatePresence>

      <Hero variants={headerVariants} initial="hidden" animate="visible">
        <Logo src={logo} alt={t('home.logoAlt')} />
        <Eyebrow>{t('home.eyebrow')}</Eyebrow>

        <MainTitle
          variants={titleVariants}
          initial="hidden"
          animate="visible"
        >
          {t('home.titleLine1')}<br />
          <Pay>{t('home.titleLine2')}</Pay>
        </MainTitle>

        <SubTitle>{t('home.subtitle')}</SubTitle>

        {/* "Quiero registrarme" made no sense to someone already logged in. */}
        {showStartButton && !user && (
          <HeroActions>
            <Button
              onClick={handleStartNow}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              aria-label={t('home.startButtonAria')}
            >
              {t('home.startButton')}
            </Button>
          </HeroActions>
        )}

        <Chips>
          <Chip><FaCheck size={11} />{t('home.chipFree')}</Chip>
          <Chip><FaCheck size={11} />{t('home.chipFast')}</Chip>
          <Chip><FaCheck size={11} />{t('home.chipSafe')}</Chip>
        </Chips>
      </Hero>

      {/* Account type selection - shown after clicking main CTA */}
      {userChoice === null && !showStartButton && (
        <SurveyInfoSection>
          <p>{t('home.chooseQuestion')}</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0.5rem', marginTop: '1rem' }}>
            <Button
              onClick={() => handleChoice('new')}
              aria-label={t('home.newUserAria')}
            >
              {t('home.newUser')}
            </Button>
            {/* Ghost/secondary style — "ya tengo cuenta" isn't the primary
                action here, so it doesn't compete with the orange CTA. */}
            <Button
              onClick={() => handleChoice('existing')}
              aria-label={t('home.existingUserAria')}
              style={{
                background: 'transparent',
                color: 'var(--ink)',
                border: '1.5px solid var(--line)',
                boxShadow: 'none',
              }}
            >
              {t('home.existingUser')}
            </Button>
          </div>
        </SurveyInfoSection>
      )}

      <Section>
        <SectionEyebrow>{t('home.stepsEyebrow')}</SectionEyebrow>
        <SectionTitle>{t('home.stepsTitle')}</SectionTitle>
        <Steps>
          <Step>
            <StepNumber>1</StepNumber>
            <StepTitle>{t('home.step1Title')}</StepTitle>
            <StepText>{t('home.step1Text')}</StepText>
          </Step>
          <Step>
            <StepNumber>2</StepNumber>
            <StepTitle>{t('home.step2Title')}</StepTitle>
            <StepText>{t('home.step2Text')}</StepText>
          </Step>
          <Step>
            <StepNumber>3</StepNumber>
            <StepTitle>{t('home.step3Title')}</StepTitle>
            <StepText>{t('home.step3Text')}</StepText>
          </Step>
        </Steps>
      </Section>

      <Section style={{ marginTop: '0.5rem' }}>
        <p style={{ fontSize: '0.95rem', lineHeight: '1.6', color: 'var(--muted)', textAlign: 'center' }}>
          {t('home.surveyInfo')}
        </p>
      </Section>

      <Footer />
    </Container>
  );
};

export default Home;
