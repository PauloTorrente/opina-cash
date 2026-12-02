import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Button from '../../components/common/Button/Button';
import InputField from '../../components/common/Input/InputField';
import styled from 'styled-components';
import { resetPassword as resetPasswordService } from '../../services/api';
import { useTranslation } from '../../i18n/LanguageContext';

const FormContainer = styled.div`
  width: 100%;
  max-width: 100%;
  margin: 0;
  padding: 1.5rem;
  background-color: #EEF3EA;
  min-height: 100vh;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  justify-content: center;
`;

const FormTitle = styled.h2`
  text-align: center;
  color: #0F9A53;
  margin-bottom: 1.5rem;
  font-size: 1.8rem;
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 1.2rem;
`;

const SuccessMessage = styled.p`
  color: #14B67C;
  text-align: center;
  margin-top: 1rem;
`;

const ErrorMessage = styled.p`
  color: #D1453B;
  text-align: center;
  margin-top: 1rem;
`;

const ResetPassword = () => {
  const { t } = useTranslation();
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [token, setToken] = useState('');
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    // Extraer el token de la cadena de consulta
    const queryParams = new URLSearchParams(location.search);
    const tokenParam = queryParams.get('token');
    if (tokenParam) {
      setToken(tokenParam);
    } else {
      setError(t('resetPassword.invalidToken'));
    }
  }, [location]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    if (newPassword !== confirmPassword) {
      setError(t('resetPassword.passwordMismatch'));
      setIsLoading(false);
      return;
    }

    try {
      await resetPasswordService(token, newPassword);
      // Translated message (the backend's text had a typo and was Spanish-only).
      setSuccess(t('resetPassword.successRedirect'));
      // Redirigir al login después de 3 segundos
      setTimeout(() => {
        navigate('/login');
      }, 3000);
    } catch (err) {
      if (err.status === 400 && err.code === 'WEAK_PASSWORD') setError(t('resetPassword.errors.weakPassword'));
      else if (err.status === 400) setError(t('resetPassword.errors.invalidToken'));
      else if (err.status === 429) setError(t('resetPassword.errors.tooMany'));
      else setError(t('resetPassword.genericError'));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <FormContainer>
      <FormTitle>{t('resetPassword.title')}</FormTitle>
      {success && <SuccessMessage>{success}</SuccessMessage>}
      {error && <ErrorMessage>{error}</ErrorMessage>}
      <Form onSubmit={handleSubmit}>
        <InputField
          type="password"
          name="newPassword"
          placeholder={t('resetPassword.newPasswordPlaceholder')}
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          required
        />
        <InputField
          type="password"
          name="confirmPassword"
          placeholder={t('resetPassword.confirmPasswordPlaceholder')}
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          required
        />
        <Button type="submit" disabled={isLoading || !token}>
          {isLoading ? t('resetPassword.submitLoading') : t('resetPassword.submit')}
        </Button>
      </Form>
    </FormContainer>
  );
};

export default ResetPassword;
