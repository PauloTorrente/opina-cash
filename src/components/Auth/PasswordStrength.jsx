import React from 'react';
import styled from 'styled-components';
import { useTranslation } from '../../i18n/LanguageContext';

// Container for the strength bar (the background bar)
const StrengthBarContainer = styled.div`
  width: 100%; // Full width of the container
  height: 8px; // Height of the bar
  background-color: #E1E8DD; // Light gray background color
  border-radius: 4px; // Rounded corners
  margin-top: 0.5rem; // Space above the bar
  overflow: hidden; // Hide overflow content
`;

// The actual strength bar that changes color based on password strength
const StrengthBar = styled.div`
  height: 100%; // The height of the bar takes the full container height
  border-radius: 4px; // Rounded corners for the bar
  background-color: ${(props) => {
    if (props.$strength === 'weak') return '#D1453B'; // Red for weak
    if (props.$strength === 'medium') return '#F5851F'; // Orange for medium
    if (props.$strength === 'strong') return '#14B67C'; // Green for strong
    return '#E1E8DD'; // Default to light gray if no strength
  }};
`;

// Container for the password requirements list
const PasswordRequirements = styled.div`
  margin-top: 0.5rem; // Space above the list
  font-size: 0.9rem; // Smaller font size for the text
  color: #566258; // Gray text color
`;

// Individual requirement item showing whether it's valid or not
const Requirement = styled.p`
  color: ${(props) => (props.$valid ? '#14B67C' : '#D1453B')}; // Green if valid, red if invalid
  margin: 0.25rem 0; // Small margin between each requirement
`;

// The PasswordStrength component that shows password strength bar and requirements
const PasswordStrength = ({ password }) => {
  const { t } = useTranslation();
  // Check if the password has letters, numbers, special characters, and is long enough
  const hasLetters = /[a-zA-Z]/.test(password);
  const hasNumbers = /\d/.test(password);
  const hasSpecialChars = /[!@#$%^&*(),.?":{}|<>]/.test(password);
  const isLongEnough = password.length >= 8;

  // Determine password strength based on the requirements
  const strength = isLongEnough && hasLetters && hasNumbers && hasSpecialChars ? 'strong' :
                   isLongEnough && (hasLetters || hasNumbers) ? 'medium' : 'weak';

  // Calculate the width of the strength bar based on password length
  const width = password.length > 0 ? (password.length / 12) * 100 : 0;

  return (
    <div>
      {/* The password strength bar */}
      <StrengthBarContainer>
        <StrengthBar $strength={strength} style={{ width: `${width}%` }} />
      </StrengthBarContainer>

      {/* List of password requirements */}
      <PasswordRequirements>
        <Requirement $valid={isLongEnough}>
          {isLongEnough ? '✓ ' : '✗ '}{t('register.passwordStrength.minChars')}
        </Requirement>
        <Requirement $valid={hasLetters}>
          {hasLetters ? '✓ ' : '✗ '}{t('register.passwordStrength.requireLetters')}
        </Requirement>
        <Requirement $valid={hasNumbers}>
          {hasNumbers ? '✓ ' : '✗ '}{t('register.passwordStrength.requireNumbers')}
        </Requirement>
        <Requirement $valid={hasSpecialChars}>
          {hasSpecialChars ? '✓ ' : '✗ '}{t('register.passwordStrength.requireSpecial')}
        </Requirement>
      </PasswordRequirements>
    </div>
  );
};

export default PasswordStrength;
