import { useState, useMemo, useEffect, useRef } from 'react';
import { getCsrfToken, setCsrfToken } from '../context/AuthContext';
import { API_BASE_URL } from '../config/apiBaseUrl';

// ─── Desserialização segura ───────────────────────────────────────────────────
const parseQuestions = (questions) => {
  if (!questions) return [];
  if (Array.isArray(questions)) return questions;
  try {
    let parsed = typeof questions === 'string' ? JSON.parse(questions) : questions;
    if (typeof parsed === 'string') parsed = JSON.parse(parsed);
    return Array.isArray(parsed) ? parsed : [];
  } catch { return []; }
};

// ─── Normalização ─────────────────────────────────────────────────────────────
const normalizeQuestions = (questions) => {
  return questions.map((q) => {
    const isMultiple = q.multipleSelections === 'yes' || q.multipleSelections === true;
    let selectionLimit = null;
    if (isMultiple && q.selectionLimit != null && q.selectionLimit !== '') {
      const n = Number(q.selectionLimit);
      if (!isNaN(n) && n > 0) selectionLimit = Math.min(n, q.options?.length ?? n);
    }
    return { ...q, selectionLimit };
  });
};

// ─── Estado inicial ───────────────────────────────────────────────────────────
const buildInitialResponses = (questions) => {
  const init = {};
  questions.forEach((q) => {
    const isMultiple = q.multipleSelections === 'yes' || q.multipleSelections === true;
    if (q.type === 'multiple' && q.otherOption) {
      init[q.questionId] = isMultiple
        ? { selectedOptions: [], otherText: '' }
        : { selectedOption: null, otherText: '' };
    } else if (q.type === 'multiple' && isMultiple) {
      init[q.questionId] = [];
    } else {
      init[q.questionId] = '';
    }
  });
  return init;
};

// ─── Rascunho local (à prova de perda) ─────────────────────────────────────────
// As respostas são salvas no aparelho enquanto a pessoa responde. Se a
// página recarregar, o navegador fechar, a tela quebrar ou o envio falhar
// (servidor dormindo, sem internet), nada se perde: ao reabrir a enquete as
// respostas voltam. O rascunho é apagado assim que o envio dá certo.
// Só restaura chaves que existem na enquete atual e com o MESMO formato
// (array / objeto / texto) — uma enquete editada nunca recebe lixo antigo.
const DRAFT_PREFIX = 'oc_survey_draft:';
const DRAFT_TTL_MS = 14 * 24 * 60 * 60 * 1000;

const shapeOf = (v) => (Array.isArray(v) ? 'array' : v === null ? 'null' : typeof v);

export const loadDraft = (key, initial) => {
  if (!key) return initial;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return initial;
    const { savedAt, responses } = JSON.parse(raw);
    if (!responses || Date.now() - (savedAt || 0) > DRAFT_TTL_MS) return initial;
    const merged = { ...initial };
    for (const id of Object.keys(initial)) {
      if (!(id in responses)) continue;
      const a = shapeOf(initial[id]);
      const b = shapeOf(responses[id]);
      // single-choice-with-other starts as { selectedOption: null } — object either way
      if (a === b || (a === 'object' && b === 'object')) merged[id] = responses[id];
      else if (a === 'string' && (b === 'number')) merged[id] = String(responses[id]);
    }
    return merged;
  } catch {
    return initial;
  }
};

export const saveDraft = (key, responses) => {
  if (!key) return;
  try { window.localStorage.setItem(key, JSON.stringify({ savedAt: Date.now(), responses })); } catch { /* storage full/disabled */ }
};

export const clearDraft = (key) => {
  if (!key) return;
  try { window.localStorage.removeItem(key); } catch { /* ignore */ }
};

// ─── Limites de texto ─────────────────────────────────────────────────────────
const TEXT_LIMITS = {
  short:        { min: 1,  max: 100 },
  medium:       { min: 10, max: 300 },
  long:         { min: 50, max: 1000 },
  unrestricted: { min: 0,  max: Infinity },
};
const getLengthConfig = (answerLength) =>
  TEXT_LIMITS[(answerLength || 'unrestricted').toLowerCase().trim()] ?? TEXT_LIMITS.unrestricted;

// ─── Detectar "Nunca" selecionado ─────────────────────────────────────────────
// Retorna true se a resposta é a opção "Nunca" (encerra a enquete)
const isNeverSelected = (q, answer) => {
  if (q.type !== 'multiple') return false;
  const isMultiple = q.multipleSelections === 'yes' || q.multipleSelections === true;
  if (isMultiple) return false;
  const selected = q.otherOption ? (answer?.selectedOption ?? null) : answer;
  return typeof selected === 'string' && selected.trim().toLowerCase() === 'nunca';
};

