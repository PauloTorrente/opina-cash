import React from 'react';
import styled from 'styled-components';
import ResponseChart from "../../components/results/ResponseChart";
import CommentSection from '../../components/results/CommentSection';
import StatisticsSection from '../../components/results/StatisticsSection';
import { processChartData } from '../../utils/processChartData';
import { useTranslation } from '../../i18n/LanguageContext';
import { API_BASE_URL } from '../../config/apiBaseUrl';

const DetailsContainer = styled.div`
  padding: 2rem;
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 2rem;
`;

const Title = styled.h1`
  font-size: 2rem;
  font-weight: 700;
  color: #14251C;
  margin-bottom: 1rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const ExportButton = styled.button`
  background-color: #0F9A53;
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 5px;
  cursor: pointer;
  font-size: 1rem;
  transition: background-color 0.2s ease;

  &:hover {
    background-color: #0B6B3A;
  }
`;

const MainContent = styled.div`
  display: flex;
  gap: 2rem;
`;

const ChartsSection = styled.div`
  flex: 2;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1.5rem;
`;

const RightColumn = styled.div`
  flex: 1;
  max-width: 400px;
  display: flex;
  flex-direction: column;
  gap: 2rem;
`;

const ResultsDetails = ({ responses, survey }) => {
  const { t } = useTranslation();
  if (!survey) return <p>{t('resultsDetails.surveyNotFound')}</p>;

  // Processa as respostas para gráficos e comentários
  const processedResponses = responses.map(response => ({
    ...response,
    answer: response.answer.replace(/^"(.*)"$/, '$1'), // Remove as aspas extras
  }));

  const chartData = processChartData(processedResponses);
  const comments = processedResponses.filter(response => {
    const question = survey.questions.find(q => q.question === response.question);
    return question?.type === 'text';
  });

  // Função para exportar as respostas para Excel
  const handleExport = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/results/export/${survey.id}`, {
        credentials: 'include',
      });

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `responses_${survey.id}.xlsx`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      } else {
        console.error('Erro ao exportar respostas:', response.statusText);
        alert(t('resultsDetails.exportError'));
      }
    } catch (error) {
      console.error('Erro ao exportar respostas:', error);
      alert(t('resultsDetails.exportError'));
    }
  };

  return (
    <DetailsContainer>
      <Title>
        {survey.title}
        <ExportButton onClick={handleExport}>{t('resultsDetails.exportButton')}</ExportButton>
      </Title>
      <p>{survey.description}</p>

      {/* Layout de duas colunas */}
      <MainContent>
        {/* Gráficos à esquerda */}
        <ChartsSection>
          {chartData.map((data) => (
            <div key={data.question}>
              <h2>{data.question}</h2>
              <ResponseChart data={data.answers} />
            </div>
          ))}
        </ChartsSection>

        {/* Coluna à direita (estatísticas em cima e comentários embaixo) */}
        <RightColumn>
          <StatisticsSection responses={processedResponses} />
          {comments.length > 0 && <CommentSection comments={comments} />}
        </RightColumn>
      </MainContent>
    </DetailsContainer>
  );
};

export default ResultsDetails;