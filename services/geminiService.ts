
import { GoogleGenAI } from "@google/genai";

export const isGeminiConfigured = (): boolean => {
    if (typeof window !== 'undefined') {
        return !!localStorage.getItem('gemini_api_key');
    }
    return !!process.env.API_KEY;
}

const systemInstruction = `
Você é um assistente de IA especialista em análise de dados para uma empresa de regularização de imóveis e empreendimentos.
Sua função é fornecer insights claros, objetivos e acionáveis baseados nas perguntas dos usuários.
Responda de forma concisa e profissional. Use dados simulados quando necessário para ilustrar seus pontos.
Exemplo de pergunta: "Qual o status do processo da Construtora Alfa?"
Exemplo de resposta: "O processo REG-2024-001 da Construtora Alfa está 'Em Andamento'. A última atualização foi em 22/07/2024, sob responsabilidade de Ana Silva."
`;

export const generateText = async (prompt: string): Promise<string> => {
  const apiKey = typeof window !== 'undefined' ? localStorage.getItem('gemini_api_key') : process.env.API_KEY;
  if (!apiKey) {
    return "A funcionalidade de IA está desativada. Por favor, configure a chave de API do Gemini nas configurações.";
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: {
            systemInstruction: systemInstruction,
            temperature: 0.5,
            topP: 0.95,
        }
    });

    if (response.text) {
        return response.text;
    } else {
        return "Não foi possível obter uma resposta da IA. Tente novamente.";
    }

  } catch (error) {
    console.error("Gemini API error:", error);
    if (error instanceof Error && error.message.includes('API key not valid')) {
        return "Sua chave de API do Gemini parece ser inválida. Por favor, verifique-a na tela de Configurações.";
    }
    throw new Error("Falha ao comunicar com o serviço de IA.");
  }
};
