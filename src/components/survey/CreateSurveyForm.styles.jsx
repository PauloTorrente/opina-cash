import styled from 'styled-components';
import { motion } from 'framer-motion';

export const Container = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 2rem;
`;

export const Form = styled.form`
  width: 100%;
  max-width: 900px;
  background-color: #fff;
  border-radius: 12px;
  padding: 3rem;
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.1);
`;

export const Input = styled.input`
  width: 100%;
  padding: 1.5rem;
  margin-bottom: 1.5rem;
  background-color: #fff;
  color: #14251C;
  border: 2px solid #E1E8DD;
  border-radius: 6px;
  font-size: 1.2rem;

  &::placeholder { color: #566258; }

  &:focus {
    border-color: #14B67C;
    outline: none;
    box-shadow: 0 0 10px rgba(40, 167, 69, 0.5);
  }
`;

export const Button = styled(motion.button)`
  padding: 1.5rem 3rem;
  background-color: #14B67C;
  border: none;
  color: #fff;
  font-size: 1.3rem;
  border-radius: 6px;
  cursor: pointer;
  margin-top: 2rem;
  &:hover {
    background-color: #0B6B3A;
  }
`;

export const SectionTitle = styled.h3`
  color: #14251C;
  font-size: 1.6rem;
  margin-bottom: 2rem;
  text-align: center;
`;

export const ButtonGroup = styled.div`
  display: flex;
  gap: 1rem;
  margin-top: 2rem;
`;

export const ActionButton = styled(motion.button)`
  padding: 1rem 2rem;
  border: none;
  color: #fff;
  font-size: 1.2rem;
  border-radius: 6px;
  cursor: pointer;
  flex: 1;
`;

export const AddButton = styled(ActionButton)`
  background-color: #F5851F;
  &:hover {
    background-color: #D96F0C;
  }
`;

export const RemoveButton = styled(ActionButton)`
  background-color: #D1453B;
  display: flex;
  align-items: center;
  gap: 0.5rem;

  &:hover {
    background-color: #A8372F;
  }
`;

export const MediaToggle = styled.div`
  display: flex;
  gap: 1rem;
  margin-bottom: 1.5rem;
`;

export const ToggleButton = styled.button`
  padding: 0.8rem 1.5rem;
  background: ${props => props.$active ? '#0F9A53' : '#E1E8DD'};
  color: ${props => props.$active ? 'white' : '#14251C'};
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 1rem;
  transition: all 0.3s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
  }
`;

export const QuestionContainer = styled.div`
  position: relative;
  padding: 1.5rem;
  margin-bottom: 2rem;
  border-radius: 8px;
  background: #EEF3EA;
`;

export const RemoveQuestionButton = styled.button`
  position: absolute;
  right: 10px;
  top: 10px;
  background: #D1453B;
  color: white;
  border: none;
  border-radius: 50%;
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  font-size: 1rem;
`;

export const OptionContainer = styled.div`
  position: relative;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.8rem;
`;

export const RemoveOptionButton = styled.button`
  background: #D1453B;
  color: white;
  border: none;
  border-radius: 50%;
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  font-size: 1rem;
  flex-shrink: 0;
`;

export const AddOptionButton = styled(motion.button)`
  background: #F5851F;
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 4px;
  margin-top: 0.5rem;
  cursor: pointer;
  font-size: 0.9rem;
  &:hover {
    background: #D96F0C;
  }
`;

// CORREÇÃO: Remover referências ao tema
export const Select = styled.select`
  padding: 10px;
  border: 1px solid #E1E8DD;
  border-radius: 4px;
  font-size: 16px;
  margin-top: 8px;
  width: 100%;
  background-color: #fff; /* Valor fixo */
  color: #14251C; /* Valor fixo */

  &:focus {
    outline: none;
    border-color: #14B67C; /* Valor fixo */
  }
`;

// CORREÇÃO: Remover referências ao tema
export const CharacterLimitLabel = styled.label`
  display: block;
  margin-top: 15px;
  font-size: 14px;
  color: #566258; /* Valor fixo */
`;
