import React, { useEffect, useState } from 'react';
import styled from 'styled-components';
import { useNavigate, useParams } from 'react-router-dom';
import { FaCheck, FaExclamation } from 'react-icons/fa';
import { useTranslation } from '../../i18n/LanguageContext';
import { API_BASE_URL } from '../../config/apiBaseUrl';

// Styled Components
const Container = styled.div`
  background: linear-gradient(135deg, var(--surface-2) 0%, var(--bg) 100%);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 24px 16px;
  box-sizing: border-box;
  font-family: 'Manrope', sans-serif;
`;

const SuccessMessage = styled.div`
  background-color: var(--surface);
  border: 1px solid var(--line);
  border-radius: var(--r-lg);
  box-shadow: var(--shadow-lift);
  padding: 2.5rem 2.5rem;
  text-align: center;
  width: 100%;
  max-width: 460px;

  @media (max-width: 480px) {
    padding: 2rem 1.5rem;
  }
`;

const IconWrap = styled.div`
  width: 72px;
  height: 72px;
  background: ${(props) => props.$success
    ? 'linear-gradient(135deg, var(--brand), var(--brand-light))'
    : 'linear-gradient(135deg, var(--danger), #E8736B)'};
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 24px;
  box-shadow: ${(props) => props.$success
    ? '0 6px 20px rgba(15, 154, 83, 0.3)'
    : '0 6px 20px rgba(209, 69, 59, 0.3)'};

  svg { color: #fff; width: 28px; height: 28px; }
`;

const Title = styled.h2`
  color: ${props => props.success ? 'var(--brand-deep)' : 'var(--danger)'};
  font-size: 1.65rem;
  letter-spacing: -0.02em;
  margin-bottom: 0.75rem;
`;

const Subtitle = styled.p`
  font-size: 1.05rem;
  color: var(--muted);
  line-height: 1.5;
  margin-bottom: 2rem;
`;

const CTAButton = styled.button`
  background: linear-gradient(135deg, var(--brand) 0%, var(--brand-light) 100%);
  color: white;
  font-family: 'Archivo', sans-serif;
  font-weight: 700;
  font-size: 1rem;
  padding: 1rem 2.2rem;
  border: none;
  border-radius: 999px;
  cursor: pointer;
  box-shadow: 0 4px 16px rgba(15, 154, 83, 0.3);
  transition: transform 0.2s ease, box-shadow 0.2s ease;

  &:hover {
    transform: translateY(-2px) scale(1.02);
    box-shadow: 0 6px 24px rgba(15, 154, 83, 0.4);
  }
`;

const RegistrationSuccess = () => {
  const { t } = useTranslation();
  const { confirmationToken } = useParams();
  const navigate = useNavigate();
  const [message, setMessage] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const confirmRegistration = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/users/confirm/${confirmationToken}`);

        if (response.ok) {
          setSuccess(true);
          setMessage(t('registrationSuccess.defaultSuccessMessage'));
        } else {
          const errorData = await response.json().catch(() => ({}));
          setSuccess(false);
          const known = errorData?.code && ['INVALID_TOKEN', 'TOKEN_EXPIRED'].includes(errorData.code);
          setMessage(known ? t(`registrationErrors.${errorData.code}`) : t('registrationSuccess.defaultErrorMessage'));
          // El payload crudo del error se queda en consola — mostrarlo en
          // pantalla a un usuario final (antes via <ErrorDetails>) no pasa
          // ninguna confianza, es un detalle de debug, no un mensaje humano.
          console.error('[RegistrationSuccess] confirmation failed:', errorData);
        }
      } catch (error) {
        setSuccess(false);
        setMessage(t('registrationSuccess.defaultCatchError'));
        console.error('[RegistrationSuccess] confirmation request failed:', error);
      }
    };

    confirmRegistration();
  }, [confirmationToken]);

  const handleLoginRedirect = () => {
    navigate('/login'); 
  };

  return (
    <Container>
      <SuccessMessage>
        <IconWrap $success={success}>
          {success ? <FaCheck /> : <FaExclamation />}
        </IconWrap>
        <Title success={success}>{success ? t('registrationSuccess.titleSuccess') : t('registrationSuccess.titleError')}</Title>
        <Subtitle>{message}</Subtitle>
        {success && <CTAButton onClick={handleLoginRedirect}>{t('registrationSuccess.loginButton')}</CTAButton>}
      </SuccessMessage>
    </Container>
  );
};

export default RegistrationSuccess;
