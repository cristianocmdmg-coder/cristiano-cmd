import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { ChatMessage } from "../types";

// Initialize Gemini Client
// CRITICAL: API Key must be from process.env.API_KEY
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const MODEL_NAME = 'gemini-2.5-flash';

export const analyzeDeviceImage = async (base64Image: string, mimeType: string): Promise<string> => {
  try {
    const prompt = `
      Analise esta imagem de um smartphone. 
      1. Tente identificar o fabricante e o modelo provável.
      2. Descreva detalhadamente quaisquer danos físicos visíveis (tela trincada, carcaça amassada, bateria estufada, marcas de água, etc.).
      3. Com base no dano visível, sugira a peça de reposição provável (ex: Display Frontal, Tampa Traseira).
      
      Responda em formato Markdown claro e conciso, em Português do Brasil.
    `;

    const response: GenerateContentResponse = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType,
              data: base64Image,
            },
          },
          { text: prompt },
        ],
      },
    });

    return response.text || "Não foi possível analisar a imagem.";
  } catch (error) {
    console.error("Error analyzing image:", error);
    return "Erro ao processar a imagem com a IA. Verifique sua chave de API ou tente novamente.";
  }
};

export const getRepairDiagnosis = async (
  currentHistory: ChatMessage[],
  newMessage: string,
  deviceContext: string
): Promise<string> => {
  try {
    // Construct the conversation history for the model
    // We map our ChatMessage type to the format expected by the SDK if we were using chat.sendMessage, 
    // but here we are stateless for simplicity so we concatenate or use chat mode.
    // Let's use the chat helper for better context management.

    const chat = ai.chats.create({
      model: MODEL_NAME,
      config: {
        systemInstruction: `
          Você é um técnico sênior especialista em manutenção de celulares (Android e iPhone).
          Seu objetivo é ajudar outros técnicos ou usuários a diagnosticar problemas.
          
          Contexto do aparelho atual: ${deviceContext}
          
          Diretrizes:
          1. Faça perguntas para isolar o problema se a descrição for vaga.
          2. Sugira passos de diagnóstico (ex: testar consumo na fonte, verificar conector de carga).
          3. Sugira possíveis soluções e peças necessárias.
          4. Seja profissional, técnico, mas claro.
          5. Responda sempre em Português do Brasil.
        `,
      },
      history: currentHistory.map(msg => ({
        role: msg.role,
        parts: [{ text: msg.text }],
      })),
    });

    const response: GenerateContentResponse = await chat.sendMessage({
      message: newMessage,
    });

    return response.text || "Sem resposta da IA.";
  } catch (error) {
    console.error("Error in diagnosis chat:", error);
    return "Desculpe, ocorreu um erro ao consultar o assistente virtual.";
  }
};

export const generateRepairGuide = async (deviceModel: string, issue: string): Promise<string> => {
  try {
    const prompt = `
      Crie um guia passo-a-passo resumido para realizar o reparo do seguinte problema:
      Dispositivo: ${deviceModel}
      Problema: ${issue}
      
      Inclua:
      - Ferramentas necessárias.
      - Precauções de segurança (bateria, estática).
      - Passos principais.
      
      Formato: Markdown.
    `;

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
    });

    return response.text || "Não foi possível gerar o guia.";
  } catch (error) {
    console.error("Error generating guide:", error);
    return "Erro ao gerar o guia de reparo.";
  }
};
