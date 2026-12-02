import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { FiCheckCircle, FiClock, FiArrowRight, FiMail } from 'react-icons/fi';
import {
  ModalOverlay,
  ModalContent,
  ModalTitle,
  ModalButton,
  CountdownText,
  IconWrapper,
  InfoCard
} from './SuccessModal.styles';
import { useTranslation } from '../../../i18n/LanguageContext';

// requiresConfirmation comes from the backend's /auth/register response:
// true only when a confirmation email was actually sent. The copy must
// follow it — telling users "no email needed" while login requires one
// would lock them out.
const SuccessModal = ({ onClose, requiresConfirmation = false, email = '' }) => {
  const { t } = useTranslation();
  const k = requiresConfirmation ? 'successModal.confirm' : 'successModal';
  const [showButton, setShowButton] = useState(false);
  // In confirmation mode the important info (check your inbox) is already on
  // screen; a 10s forced wait just made people think it froze.
  const [countdown, setCountdown] = useState(requiresConfirmation ? 3 : 10);

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev > 1) return prev - 1;
        clearInterval(timer);
        setShowButton(true);
        return 0;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  return (
    <ModalOverlay
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <ModalContent
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 20, opacity: 0 }}
        transition={{ type: 'spring', damping: 20 }}
      >
        <IconWrapper
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2 }}
        >
          {/* Ícono de correo (FiMail) comentado junto con el flujo de
              confirmación por email — ver nota en es.js/pt-BR.js. */}
          {requiresConfirmation ? <FiMail size={40} /> : <FiCheckCircle size={40} />}
        </IconWrapper>

        <ModalTitle>{t(`${k}.title`)}</ModalTitle>

        <p style={{ color: '#566258', marginBottom: '1rem' }}>
          {t(`${k}.subtitle`)}
          {requiresConfirmation && email && (
            <>
              <br />
              <strong style={{ color: '#14251C', wordBreak: 'break-all' }}>{email}</strong>
            </>
          )}
        </p>

        <InfoCard
          initial={{ y: 10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          <p>
            <FiCheckCircle color="#14B67C" size={18} />
            <span>{t(`${k}.step1`)}</span>
          </p>
          <p>
            <FiCheckCircle color="#14B67C" size={18} />
            <span>{t(`${k}.step2`)}</span>
          </p>
          <p>
            <FiCheckCircle color="#14B67C" size={18} />
            <span>{t(`${k}.step3`)}</span>
          </p>
        </InfoCard>

        {!showButton ? (
          <CountdownText
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            transition={{ repeat: Infinity, repeatType: 'reverse', duration: 1 }}
          >
            <FiClock size={16} />
            {t('successModal.countdown', { seconds: countdown })}
          </CountdownText>
        ) : (
          <ModalButton
            onClick={onClose}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.98 }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            {t('successModal.continueButton')} <FiArrowRight />
          </ModalButton>
        )}

        {requiresConfirmation && (
          <motion.p
            style={{ marginTop: '1.5rem', fontSize: '0.8rem', color: '#566258', opacity: 0.7 }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.7 }}
            transition={{ delay: 0.5 }}
          >
            {t('successModal.confirm.resendHint')}
          </motion.p>
        )}
      </ModalContent>
    </ModalOverlay>
  );
};

export default SuccessModal;