import styled from 'styled-components';
import { motion } from 'framer-motion';


// El CTA principal de la app (Registrarme, enviar formulario...) — naranja
// y píldora, per el instructivo: "verde = confianza + dinero, naranja =
// energía + acción (CTA)". El verde queda para elementos de confianza/dinero
// (wallet, comprobantes de pago), no para el botón que empuja a actuar.
const ButtonStyled = styled(motion.button)`
  width: ${(props) => (props.$fullWidth ? '100%' : 'auto')};
  background-color: var(--accent);
  color: white;
  font-size: 1.2rem;
  font-weight: 700;
  font-family: 'Archivo', sans-serif;
  padding: 1rem 2rem;
  border: none;
  border-radius: 999px;
  cursor: pointer;
  transition: transform 0.2s ease, background-color 0.2s ease;

  &:hover {
    transform: scale(1.05);
    background-color: var(--accent-deep);
  }
`;

const Button = ({ fullWidth, whileHover, ...props }) => {
  return (
    <ButtonStyled 
      $fullWidth={fullWidth} 
      whileHover={whileHover}
      {...props}
    />
  );
};

export default Button;