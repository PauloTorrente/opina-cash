import axios from 'axios';
import { API_BASE_URL } from '../config/apiBaseUrl';

// `t` is the translation function from useTranslation() — this is a plain
// function (not a component/hook), so the caller must pass it in explicitly.
export const handleRegisterSubmit = async (formData, setErrors, setShowSuccessModal, t, acceptedTerms) => {
  try {
    // Check if passwords match
    if (formData.password !== formData.confirmPassword) {
      setErrors([t('register.submitErrors.passwordMismatch')]); // Show error if passwords don't match
      return;
    }

    // Send POST request to register the user
    // consentAccepted was never sent here — Register.jsx already blocks
    // submit client-side when the terms checkbox is unchecked, but once
    // past that check this call left the field out entirely, so the
    // backend's own consent check (auth.registration.service.js) rejected
    // every registration regardless of the checkbox, every time.
    const response = await axios.post(`${API_BASE_URL}/auth/register`, {
      email: (formData.email || '').trim().toLowerCase(),
      password: formData.password,
      firstName: formData.firstName,
      lastName: formData.lastName,
      role: "user", // Default role is user
      consentAccepted: acceptedTerms === true,
      consentVersion: 'v1',
    });
    // 'confirm' → modal tells the user to check their inbox; true → account
    // is already active. Follows what the backend actually did.
    setShowSuccessModal(response.data?.requiresConfirmation ? 'confirm' : true);
  } catch (error) {
    console.error('Error during registration:', error.response ? error.response.data : error); // Log error if any
    if (error.response) {
      const { status, data } = error.response;

      // Handle different error responses based on status and message
      // Match on the backend's stable `code` (the old message comparisons
      // never matched the backend's actual wording).
      const code = data?.code;
      if (status === 409 || code === 'EMAIL_TAKEN') {
        setErrors([t('register.submitErrors.emailTaken')]);
      } else if (code === 'INVALID_EMAIL') {
        setErrors([t('register.submitErrors.invalidEmailFormat')]);
      } else if (code === 'WEAK_PASSWORD') {
        setErrors([t('register.submitErrors.passwordTooShort')]);
      } else if (status === 429) {
        setErrors([t('register.submitErrors.tooMany')]);
      } else {
        setErrors([t('register.submitErrors.genericServer')]);
      }
    } else if (error.request) {
      setErrors([t('register.submitErrors.noConnection')]); // Show error if no response from server
    } else {
      setErrors([t('register.submitErrors.unexpected')]); // Show generic unexpected error message
    }
  }
};
