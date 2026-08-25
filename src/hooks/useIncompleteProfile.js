import { useContext, useMemo } from 'react';
import AuthContext from '../context/AuthContext';

export function useIncompleteProfile() {
  const { user } = useContext(AuthContext);

  return useMemo(() => {
    if (!user) return { needsBasicInfo: false, missingFieldsCount: 0 };

    // Campos mínimos para que las respuestas demográficas (género, etc.)
    // no queden incompletas en los resultados — sin esto, alguien podía
    // responder encuestas sin declarar sexo/teléfono y los porcentajes
    // por género dejaban de sumar 100%.
    const hasPhoneNumber = !!user.phone_number?.trim();
    const hasGender      = !!user.gender?.trim();

    const missingFieldsCount = [hasPhoneNumber, hasGender].filter((has) => !has).length;

    return {
      needsBasicInfo: missingFieldsCount > 0,
      missingFieldsCount
    };
  }, [user]);
}