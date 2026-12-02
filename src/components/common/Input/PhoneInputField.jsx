import React from 'react';
import SafePhoneInput from '../SafePhoneInput';
import styled from 'styled-components';

const StyledPhoneInputWrapper = styled.div`
  margin-bottom: 1.25rem;

  label {
    display: block;
    font-weight: bold;
    margin-bottom: 0.3rem;
    color: #14251C;
  }

  .PhoneInput {
    display: flex;
    align-items: center;
    width: 100%;
    background-color: #EEF3EA;
    border: 1px solid #E1E8DD;
    border-radius: 8px;
    padding: 0.75rem;
    transition: border 0.2s ease;
  }

  .PhoneInput:focus-within {
    border-color: #F5851F;
  }

  .PhoneInputCountry {
    margin-right: 0.5rem;
  }

  .PhoneInputCountryIcon {
    width: 18px;
    height: 13px;
    border-radius: 3px;
  }

  .PhoneInputInput {
    flex: 1;
    background: transparent;
    border: none;
    color: #14251C;
    font-size: 1rem;
    outline: none;
  }

  .PhoneInputInput::placeholder {
    color: #566258;
  }
`;

export default function PhoneInputField({ value, onChange }) {
  return (
    <StyledPhoneInputWrapper>
      {/* Same safe field as the profile page (separator-proof, default country). */}
      <SafePhoneInput id="phone" value={value || ''} onChange={(val) => onChange(val || '')} />
    </StyledPhoneInputWrapper>
  );
}
