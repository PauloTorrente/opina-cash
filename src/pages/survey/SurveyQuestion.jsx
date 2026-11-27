import React from 'react';
import {
  QuestionContainer, QuestionText, MediaContainer, ResponsiveImage,
  ResponsiveVideo, OptionsContainer, RadioInput, StyledCheckbox,
  OptionalItem, OptionLabel, DisabledHint, OtherInputWrapper, ScaleEmoji,
  LimitRow, LimitTrack, LimitFill, LimitCount, LimitWarning,
  InputFieldStyled, TypeBadge, QuestionHeaderRow, RequiredBadge,
} from '../../components/survey/Survey.styles.jsx';
import CharacterCounter from './CharacterCounter';
import { useSurveyQuestionHandlers } from './SurveyQuestionHandlers';
import { FaCheckCircle, FaRegCircle, FaKeyboard } from 'react-icons/fa';
import { useTranslation } from '../../i18n/LanguageContext';

// ─── PROBLEMA 2: Labels de escala 1-5 ─────────────────────────────────────────
// Detecta se uma pergunta é de escala e retorna os labels correspondentes.
// O idioma da pergunta é detectado pelo pronome "você/voce" (exclusivo do
// PT-BR) — sem isso, perguntas em português recebiam rótulos automáticos
// em espanhol, misturando os dois idiomas na mesma pergunta.
// A 1-N rating scale ("1 Muy insatisfecho", "2 Insatisfecho", ... "5 Muy
// satisfecho") reads better left-to-right than as a vertical list — the
// order IS the scale, so horizontal makes that visible instead of just
// implied by position in a stack. Single-select only: a horizontal row
// of checkboxes for a multi-select question would be misleading (checking
// "1" and "3" side by side doesn't read as "in between" the way a single
// selection moving along the row does).
const isHorizontalScaleQuestion = (question, isMultipleSelection, hasOtherOption) => {
  if (question.type !== 'multiple' || isMultipleSelection || hasOtherOption) return false;
  const opts = question.options || [];
  if (opts.length < 3 || opts.length > 5) return false;
  return opts.every((o, i) => new RegExp(`^${i + 1}\\b`).test(String(o).trim()));
};

const detectScaleLabels = (question) => {
  const text = (question.question || '').toLowerCase();
  const opts  = question.options || [];

  // Só processa se as opções são exatamente ['1','2','3','4','5']
  const numericOpts = opts.map(o => String(o).trim());
  const isScale5 = numericOpts.length === 5 &&
    numericOpts.every((o, i) => o === String(i + 1));

  if (!isScale5) return null;

  const isPortuguese = text.includes('você') || text.includes('voce');

  // Mapeamento por tipo de pergunta detectado no texto
  if (text.includes('probabilidade') || text.includes('provável') || text.includes('probable') || text.includes('recomendarías') || text.includes('recomendaria') || text.includes('recomendar')) {
    return isPortuguese ? {
      1: '1 — Nada provável',
      2: '2 — Pouco provável',
      3: '3 — Neutro',
      4: '4 — Provável',
      5: '5 — Muito provável',
    } : {
      1: '1 — Nada probable',
      2: '2 — Poco probable',
      3: '3 — Ni probable, ni improbable',
      4: '4 — Probable',
      5: '5 — Muy probable',
    };
  }
  if (text.includes('satisfeit') || text.includes('satisfaç') || text.includes('satisfech') || text.includes('satisfacci')) {
    return isPortuguese ? {
      1: '1 — Muito insatisfeito',
      2: '2 — Insatisfeito',
      3: '3 — Neutro',
      4: '4 — Satisfeito',
      5: '5 — Muito satisfeito',
    } : {
      1: '1 — Muy insatisfecho',
      2: '2 — Insatisfecho',
      3: '3 — Neutral',
      4: '4 — Satisfecho',
      5: '5 — Muy satisfecho',
    };
  }
  if (text.includes('frequ') || text.includes('frecuen') || text.includes('cuántas veces') || text.includes('con qué frecuencia') || text.includes('com que frequência')) {
    return isPortuguese ? {
      1: '1 — Nunca',
      2: '2 — Raramente',
      3: '3 — Às vezes',
      4: '4 — Frequentemente',
      5: '5 — Sempre',
    } : {
      1: '1 — Nunca',
      2: '2 — Raramente',
      3: '3 — A veces',
      4: '4 — Frecuentemente',
      5: '5 — Siempre',
    };
  }
  if (text.includes('concord') || text.includes('discord') || text.includes('acuerdo') || text.includes('desacuerdo')) {
    return isPortuguese ? {
      1: '1 — Discordo totalmente',
      2: '2 — Discordo',
      3: '3 — Neutro',
      4: '4 — Concordo',
      5: '5 — Concordo totalmente',
    } : {
      1: '1 — Totalmente en desacuerdo',
      2: '2 — En desacuerdo',
      3: '3 — Ni de acuerdo ni en desacuerdo',
      4: '4 — De acuerdo',
      5: '5 — Totalmente de acuerdo',
    };
  }
  if (text.includes('qualidade') || text.includes('avaliaria') || text.includes('avalia') || text.includes('calidad') || text.includes('calificación') || text.includes('calific') || text.includes('excelente')) {
    return isPortuguese ? {
      1: '1 — Muito ruim',
      2: '2 — Ruim',
      3: '3 — Regular',
      4: '4 — Bom',
      5: '5 — Excelente',
    } : {
      1: '1 — Muy malo',
      2: '2 — Malo',
      3: '3 — Regular',
      4: '4 — Bueno',
      5: '5 — Excelente',
    };
  }
  if (text.includes('importan') || text.includes('relevante') || text.includes('prioridade') || text.includes('prioridad')) {
    return isPortuguese ? {
      1: '1 — Nada importante',
      2: '2 — Pouco importante',
      3: '3 — Moderadamente importante',
      4: '4 — Importante',
      5: '5 — Muito importante',
    } : {
      1: '1 — Nada importante',
      2: '2 — Poco importante',
      3: '3 — Moderadamente importante',
      4: '4 — Importante',
      5: '5 — Muy importante',
    };
  }
  // Escala genérica
  return isPortuguese ? {
    1: '1 — Muito baixo',
    2: '2 — Baixo',
    3: '3 — Médio',
    4: '4 — Alto',
    5: '5 — Muito alto',
  } : {
    1: '1 — Muy bajo',
    2: '2 — Bajo',
    3: '3 — Medio',
    4: '4 — Alto',
    5: '5 — Muy alto',
  };
};