// ─── Detectar pergunta condicional ("Si seleccionaste Otro...") ──────────────
// Detecta se a pergunta só deve aparecer quando a anterior teve "Otro"
const isConditionalOnOtro = (q) => {
  const text = (q.question || '').toLowerCase();
  return (
    text.includes("si seleccionaste 'otro'") ||
    text.includes('si seleccionaste "otro"') ||
    text.includes('si seleccionaste otro') ||
    text.includes('si respondiste otro') ||
    text.includes('si elegiste otro') ||
    text.includes('si marcaste otro') ||
    (/si (seleccionaste|respondiste|elegiste|marcaste)/.test(text) && text.includes('otro')) ||
    text.includes("se você selecionou 'outro'") ||
    text.includes('se você selecionou "outro"') ||
    text.includes('se você selecionou outro') ||
    text.includes('se você respondeu outro') ||
    text.includes('se você escolheu outro') ||
    text.includes('se você marcou outro') ||
    (/se (voc[eê] )?(selecionou|respondeu|escolheu|marcou)/.test(text) && text.includes('outro'))
  );
};

// ─── Verificar se a pergunta anterior tem "Otro" selecionado ──────────────────
const prevHasOtroSelected = (questions, currentIndex, responses) => {
  if (currentIndex === 0) return false;
  const prev = questions[currentIndex - 1];
  if (!prev) return false;
  const ans  = responses[prev.questionId];
  const isMultiple = prev.multipleSelections === 'yes' || prev.multipleSelections === true;

  // Pergunta com otherOption estruturado
  if (prev.otherOption) {
    if (isMultiple) return (ans?.selectedOptions ?? []).includes('other');
    return ans?.selectedOption === 'other';
  }
  // Opção "Otro" explícita nas options
  const selected = isMultiple
    ? (Array.isArray(ans) ? ans : [])
    : (ans ? [ans] : []);
  return selected.some(s => typeof s === 'string' && ['otro', 'outro'].includes(s.toLowerCase()));
};

// ─── Validação de uma resposta ────────────────────────────────────────────────
const isQuestionValid = (q, answer, index, allQuestions, responses) => {
  const isMultiple = q.multipleSelections === 'yes' || q.multipleSelections === true;
  const required   = q.required === true || q.required === 'yes';

  // PROBLEMA 7: pergunta condicional — só valida se anterior teve "Otro"
  if (isConditionalOnOtro(q)) {
    if (!prevHasOtroSelected(allQuestions, index, responses)) return true; // oculta → válida
    // Está visível (anterior = Otro): texto obrigatório
    const text = (answer || '').trim();
    return text.length > 0;
  }

  if (q.type === 'text') {
    const text = (answer || '').trim();
    if (!required) { if (text.length === 0) return true; }
    else           { if (text.length === 0) return false; }
    const { min, max } = getLengthConfig(q.answerLength);
    return text.length >= min && text.length <= max;
  }

  if (q.otherOption) {
    if (isMultiple) {
      const selected = answer?.selectedOptions ?? [];
      if (required && selected.length === 0) return false;
      if (selected.includes('other') && !(answer?.otherText?.trim())) return false;
      if (q.selectionLimit && selected.length > q.selectionLimit) return false;
    } else {
      const sel = answer?.selectedOption ?? null;
      if (required && !sel) return false;
      if (sel === 'other' && !(answer?.otherText?.trim())) return false;
    }
    return true;
  }

  if (isMultiple) {
    const arr = Array.isArray(answer) ? answer : [];
    if (required && arr.length === 0) return false;
    if (q.selectionLimit && arr.length > q.selectionLimit) return false;
    return true;
  }

  if (required) return answer !== '' && answer !== null && answer !== undefined;
  return true;
};

// The csrfToken cookie the backend sets can't be read here — it belongs
// to enova-backend.onrender.com, a different origin than this frontend,
// and document.cookie never exposes another origin's cookies. The real
// value lives in AuthContext's in-memory copy (populated at login/refresh
// from the response body instead). The access token backing it lives only
// 1h — see Enova-backend/api/auth/auth.session.controller.js — and a
// survey can easily take longer than that to finish (someone opens the
// link, gets interrupted, comes back later), so a submit made with a
// stale csrfToken gets a 401/403 back. Unlike every other authenticated
// call in the app (which goes through AuthContext's authFetch and retries
// after a token refresh), this is a bare fetch — so without this retry, a
// slow survey would fail on submit and silently drop all the user's answers.
const submitSurveyResponse = async (accessToken, responseData, alreadyRetried = false) => {
  const csrfToken = getCsrfToken();
  const res = await fetch(
    `${API_BASE_URL}/surveys/respond?accessToken=${accessToken}`,
    {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...(csrfToken ? { 'X-CSRF-Token': csrfToken } : {}),
      },
      body: JSON.stringify(responseData),
    }
  );

  if (!res.ok && (res.status === 401 || res.status === 403) && !alreadyRetried) {
    const refreshRes = await fetch(`${API_BASE_URL}/auth/refresh-token`, {
      method: 'POST',
      credentials: 'include',
    });
    if (refreshRes.ok) {
      const { csrfToken: freshCsrfToken } = await refreshRes.json();
      setCsrfToken(freshCsrfToken);
      return submitSurveyResponse(accessToken, responseData, true);
    }
  }

  return res;
};

