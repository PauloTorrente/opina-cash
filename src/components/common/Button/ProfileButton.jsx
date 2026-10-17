import styled, { keyframes, css } from 'styled-components';

const pulse = keyframes`
  0% { transform: scale(1); }
  50% { transform: scale(1.03); }
  100% { transform: scale(1); }
`;

const ButtonStyled = styled.button`
  width: ${(props) => (props.$fullWidth ? '100%' : 'auto')};
  background-color: ${(props) =>
    props.$valid ? 'var(--brand)' : 'var(--line)'};
  color: ${(props) => (props.$valid ? 'white' : 'var(--muted)')};
  font-size: 1.2rem;
  font-weight: 600;
  font-family: 'Archivo', sans-serif;
  padding: 1rem 2rem;
  border: none;
  border-radius: 999px;
  cursor: ${(props) => (props.$valid ? 'pointer' : 'not-allowed')};
  transition: all 0.3s ease;
  box-shadow: ${(props) =>
    props.$valid ? '0 4px 6px rgba(15, 154, 83, 0.2)' : 'none'};
  opacity: 1;
  position: relative;
  overflow: hidden;

  &:hover {
    transform: ${(props) =>
      props.$valid ? 'scale(1.03)' : 'none'};
    background-color: ${(props) =>
      props.$valid ? 'var(--brand-deep)' : 'var(--line)'};
  }

  &:active {
    transform: ${(props) => 
      props.$valid ? 'scale(0.98)' : 'none'};
  }

  &::after {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: linear-gradient(
      90deg,
      transparent,
      rgba(255, 255, 255, 0.2),
      transparent
    );
    transform: translateX(-100%);
    transition: transform 0.6s ease;
  }

  &:hover::after {
    transform: ${(props) => 
      props.$valid ? 'translateX(100%)' : 'none'};
  }

  ${(props) => 
    props.$valid && css`
      animation: ${pulse} 2s infinite ease-in-out;
    `}
`;

const Button = ({ 
  fullWidth, 
  valid = false, 
  children, 
  ...props 
}) => {
  return (
    <ButtonStyled 
      $fullWidth={fullWidth} 
      $valid={valid}
      aria-disabled={!valid}
      {...props}
    >
      {children}
    </ButtonStyled>
  );
};

export default Button;