// Face emoji for 1-5 sentiment-style scales (satisfacción/calidad/acuerdo)
// — "poner la opción típica de los rostros... para demostrar el nivel de
// satisfacción" from the meeting. Deliberately narrower than
// detectScaleLabels: frequency/probability/importance scales don't read
// well as faces ("¿con qué frecuencia?" isn't a happy/sad question), so
// those keep text-only labels.
const SENTIMENT_EMOJIS = ['😠', '🙁', '😐', '🙂', '😄'];

const detectScaleEmoji = (question) => {
  const text = (question.question || '').toLowerCase();
  const opts = question.options || [];
  const numericOpts = opts.map(o => String(o).trim());
  const isScale5 = numericOpts.length === 5 && numericOpts.every((o, i) => o === String(i + 1));
  if (!isScale5) return null;

  const isSentiment =
    text.includes('satisfeit') || text.includes('satisfaç') || text.includes('satisfech') || text.includes('satisfacci') ||
    text.includes('concord') || text.includes('discord') || text.includes('acuerdo') || text.includes('desacuerdo') ||
    text.includes('qualidade') || text.includes('avaliaria') || text.includes('avalia') ||
    text.includes('calidad') || text.includes('calificación') || text.includes('calific') || text.includes('excelente');

  return isSentiment ? SENTIMENT_EMOJIS : null;
};

// ─── PROBLEMA 7: helpers ──────────────────────────────────────────────────────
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

const prevHasOtroSelected = (allQuestions, currentIndex, allResponses) => {
  if (currentIndex === 0) return false;
  const prev = allQuestions[currentIndex - 1];
  if (!prev) return false;
  const ans = allResponses[prev.questionId];
  const isMultiple = prev.multipleSelections === 'yes' || prev.multipleSelections === true;

  if (prev.otherOption) {
    if (isMultiple) return (ans?.selectedOptions ?? []).includes('other');
    return ans?.selectedOption === 'other';
  }
  const selected = isMultiple
    ? (Array.isArray(ans) ? ans : [])
    : (ans ? [ans] : []);
  return selected.some(s => typeof s === 'string' && ['otro', 'outro'].includes(s.toLowerCase()));
};