// ─── Hook principal ───────────────────────────────────────────────────────────
export const useSurveyForm = ({ survey, accessToken, userId, onResponseSuccess, onResponseError }) => {
  const normalizedQuestions = useMemo(() => {
    if (!survey?.questions) return [];
    return normalizeQuestions(parseQuestions(survey.questions));
  }, [survey]);

  const draftKey = accessToken ? `${DRAFT_PREFIX}${userId ?? 'anon'}:${accessToken}` : null;
  const [responses,        setResponses]        = useState(() => loadDraft(draftKey, buildInitialResponses(normalizedQuestions)));
  // Synchronous guard: React state updates are async, so two taps in the
  // same frame could both see isSubmitting=false. The ref can't be raced.
  const submittingRef = useRef(false);

  useEffect(() => { saveDraft(draftKey, responses); }, [draftKey, responses]);
  const [showSuccessModal, setShowSuccessModal]  = useState(false);
  const [termsAccepted,    setTermsAccepted]    = useState(false);
  const [isSubmitting,     setIsSubmitting]     = useState(false);
  const [submitError,      setSubmitError]      = useState(null);
  // PROBLEMA 1 & 3: índice onde "Nunca" foi selecionado (-1 = sem bloqueio).
  // Recalculado a partir do rascunho restaurado, para não reexibir perguntas
  // que o "Nunca" já tinha ocultado.
  const [neverBlockedAt,   setNeverBlockedAt]   = useState(() =>
    normalizedQuestions.findIndex((q) => isNeverSelected(q, responses[q.questionId])));

  // Perguntas visíveis: até o ponto do bloqueio por Nunca (inclusive)
  const visibleQuestions = useMemo(() => {
    if (neverBlockedAt === -1) return normalizedQuestions;
    return normalizedQuestions.slice(0, neverBlockedAt + 1);
  }, [normalizedQuestions, neverBlockedAt]);

  const handleResponseChange = (questionId, answer) => {
    const q     = normalizedQuestions.find(q => q.questionId === questionId);
    const index = normalizedQuestions.findIndex(q => q.questionId === questionId);
    if (!q) return;

    const isMultiple = q.multipleSelections === 'yes' || q.multipleSelections === true;
    if (isMultiple && q.selectionLimit) {
      const count = q.otherOption
        ? (answer?.selectedOptions?.length ?? 0)
        : (Array.isArray(answer) ? answer.length : 0);
      if (count > q.selectionLimit) return;
    }

    setResponses(prev => ({ ...prev, [questionId]: answer }));
    if (submitError) setSubmitError(null);

    // PROBLEMA 1 & 3: detectar "Nunca" → bloquear resto da enquete
    if (isNeverSelected(q, answer)) {
      setNeverBlockedAt(index);
    } else if (index === neverBlockedAt) {
      setNeverBlockedAt(-1); // desmarcou Nunca → desbloquear
    }
  };

  const isNeverBlocked = neverBlockedAt !== -1;

  const allResponsesValid = useMemo(() => {
    // Se bloqueado por Nunca, só valida a pergunta que tinha Nunca
    return visibleQuestions.every((q, i) =>
      isQuestionValid(q, responses[q.questionId], i, visibleQuestions, responses)
    );
  }, [responses, visibleQuestions]);

  const answeredCount = useMemo(() => {
    return visibleQuestions.filter((q, i) => {
      // Condicional sem Otro anterior → conta como respondida automaticamente
      if (isConditionalOnOtro(q) && !prevHasOtroSelected(visibleQuestions, i, responses)) return true;
      const r = responses[q.questionId];
      if (q.type === 'text') return (r || '').trim().length > 0;
      if (q.otherOption) {
        const isM = q.multipleSelections === 'yes' || q.multipleSelections === true;
        return isM ? (r?.selectedOptions?.length ?? 0) > 0 : !!r?.selectedOption;
      }
      if (q.multipleSelections === 'yes' || q.multipleSelections === true) {
        return Array.isArray(r) ? r.length > 0 : false;
      }
      return r !== '' && r !== null && r !== undefined;
    }).length;
  }, [responses, visibleQuestions]);

  // Ticket (opina-cash): el botón de enviar se quedaba deshabilitado sin
  // ninguna pista de qué faltaba — en una encuesta larga, el respondente
  // no tenía forma de saber cuál pregunta (de muchas) seguía incompleta.
  // Ahora el botón de SurveyForm.jsx ya no se deshabilita por esto: este
  // handler, al intentar enviar incompleto, lleva la vista a la primera
  // pregunta sin responder (o a los términos, si es lo único que falta).
  const scrollToFirstIncomplete = () => {
    const firstInvalid = visibleQuestions.find(
      (q, i) => !isQuestionValid(q, responses[q.questionId], i, visibleQuestions, responses)
    );
    const target = firstInvalid
      ? document.querySelector(`[data-question-id="${firstInvalid.questionId}"]`)
      : (!termsAccepted ? document.getElementById('survey-terms') : null);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      if (typeof target.focus === 'function') target.focus({ preventScroll: true });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submittingRef.current) return; // double tap
    if (!allResponsesValid || !termsAccepted) {
      scrollToFirstIncomplete();
      return;
    }
    submittingRef.current = true;
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      // Enviar só as perguntas visíveis (sem as ocultadas pelo Nunca).
      // questionId tem que ir exatamente como veio da encuesta — é sempre
      // uma string ("t1_frequency", "q_1234_ab12", etc.), nunca um número.
      // O backend faz `q.questionId === responseItem.questionId` (===
      // estrito) contra o array de perguntas original, então convertê-lo
      // pra Number aqui (ou usar a posição no array como fallback) nunca
      // bate com nada e sempre estoura "Question with ID X not found".
      const responseData = visibleQuestions.map((q) => ({
        questionId: q.questionId,
        answer: responses[q.questionId],
      }));

      // Usamos o endpoint estrito (/respond): valida cada resposta contra o
      // schema da pergunta e normaliza a opção "Outro" para texto legível
      // nos resultados — o /respond-permissive não faz nenhuma das duas coisas.
      const res = await submitSurveyResponse(accessToken, responseData);
      if (!res.ok) {
        const txt = await res.text();
        let msg = txt;
        try { msg = JSON.parse(txt)?.message ?? txt; } catch { /* non-JSON body: keep raw text */ }
        const error = new Error(msg || 'Error al enviar respuestas');
        error.status = res.status;
        try { error.code = JSON.parse(txt)?.code; } catch { /* no code */ }
        throw error;
      }
      clearDraft(draftKey);
      // Pass what the server reported (reward, paymentPending) on, so the
      // thank-you page can say exactly how much was earned.
      let result = {};
      try { result = await res.json(); } catch { /* body optional */ }
      setShowSuccessModal(true);
      if (onResponseSuccess) onResponseSuccess(result);
    } catch (err) {
      console.error(err);
      if (onResponseError) onResponseError(err);
      const msg = err.message || '';
      const code = err.code;
      if (code === 'ALREADY_RESPONDED' || msg.includes('already responded')) {
        clearDraft(draftKey);
        setSubmitError('¡Ya respondiste esta encuesta. Gracias!');
      } else if (code === 'SURVEY_CLOSED' || code === 'SURVEY_EXPIRED' || err.status === 410) {
        clearDraft(draftKey);
        setSubmitError('Esta encuesta ya cerró y no acepta más respuestas.');
      } else if (code === 'LIMIT_REACHED' || msg.includes('response limit') || msg.includes('limit')) {
        setSubmitError('Esta encuesta alcanzó el límite de respuestas.');
      } else if (err.status === 401 || err.status === 403) {
        // Session/CSRF still invalid even after the refresh-and-retry in
        // submitSurveyResponse — the refresh token itself is gone too
        // (very old session, or a cookie-hostile browser/webview). Show
        // something actionable instead of the raw backend error text.
        setSubmitError('Tu sesión expiró. Por favor, vuelve a iniciar sesión e intenta enviar tus respuestas de nuevo.');
      } else if (!err.status || err.status >= 500 || err instanceof TypeError) {
        // Network drop, server waking up, timeout: answers are kept on this
        // device (draft), so retrying is safe — the backend never saves or
        // pays twice.
        setSubmitError('No pudimos conectar con el servidor. Tus respuestas quedaron guardadas en este dispositivo: intenta enviar de nuevo en unos segundos.');
      } else {
        setSubmitError(msg || 'No pudimos enviar tus respuestas. Intenta de nuevo.');
      }
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  return {
    responses, showSuccessModal, termsAccepted, isSubmitting, submitError,
    formComplete: allResponsesValid && termsAccepted,
    allResponsesValid, answeredCount,
    totalQuestions: visibleQuestions.length,
    normalizedQuestions: visibleQuestions,
    isNeverBlocked,
    neverBlockedAt,
    handleResponseChange,
    handleTermsChange: (e) => setTermsAccepted(e.target.checked),
    handleSubmit,
    closeModal: () => setShowSuccessModal(false),
  };
};
