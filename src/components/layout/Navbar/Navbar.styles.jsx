import styled from 'styled-components';
import { motion } from 'framer-motion';

export const NavbarContainer = styled.nav`
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  background: linear-gradient(135deg, var(--brand) 0%, var(--brand-deep) 100%);
  box-shadow: var(--shadow);
  padding: 0.85rem 1.1rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  z-index: 1001;
`;

export const Brand = styled.div`
  color: white;
  font-size: 1.5rem;
  font-weight: bold;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

export const LeftSection = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
`;

export const RightSection = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
`;

export const WalletBadge = styled.div`
  display: flex;
  align-items: center;
  gap: 0.4rem;
  background-color: rgba(255, 255, 255, 0.16);
  border: 1px solid rgba(255, 255, 255, 0.22);
  color: white;
  padding: 0.5rem 1.1rem;
  border-radius: 999px;
  font-weight: 700;
  font-size: 1rem;
  white-space: nowrap;
  transition: background-color 0.2s ease;

  &:hover {
    background-color: rgba(255, 255, 255, 0.24);
  }
`;

export const Hamburger = styled.div`
  display: flex;
  flex-direction: column;
  cursor: pointer;
  z-index: 1101;

  div {
    width: 25px;
    height: 3px;
    background-color: white;
    margin: 4px 0;
    transition: all 0.3s ease;
  }

  &.open div:nth-child(1) {
    transform: rotate(45deg) translate(5px, 5px);
  }

  &.open div:nth-child(2) {
    opacity: 0;
  }

  &.open div:nth-child(3) {
    transform: rotate(-45deg) translate(5px, -5px);
  }
`;

export const Sidebar = styled(motion.div)`
  position: fixed;
  top: 0;
  left: 0;
  height: 100vh;
  width: 260px;
  background: linear-gradient(165deg, var(--forest) 0%, var(--forest-2) 100%);
  padding: 80px 1.75rem 1.5rem;
  z-index: 1100;
  display: flex;
  flex-direction: column;
  gap: 1.1rem;
  border-radius: 0 var(--r-lg) var(--r-lg) 0;
  box-shadow: var(--shadow-lift);

  @media (min-width: 1024px) {
    width: 420px;
    padding: 80px 3rem 1.5rem;
    gap: 1.4rem;
  }
`;

export const Overlay = styled(motion.div)`
  position: fixed;
  top: 0;
  left: 0;
  height: 100vh;
  width: 100vw;
  background-color: rgba(0, 0, 0, 0.5);
  z-index: 1000;
`;

export const CloseButton = styled.button`
  position: absolute;
  top: 20px;
  right: 20px;
  background: transparent;
  border: none;
  font-size: 2.5rem;
  color: white;
  cursor: pointer;

  @media (min-width: 1024px) {
    font-size: 3rem;
  }
`;

export const NavLink = styled.a`
  color: var(--on-forest);
  font-family: 'Archivo', sans-serif;
  font-weight: 700;
  text-decoration: none;
  font-size: 1.1rem;
  padding: 0.75rem 1rem;
  border-radius: var(--r);
  transition: background-color 0.2s ease;

  &:hover {
    text-decoration: none;
    background-color: rgba(255, 255, 255, 0.1);
  }

  @media (min-width: 1024px) {
    font-size: 1.3rem;
    padding: 1rem 1.25rem;
  }
`;

export const LanguageSwitcher = styled.div`
  display: flex;
  gap: 0.5rem;
  margin-top: auto;
`;

export const LanguageOption = styled.button`
  background-color: ${({ $active }) => ($active ? 'var(--on-forest)' : 'transparent')};
  color: ${({ $active }) => ($active ? 'var(--brand-deep)' : 'var(--on-forest)')};
  border: 1px solid rgba(255, 255, 255, 0.35);
  padding: 0.4rem 0.9rem;
  border-radius: 999px;
  cursor: pointer;
  font-size: 0.85rem;
  font-weight: 700;
  transition: all 0.2s ease;

  &:hover {
    background-color: ${({ $active }) => ($active ? 'var(--on-forest)' : 'rgba(255, 255, 255, 0.12)')};
  }
`;

export const LogoutButton = styled.button`
  background-color: transparent;
  color: var(--on-forest);
  border: 1.5px solid rgba(209, 69, 59, 0.55);
  padding: 0.65rem 1.2rem;
  border-radius: var(--r);
  cursor: pointer;
  font-family: 'Archivo', sans-serif;
  font-weight: 700;
  font-size: 1rem;
  transition: all 0.2s ease;

  &:hover {
    background-color: var(--danger);
    border-color: var(--danger);
    color: #fff;
  }

  @media (min-width: 1024px) {
    font-size: 1.1rem;
    padding: 0.8rem 1.6rem;
  }
`;