// ─── Componente ───────────────────────────────────────────────────────────────
const SurveyQuestion = ({
  question, selectionLimit, response, onResponseChange,
  // Contexto para condicional (problema 7)
  allResponses = {}, questionIndex = 0, allQuestions = [],
}) => {
  const { t } = useTranslation();
  const {
    isVerticalImage,
    getLengthLabel, getLengthConfig,
    handleTextChange, handleOptionChange, handleOtherTextChange,
    getCorrectedResponse, getOtherText,
    isResponseValid,
    isMultipleSelection,
    effectiveSelectionLimit,
    hasOtherOption,
    otherOptionText,
  } = useSurveyQuestionHandlers(question, response, onResponseChange);

  const limit = selectionLimit != null && !isNaN(Number(selectionLimit)) && Number(selectionLimit) > 0
    ? Number(selectionLimit)
    : effectiveSelectionLimit;

  const correctedResponse = getCorrectedResponse();
  const otherText = getOtherText();

  const currentCount = hasOtherOption
    ? (isMultipleSelection ? (response?.selectedOptions?.length ?? 0) : (response?.selectedOption ? 1 : 0))
    : (isMultipleSelection ? (Array.isArray(response) ? response.length : 0) : 0);

  const isAtLimit = limit != null && currentCount >= limit;
  const pct       = limit ? (currentCount / limit) * 100 : 0;

  // PROBLEMA 7: verificar se esta pergunta está oculta
  const isConditional  = isConditionalOnOtro(question);
  const showConditional = !isConditional || prevHasOtroSelected(allQuestions, questionIndex, allResponses);
  if (isConditional && !showConditional) return null; // Ocultar completamente

  // PROBLEMA 2: labels de escala
  const scaleLabels = detectScaleLabels(question);
  const scaleEmoji = detectScaleEmoji(question);
  const horizontalScale = isHorizontalScaleQuestion(question, isMultipleSelection, hasOtherOption);

  const isOptionSelected = (option) => {
    if (isMultipleSelection) return Array.isArray(correctedResponse) && correctedResponse.includes(option);
    return correctedResponse === option;
  };

  const canSelectMore = (option) => {
    if (!isMultipleSelection) return true;
    if (!limit) return true;
    return isOptionSelected(option) || currentCount < limit;
  };

  // O clique já é bloqueado no onClick (via `canSel &&`) antes de chegar aqui;
  // esta checagem é só uma segunda trava defensiva, sem alert nativo — o
  // aviso visual já aparece via LimitWarning/DisabledHint.
  const handleOptionWithLimit = (option) => {
    if (!isMultipleSelection) { handleOptionChange(option); return; }
    if (!canSelectMore(option)) return;
    handleOptionChange(option);
  };

  // question.required viene del backend como boolean o como string "yes"/"no"
  // — cualquier string no vacío (incluido "no") es truthy en JS, así que un
  // chequeo directo de `question.required` trataba "no" como obligatorio:
  // mostraba el badge "Obligatorio" Y marcaba el <textarea> como required en
  // el DOM, bloqueando el envío del formulario aunque la pregunta debía ser
  // opcional. Mismo criterio que ya usa isResponseValid en el handlers hook.
  const isRequired = question.required === true || question.required === 'yes';

  // type: 'info' es una pantalla de solo lectura (transición/anuncio entre
  // bloques) — ni pregunta de verdad ni respuesta que guardar, así que no
  // lleva badge de tipo, badge de obligatorio, ni el textarea: nada que
  // invite a escribir cuando no hay nada que contestar todavía.
  const isInfoScreen = question.type === 'info';

  // Badge de tipo
  const typeBadge = (() => {
    if (question.type === 'text') return { icon: <FaKeyboard size={12} />, label: t('surveyQuestion.typeOpenAnswer'), color: '#F5851F' };
    if (isMultipleSelection && limit) return { icon: <FaCheckCircle size={12} />, label: t('surveyQuestion.typeMultipleWithLimit', { limit }), color: '#D1453B' };
    if (isMultipleSelection) return { icon: <FaCheckCircle size={12} />, label: t('surveyQuestion.typeMultiple'), color: '#14B67C' };
    return { icon: <FaRegCircle size={12} />, label: t('surveyQuestion.typeSingle'), color: '#F5851F' };
  })();

  return (
    <QuestionContainer data-question-id={question.questionId}>
      {!isInfoScreen && (
        <QuestionHeaderRow>
          <TypeBadge $color={typeBadge.color}>{typeBadge.icon} {typeBadge.label}</TypeBadge>
          {isRequired && <RequiredBadge>{t('surveyQuestion.required')}</RequiredBadge>}
        </QuestionHeaderRow>
      )}

      <QuestionText>
        {question.question}
        {question.type === 'text' && (
          <small style={{ display: 'block', marginTop: '4px', color: '#6e6e8a', fontSize: '0.85rem' }}>
            {getLengthLabel()}
          </small>
        )}
      </QuestionText>

      {question.imagem && (
        <MediaContainer>
          <ResponsiveImage src={question.imagem} $isVertical={isVerticalImage} alt={question.question} loading="lazy" />
        </MediaContainer>
      )}
      {question.video && (
        <MediaContainer>
          <ResponsiveVideo>
            <iframe src={question.video} title={question.question}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen frameBorder="0" />
          </ResponsiveVideo>
        </MediaContainer>
      )}

      {/* ── Input de texto ── */}
      {question.type === 'text' && (() => {
        const cfg = getLengthConfig();
        const isValid = isResponseValid(response);
        const hasContent = (response || '').length > 0;
        return (
          <div>
            <InputFieldStyled
              as="textarea"
              style={{ resize: 'vertical', minHeight: question.answerLength === 'long' ? '120px' : question.answerLength === 'medium' ? '80px' : '48px' }}
              placeholder={t('surveyQuestion.textPlaceholder')}
              value={response || ''}
              onChange={handleTextChange}
              required={isRequired}
              $invalid={hasContent && !isValid ? true : undefined}
            />
            <CharacterCounter current={(response || '').length} max={cfg.max} min={cfg.min} />
          </div>
        );
      })()}

      {/* ── Opções múltiplas ── */}
      {question.type === 'multiple' && (
        <div>
          {isMultipleSelection && limit && (
            <>
              <LimitRow>
                <LimitTrack><LimitFill $pct={pct} /></LimitTrack>
                <LimitCount $atLimit={isAtLimit}>{currentCount}/{limit}</LimitCount>
              </LimitRow>
              {isAtLimit && (
                <LimitWarning>{t('surveyQuestion.limitReachedWarning')}</LimitWarning>
              )}
            </>
          )}

          <OptionsContainer $horizontal={horizontalScale}>
            {question.options.map((option, idx) => {
              const selected = isOptionSelected(option);
              const canSel   = canSelectMore(option);
              // PROBLEMA 2: usar label de escala se disponível
              const displayLabel = scaleLabels ? (scaleLabels[option] ?? option) : option;
              return (
                <OptionalItem key={idx} $selected={selected} $disabled={!canSel} $compact={horizontalScale}>
                  {scaleEmoji && <ScaleEmoji>{scaleEmoji[Number(option) - 1]}</ScaleEmoji>}
                  {isMultipleSelection
                    ? <StyledCheckbox type="checkbox" checked={selected} onChange={() => handleOptionWithLimit(option)} disabled={!canSel} />
                    : <RadioInput type="radio" name={`q-${question.questionId}`} checked={selected} onChange={() => handleOptionWithLimit(option)} />
                  }
                  <OptionLabel $selected={selected} $disabled={!canSel} $compact={horizontalScale}>
                    {displayLabel}
                    {!canSel && !selected && <DisabledHint>{t('surveyQuestion.limitReachedHint')}</DisabledHint>}
                  </OptionLabel>
                </OptionalItem>
              );
            })}

            {/* Opção Otro */}
            {hasOtherOption && (() => {
              const otherSelected = isOptionSelected('other');
              const canSelOther   = canSelectMore('other');
              return (
                <>
                  <OptionalItem $selected={otherSelected} $disabled={!canSelOther && !otherSelected}>
                    {isMultipleSelection
                      ? <StyledCheckbox type="checkbox" checked={otherSelected} onChange={() => handleOptionWithLimit('other')} disabled={!canSelOther && !otherSelected} />
                      : <RadioInput type="radio" name={`q-${question.questionId}`} checked={otherSelected} onChange={() => handleOptionWithLimit('other')} />
                    }
                    <OptionLabel $selected={otherSelected}>{otherOptionText}</OptionLabel>
                  </OptionalItem>
                  {otherSelected && (
                    <OtherInputWrapper>
                      <InputFieldStyled type="text" placeholder={t('surveyQuestion.otherPlaceholder')}
                        value={otherText}
                        onChange={(e) => handleOtherTextChange(e.target.value)}
                        autoFocus />
                    </OtherInputWrapper>
                  )}
                </>
              );
            })()}
          </OptionsContainer>
        </div>
      )}
    </QuestionContainer>
  );
};

export default SurveyQuestion;
