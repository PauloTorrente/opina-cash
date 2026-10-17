import React from 'react';
import styled from 'styled-components'; 
import { motion } from 'framer-motion';
import { useTranslation } from '../../i18n/LanguageContext';

// Animation variants for the container (fade in with slide-up effect)
const containerVariants = {
  hidden: { opacity: 0, y: 20 }, // Initially hidden and slightly moved down
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } }, // Fade in and slide up
};

// Animation variants for each item (fade in with slide-right effect)
const itemVariants = {
  hidden: { opacity: 0, x: -20 }, // Initially hidden and slightly moved to the left
  visible: { opacity: 1, x: 0, transition: { duration: 0.5 } }, // Fade in and slide to the right
};

// Styled container for the statistics section
const Container = styled(motion.div)`
  background-color: #ffffff; // White background for the section
  border-radius: 12px; // Rounded corners for the container
  padding: 1.5rem; // Padding around the content
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1); // Soft shadow around the container
`;

// Styled title for the statistics section
const Title = styled.h2`
  font-size: 1.5rem; // Size of the title text
  font-weight: 600; // Make the title bold
  color: #14251C; // Dark color for the title
  margin-bottom: 1.5rem; // Space below the title
`;

// Styled item for each statistic
const StatItem = styled(motion.div)`
  margin-bottom: 1.25rem; // Space between stat items
  padding: 1rem; // Padding inside each stat item
  background-color: #EEF3EA; // Light gray background for the item
  border-radius: 8px; // Rounded corners for each item
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05); // Light shadow around the item
`;

// Styled label for each stat
const StatLabel = styled.span`
  font-size: 1rem; // Size of the label text
  color: #566258; // Medium gray color for the label
  display: block; // Make it a block element for spacing
  margin-bottom: 0.5rem; // Space below the label
`;

// Styled value for each stat
const StatValue = styled.span`
  font-size: 1.25rem; // Larger size for the value
  font-weight: 500; // Semi-bold text for the value
  color: #14251C; // Dark color for the value
`;

// Una fila del desglose: opción de respuesta + su porcentaje sobre el total
// de esa pregunta (no el total de encuestados — preguntas condicionales u
// omitidas tienen menos respuestas que el total de la encuesta).
const BreakdownRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.75rem;
  padding: 0.4rem 0;
  font-size: 0.92rem;
  color: #566258;

  &:not(:last-child) {
    border-bottom: 1px solid #E1E8DD;
  }
`;

const BreakdownPct = styled.span`
  font-weight: 700;
  color: #0F9A53;
  white-space: nowrap;
`;

const StatisticsSection = ({ responses }) => {
  const { t } = useTranslation();
  // Calculate total responses
  const totalResponses = responses.length;

  // Group responses by question
  const responsesByQuestion = responses.reduce((acc, response) => {
    if (!acc[response.question]) {
      acc[response.question] = [];
    }
    acc[response.question].push(response.answer); // Collect answers for each question
    return acc;
  }, {});

  // Para cada pregunta, el porcentaje de cada respuesta distinta (ej: qué
  // % dijo "Sí" y qué % dijo "No") — no solo la más común, todas.
  const breakdownByQuestion = Object.keys(responsesByQuestion).map(question => {
    const answers = responsesByQuestion[question];
    const answerCounts = answers.reduce((acc, answer) => {
      acc[answer] = (acc[answer] || 0) + 1;
      return acc;
    }, {});
    const totalForQuestion = answers.length;
    const breakdown = Object.entries(answerCounts)
      .map(([answer, count]) => ({
        answer,
        count,
        percentage: totalForQuestion > 0 ? Math.round((count / totalForQuestion) * 100) : 0,
      }))
      .sort((a, b) => b.count - a.count);
    return { question, breakdown };
  });

  return (
    <Container
      variants={containerVariants} // Apply the container animation
      initial="hidden"
      animate="visible"
    >
      <Title>{t('statisticsSection.title')}</Title> {/* Title of the statistics section */}

      <StatItem variants={itemVariants}> {/* Animation for each stat item */}
        <StatLabel>{t('statisticsSection.totalResponses')}</StatLabel> {/* Label for total responses */}
        <StatValue>{totalResponses}</StatValue> {/* Display total responses */}
      </StatItem>

      {/* Desglose por porcentaje de cada respuesta, para todas las preguntas */}
      {breakdownByQuestion.map((item, index) => (
        <StatItem key={index} variants={itemVariants}>
          <StatLabel>{t('statisticsSection.breakdownFor', { question: item.question })}</StatLabel>
          {item.breakdown.map((entry) => (
            <BreakdownRow key={entry.answer}>
              <span>{entry.answer}</span>
              <BreakdownPct>{entry.percentage}% ({entry.count})</BreakdownPct>
            </BreakdownRow>
          ))}
        </StatItem>
      ))}
    </Container>
  );
};

export default StatisticsSection;
