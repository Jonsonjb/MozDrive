import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Bot, Send, Smartphone, MessageCircle, AlertTriangle, HelpCircle, ExternalLink, Trash2, Cpu } from 'lucide-react';

interface ChatMessage {
  role: 'user' | 'model' | 'system';
  content: string;
}

export function NetekIA() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'model',
      content: "Olá! Sou o assistente inteligente para o Código da Estrada e trânsito em Moçambique. Estou aqui para responder de forma direta e descomplicada sobre multas, procedimentos de condução ou o uso do aplicativo. Como posso ajudar-lhe hoje?"
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  // Auto scroll to latest messages
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, loading]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    const queryStr = input.trim();
    if (!queryStr) return;

    setInput('');
    const userMsg: ChatMessage = { role: 'user', content: queryStr };
    setMessages(prev => [...prev, userMsg]);
    setLoading(true);

    try {
      const response = await fetch('/api/gemini/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          messages: [...messages, userMsg]
        })
      });

      if (!response.ok) {
        throw new Error("Erro de comunicação com o servidor de IA");
      }

      const data = await response.json();
      
      setMessages(prev => [...prev, {
        role: 'model',
        content: data.text || "Sem resposta do assistente inteligente."
      }]);

    } catch (err: any) {
      console.error("Erro ao comunicar com o chat de IA:", err);
      setMessages(prev => [...prev, {
        role: 'model',
        content: "Oops! Tivemos uma pequena oscilação ao comunicar com a nossa IA. Caso tenha dúvidas urgentes, por favor consulte as diretrizes oficiais do Código da Estrada."
      }]);
    } finally {
      setLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([
      {
        role: 'model',
        content: "Histórico de conversa limpo com sucesso. Sou o assistente virtual para legislação e conduta rodoviária em Moçambique. Sinta-se à vontade para perguntar."
      }
    ]);
  };

  return (
    <div className="frosted-glass rounded-3xl p-6.5 flex flex-col h-[650px] relative overflow-hidden justify-between">
      
      {/* Top assistente header bar */}
      <div className="flex justify-between items-center border-b border-white/10 pb-4 shrink-0">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-[#00D4B2]/10 border border-[#00D4B2]/30 rounded-full flex items-center justify-center text-[#00D4B2]">
            <Bot className="w-5.5 h-5.5 animate-pulse" />
          </div>
          <div>
            <h3 className="text-white font-black text-sm uppercase tracking-wide flex items-center space-x-1.5">
              <span>IA Inteligência Rodoviária</span>
              <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block animate-ping" />
            </h3>
            <p className="text-[10px] text-gray-500 font-mono tracking-wider uppercase">Assistente inteligente de Moçambique</p>
          </div>
        </div>

        {/* Clear chat button */}
        <button
          onClick={clearChat}
          title="Limpar Conversa"
          className="p-2 rounded-xl bg-white/5 border border-white/5 hover:border-red-500/30 hover:bg-red-500/10 text-gray-400 hover:text-red-400 transition-all cursor-pointer"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      {/* Messages layout viewport */}
      <div className="flex-1 overflow-y-auto py-5 px-1 space-y-4 max-h-[460px] pr-2 scrollbar-thin">
        {messages.map((m, idx) => {
          const isModel = m.role === 'model';
          return (
            <div
              key={idx}
              className={`flex items-start space-x-3 ${isModel ? 'justify-start' : 'justify-end'}`}
            >
              {isModel && (
                <div className="w-8 h-8 rounded-full bg-[#00D4B2]/10 text-[#00D4B2] border border-[#00D4B2]/30 flex items-center justify-center shrink-0 mt-1 select-none text-xs">
                  Mz
                </div>
              )}
              
              <div
                className={`p-4 rounded-2xl max-w-[85%] text-xs sm:text-sm leading-relaxed ${
                  isModel
                    ? 'bg-[#1C2541]/70 border border-white/5 text-gray-100 rounded-tl-none font-medium'
                    : 'bg-gradient-to-r from-[#00D4B2]/90 to-blue-500/90 text-[#0B132B] font-extrabold rounded-tr-none shadow-md'
                }`}
              >
                {m.content}
              </div>

              {!isModel && (
                <div className="w-8 h-8 rounded-full bg-blue-600/10 text-blue-400 border border-blue-600/30 flex items-center justify-center shrink-0 mt-1 select-none text-xs font-mono font-bold">
                  Tu
                </div>
              )}
            </div>
          );
        })}

        {loading && (
          <div className="flex items-center space-x-3 justify-start">
            <div className="w-8 h-8 rounded-full bg-[#00D4B2]/10 text-[#00D4B2] border border-[#00D4B2]/30 flex items-center justify-center shrink-0 text-xs animate-spin">
              <Cpu className="w-4 h-4" />
            </div>
            <div className="bg-[#1C2541]/50 border border-white/5 p-3 rounded-2xl rounded-tl-none text-xs text-gray-400 font-mono italic flex items-center space-x-2">
              <span className="w-1.5 h-1.5 rounded-full bg-gray-500 animate-bounce" style={{ animationDelay: '0ms' }} />
              <span className="w-1.5 h-1.5 rounded-full bg-gray-500 animate-bounce" style={{ animationDelay: '150ms' }} />
              <span className="w-1.5 h-1.5 rounded-full bg-gray-500 animate-bounce" style={{ animationDelay: '300ms' }} />
              <span>IA formulando resposta direta...</span>
            </div>
          </div>
        )}

        <div ref={scrollRef} />
      </div>

      {/* Suggestion Quick Chips */}
      <div className="py-2.5 shrink-0 flex flex-wrap gap-2 overflow-x-auto select-none border-t border-white/5 mt-auto">
        <span className="text-[10px] text-gray-500 font-mono uppercase tracking-wider self-center mr-1">Tópicos recomendados:</span>
        <button
          onClick={() => setInput("Qual é o valor da multa por conduzir alcoolizado?")}
          className="bg-white/5 hover:bg-white/10 hover:border-gray-600 border border-white/5 rounded-full py-1 px-3 text-[10px] text-gray-300 transition-colors"
        >
          🍺 Multa por Álcool
        </button>
        <button
          onClick={() => setInput("O que fazer se desrespeitar cinto de segurança no carro?")}
          className="bg-white/5 hover:bg-white/10 hover:border-gray-600 border border-white/5 rounded-full py-1 px-3 text-[10px] text-gray-300 transition-colors"
        >
          🛡️ Cinto Regulamentos
        </button>
        <button
          onClick={() => setInput("Como renovar a minha carta de condução oficial?")}
          className="bg-white/5 hover:bg-white/10 hover:border-gray-600 border border-white/5 rounded-full py-1 px-3 text-[10px] text-gray-300 transition-colors"
        >
          📋 Renovação de Carta
        </button>
      </div>

      {/* Message input formulate form */}
      <form onSubmit={handleSendMessage} className="flex gap-3 mt-2 shrink-0">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Faça uma pergunta direta, sem burocracias à IA..."
          disabled={loading}
          className="flex-1 bg-[#0B132B]/80 hover:bg-[#0B132B]/95 focus:bg-[#0B132B] text-white placeholder-gray-500 py-3.5 px-4.5 rounded-2xl border border-white/5 focus:border-[#00D4B2]/70 focus:outline-none text-xs sm:text-sm font-semibold transition-all"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="bg-[#00D4B2] text-[#0B132B] hover:bg-[#00bda0] disabled:opacity-40 disabled:cursor-not-allowed p-4 rounded-2xl shrink-0 flex items-center justify-center transition-all shadow-[#00D4B2]/15 shadow-md cursor-pointer hover:scale-[1.03]"
        >
          <Send className="w-5 h-5" />
        </button>
      </form>

    </div>
  );
}
