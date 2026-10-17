import { useContext, useMemo } from 'react';
import AuthContext from '../context/AuthContext';
import { hasCompletedFiltroPreliminar } from '../utils/profileCompletion';

export function useIncompleteProfile() {
  const { user } = useContext(AuthContext);

  return useMemo(() => {
    if (!user) {
      return { needsBasicInfo: false, missingFieldsCount: 0, needsFiltroPreliminar: false };
    }

    // Campos mínimos para que las respuestas demográficas (género, etc.)
    // no queden incompletas en los resultados — sin esto, alguien podía
    // responder encuestas sin declarar sexo/teléfono y los porcentajes
    // por género dejaban de sumar 100%.
    const hasPhoneNumber = !!user.phone_number?.trim();
    const hasGender      = !!user.gender?.trim();

    const missingFieldsCount = [hasPhoneNumber, hasGender].filter((has) => !has).length;
    const needsBasicInfo = missingFieldsCount > 0;

    // Fase 2 (Filtro Preliminar) sólo aplica una vez que la Fase 1 ya está
    // completa — no se nagea por las dos fases a la vez. Antes de esto,
    // Home sólo sabía de phone_number/gender y nunca volvía a avisar al
    // usuario de este segundo paso si ya tenía esos dos campos.
    const needsFiltroPreliminar = !needsBasicInfo && !hasCompletedFiltroPreliminar(user);

    return {
      needsBasicInfo,
      missingFieldsCount,
      needsFiltroPreliminar,
    };
  }, [user]);
}