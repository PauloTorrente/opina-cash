import React from 'react';
import styled from 'styled-components';
import { FaTimes } from 'react-icons/fa';
import { useTranslation } from '../../i18n/LanguageContext';

const NoResultsContainer = styled.div`
  background: white;
  padding: 2rem;
  border-radius: 12px;
  text-align: center;
  box-shadow: 0 2px 6px rgba(0,0,0,0.05);
  animation: ${({ theme }) => theme.animations.fadeIn} 0.5s ease-out;
`;

const Message = styled.p`
  color: #566258;
  margin-bottom: 1rem;
`;

const ClearButton = styled.button`
  margin-top: 1rem;
  padding: 0.5rem 1rem;
  background: #F5851F;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  transition: background 0.2s ease;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;

  &:hover {
    background: #D96F0C;
  }
`;

function NoResults({ hasActiveFilters, onClear }) {
  const { t } = useTranslation();
  return (
    <NoResultsContainer>
      <Message>{t('noResults.message')}</Message>
      {hasActiveFilters && (
        <ClearButton onClick={onClear}>
          <FaTimes />
          {t('noResults.clearFilters')}
        </ClearButton>
      )}
    </NoResultsContainer>
  );
}

export default NoResults;
