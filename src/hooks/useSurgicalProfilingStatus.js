import { useContext, useEffect, useState } from 'react';
import AuthContext from '../context/AuthContext';

// Fase 3 — Perfilación Quirúrgica (fórmula Graffar): a real survey
// (surveyType: 'surgical_profiling'), not a static form like Filtro
// Preliminar, so "¿ya la completó?" and "¿a dónde la responde?" both need
// a request instead of reading straight off `user`. Only call this once
// Fase 1 (datos básicos) y Fase 2 (Filtro Preliminar) ya están completas
// — ver Home.jsx, que encadena los tres avisos en orden.
export function useSurgicalProfilingStatus(enabled) {
  const { authFetch } = useContext(AuthContext);
  const [needsSurgicalProfiling, setNeedsSurgicalProfiling] = useState(false);
  const [surveyAccessToken, setSurveyAccessToken] = useState(null);

  useEffect(() => {
    if (!enabled) return;

    let cancelled = false;

    const check = async () => {
      try {
        // 404 = todavía no la respondió. Cualquier otra respuesta exitosa
        // significa que ya hay un resultado — no hace falta pedir la
        // encuesta activa en ese caso.
        await authFetch('/profiling/surgical/me');
        if (!cancelled) setNeedsSurgicalProfiling(false);
      } catch (err) {
        if (err.response?.status !== 404) {
          // Error real (red, 401, etc.) — no se asume "falta responder"
          // sin saberlo; se deja como estaba y se reintenta en el próximo
          // mount en vez de empujar a alguien a una encuesta por error.
          return;
        }
        try {
          const res = await authFetch('/profiling/surgical/survey');
          if (!cancelled) {
            setSurveyAccessToken(res.data?.survey?.accessToken ?? null);
            setNeedsSurgicalProfiling(Boolean(res.data?.survey?.accessToken));
          }
        } catch {
          // No hay ninguna Perfilación Quirúrgica activa todavía — no hay
          // a dónde mandar al usuario, así que no se muestra el aviso.
          if (!cancelled) setNeedsSurgicalProfiling(false);
        }
      }
    };

    check();
    return () => { cancelled = true; };
  }, [enabled, authFetch]);

  return { needsSurgicalProfiling, surveyAccessToken };
}
