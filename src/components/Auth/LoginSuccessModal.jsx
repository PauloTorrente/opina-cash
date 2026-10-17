import React, { useEffect } from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { FaWhatsapp } from 'react-icons/fa';
import { useTranslation } from '../../i18n/LanguageContext';

// How long this stays up before closing itself if nobody taps anything —
// same idea as the survey end-state screens' countdown, just shorter
// since this one has nothing the person needs to read closely.
const AUTO_CLOSE_MS = 4000;

const Overlay = styled(motion.div)`
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(10, 19, 15, 0.6);
  z-index: 998;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
`;

const Box = styled(motion.div)`
  background-color: var(--surface);
  border: 1px solid var(--line);
  padding: 2.5rem 2rem;
  border-radius: var(--r-lg);
  box-shadow: var(--shadow-lift);
  max-width: 420px;
  width: 90%;
  text-align: center;

  h3 {
    color: var(--ink);
    margin: 0.75rem 0 0.5rem;
  }

  p {
    color: var(--muted);
    margin: 0;
    line-height: 1.5;
  }
`;

const WhatsappIconWrap = styled.div`
  width: 72px;
  height: 72px;
  margin: 0 auto 0.5rem;
  border-radius: 50%;
  background: rgba(37, 211, 102, 0.12);
  display: flex;
  align-items: center;
  justify-content: center;

  svg { width: 34px; height: 34px; color: #25D366; }
`;

const ContinueButton = styled.button`
  margin-top: 1.25rem;
  padding: 0.7rem 1.6rem;
  border: none;
  border-radius: 999px;
  background: var(--brand);
  color: #fff;
  font-family: 'Archivo', sans-serif;
  font-weight: 700;
  font-size: 0.95rem;
  cursor: pointer;
  transition: background-color 0.2s ease;

  &:hover { background: var(--brand-deep); }
`;

// onClose: closes the modal — on an explicit tap, or on its own after
// AUTO_CLOSE_MS. Without either of these this used to stay on screen
// forever (no way to dismiss it), permanently blocking whatever Home
// renders after it (e.g. the Fase 2 reminder) from ever showing.
const LoginSuccessModal = ({ onClose }) => {
  const { t } = useTranslation();

  useEffect(() => {
    const timer = setTimeout(() => onClose?.(), AUTO_CLOSE_MS);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <Overlay
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      onClick={onClose}
    >
      <Box
        initial={{ scale: 0.9 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.3 }}
        onClick={(e) => e.stopPropagation()}
      >
        <WhatsappIconWrap>
          <FaWhatsapp />
        </WhatsappIconWrap>
        <h3>{t('loginSuccessModal.title')}</h3>
        <p>{t('loginSuccessModal.message')}</p>
        <ContinueButton onClick={onClose}>{t('loginSuccessModal.continueButton')}</ContinueButton>
      </Box>
    </Overlay>
  );
};

export default LoginSuccessModal;
