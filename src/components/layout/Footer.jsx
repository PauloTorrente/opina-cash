import styled from 'styled-components';
import { useTranslation } from '../../i18n/LanguageContext';

const Copyright = styled.div`
  width: 100%;
  max-width: 640px;
  margin-top: 2.5rem;
  padding: 1.5rem 1.25rem 2.5rem;
  border-top: 1px solid var(--line);
  font-size: 0.85rem;
  color: var(--muted);
  text-align: center;
`;

const Footer = () => {
  const { t } = useTranslation();
  return (
      <Copyright>
        {t('footer.copyright', { year: new Date().getFullYear() })}
      </Copyright>
  );
};

export default Footer;