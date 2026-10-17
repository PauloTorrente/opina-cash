import styled from 'styled-components';

const InputField = styled.input`
  width: 100%;
  box-sizing: border-box;
  padding: 13px 16px;
  margin: 0;
  border: 1.5px solid ${({ $error }) => $error ? '#D1453B' : '#E1E8DD'};
  border-radius: 10px;
  font-size: 1rem;
  font-family: inherit;
  line-height: 1.5;
  background: #EEF3EA;
  color: #14251C;
  transition: border-color 0.18s, box-shadow 0.18s, background 0.18s;
  -webkit-appearance: none;
  appearance: none;
  display: block;

  &:focus {
    outline: none;
    border-color: #0F9A53;
    box-shadow: 0 0 0 3px rgba(15, 154, 83, 0.15);
    background: #fff;
  }

  &::placeholder {
    color: #566258;
  }

  /* Evitar zoom no iOS */
  @media (max-width: 480px) {
    font-size: 16px;
  }
`;

export default InputField;
