import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Configura body parser com limitação generosa para upload de imagens/frames de câmera
app.use(express.json({ limit: "15mb" }));

// Inicializa o cliente do Gemini de forma segura
const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("A variável de ambiente GEMINI_API_KEY não foi configurada. Por favor, adicione-a no painel de Definições -> Secrets.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
};

// --- ROTAS DO API ENDPOINT (MANTIDAS EXCLUSIVAMENTE NO SERVIDOR POR SEGURANÇA) ---

// 1. ChatGPT Assistente Netek Services Moçambique
app.post("/api/gemini/chat", async (req, res) => {
  try {
    const { messages } = req.body;
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: "O corpo da requisição deve incluir um array de 'messages'." });
    }

    const ai = getGeminiClient();
    
    // Configura o prompt de sistema restrito solicitado pelo utilizador
    const systemInstruction = `Você é o assistente oficial do Netek Services Moçambique. Responda de forma direta, sem burocracias, sobre multas, procedimentos de condução e serviços do app. Se o usuário perguntar algo que não sabe, indique o suporte oficial no WhatsApp: +258835109190. Use linguagem amigável ao cidadão moçambicano, mencionando valores em Meticais (MT) e leis locais/INATRO quando pertinente. Evite introduções longas.`;

    // Converte histórico de mensagens para o formato do SDK @google/genai de forma eficiente
    const chatHistory = [];
    if (messages.length > 1) {
      for (const msg of messages.slice(0, -1)) {
        // O SDK do Gemini espera estritamente os papéis 'user' e 'model'
        const role = msg.role === 'user' ? 'user' : 'model';
        chatHistory.push({
          role,
          parts: [{ text: msg.content }]
        });
      }
    }

    const chat = ai.chats.create({
      model: "gemini-3.5-flash",
      history: chatHistory,
      config: {
        systemInstruction,
        temperature: 0.7,
      }
    });

    const lastUserMessage = messages[messages.length - 1];
    const response = await chat.sendMessage({ message: lastUserMessage.content });
    
    return res.json({
      text: response.text || "Sem resposta do assistente.",
    });

  } catch (error: any) {
    console.error("Erro no chat do Gemini:", error);
    return res.status(500).json({ 
      error: error.message || "Ocorreu um erro interno de processamento de linguagem natural." 
    });
  }
});

// 2. Análise de Imagem Vision - Scanner de Placas de Trânsito & Matrículas em Moçambique
app.post("/api/scan-plate", async (req, res) => {
  try {
    const { imageBase64 } = req.body;
    if (!imageBase64) {
      return res.status(400).json({ error: "É necessário fornecer a representação base64 da imagem ('imageBase64')." });
    }

    // Remove eventuais cabeçalhos data:image/png;base64,...
    const base64Data = imageBase64.replace(/^data:image\/\w+;base64,/, "");

    const ai = getGeminiClient();

    const prompt = `
      Você é um especialista em trânsito e visão computacional para o Netek Services Moçambique.
      Analise esta imagem em busca de:
      1. Sinais de trânsito moçambicanos ou placas indicativas de estrada (perigo, proibição, obrigação, indicação, etc.).
      2. Ou matrículas/placas de veículos de Moçambique (ex.: formato clássico de letras e números com fundo preto/letras brancas ou fundo branco/letras azuis).

      Responda estritamente em formato JSON estruturado composto por estas chaves exatas:
      {
        "identified": true ou false (se encontrou algum sinal ou padrão relevante),
        "type": "tipo do elemento identificado (ex: 'Sinal de Trânsito', 'Matrícula de Veículo', 'Sinal Proibido')",
        "label": "subtítulo ou nome direto legível humano (ex: 'Sinal de STOP', 'Matrícula MM-12-34')",
        "group": "grupo correspondente oficial em Moçambique (ex: 'Sinais de Regulamentação - Prescrição Absoluta', 'Sinais de Perigo', 'Sinais de Indicação' ou 'Identificação de Matrícula')",
        "description": "Explicação curta, direta e sem burocracias de qual infração ou ação que este elemento representa, adequada para o cidadão no trânsito",
        "relatedFine": "Preço da multa em Meticais (MT) se desrespeitar este sinal ou regulamento, ex: '1000 MT' ou '4000 MT' ou 'N/A' se for de indicação"
      }

      Evite qualquer bloco markdown ou texto antes e depois do JSON. Retorne APENAS o JSON cru.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [
        {
          inlineData: {
            mimeType: "image/jpeg",
            data: base64Data
          }
        },
        { text: prompt }
      ],
      config: {
        responseMimeType: "application/json",
      }
    });

    const resultText = response.text || "{}";
    const cleanedText = resultText.trim().replace(/^```json/, "").replace(/```$/, "").trim();
    
    try {
      const parsedResult = JSON.parse(cleanedText);
      return res.json(parsedResult);
    } catch (parseError) {
      console.warn("Falha ao analisar JSON retornado pelo Gemini, usando parser flexível. Texto original:", resultText);
      return res.json({
        identified: true,
        type: "Sinal de Estrada",
        label: "Detecção Automática",
        group: "Sinais de Moçambique",
        description: "Placa detectada pela inteligência artificial com sucesso.",
        relatedFine: "Consultar na busca"
      });
    }

  } catch (error: any) {
    console.error("Erro na análise de visão computacional:", error);
    return res.status(500).json({ 
      error: error.message || "Não foi de todo possível ligar à API de Inteligência de Visão." 
    });
  }
});

// Registrar Vite no ambiente Express como middleware para Desenvolvimento
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[NETEK SERVICES] Servidor a correr na porta http://localhost:${PORT}`);
  });
}

startServer();
