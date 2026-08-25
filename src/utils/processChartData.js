export const processChartData = (responses) => {
    const chartData = {};
  
    responses.forEach((response) => {
      const { question, answer } = response;
  
      if (!chartData[question]) {
        chartData[question] = {};
      }
  
      if (!chartData[question][answer]) {
        chartData[question][answer] = 0;
      }
  
      chartData[question][answer] += 1;
    });
  
    // Converte o objeto em um array para o gráfico
    return Object.keys(chartData).map((question) => {
      const answerCounts = chartData[question];
      // Total de respuestas de esta pregunta específica — no del total de
      // encuestados, porque preguntas condicionales/saltadas tienen menos
      // respuestas que el total de la encuesta.
      const totalForQuestion = Object.values(answerCounts).reduce((sum, c) => sum + c, 0);

      return {
        question,
        totalForQuestion,
        answers: Object.keys(answerCounts).map((answer) => ({
          answer,
          count: answerCounts[answer],
          percentage: totalForQuestion > 0
            ? Math.round((answerCounts[answer] / totalForQuestion) * 100)
            : 0,
        })),
      };
    });
  };