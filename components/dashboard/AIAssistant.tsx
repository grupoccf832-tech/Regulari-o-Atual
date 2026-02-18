
import React, { useState, useRef, useEffect } from 'react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Icon from '../ui/Icon';
import Spinner from '../ui/Spinner';
import { generateText, isGeminiConfigured } from '../../services/geminiService';
import { useAuth } from '../../hooks/useAuth';

interface Message {
  sender: 'user' | 'bot';
  text: string;
}

const AIAssistant: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isConfigured, setIsConfigured] = useState(false);
  const { user } = useAuth();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);
  
  useEffect(() => {
    const checkConfig = () => {
        const configured = isGeminiConfigured();
        setIsConfigured(configured);
        let initialMessage = `Olá ${user?.name}! Sou seu assistente de gestão. Como posso ajudar a analisar seus dados hoje?`;
        if (!configured) {
            initialMessage = `Olá ${user?.name}! Para ativar o assistente de IA, por favor, adicione sua chave de API do Google Gemini na tela de 'Configurações' > 'Integrações'.`;
        }
        setMessages([{ sender: 'bot', text: initialMessage }]);
    };
    checkConfig();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const handleSendMessage = async () => {
    if (input.trim() === '' || isLoading || !isConfigured) return;

    const userMessage: Message = { sender: 'user', text: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const botResponse = await generateText(input);
      const botMessage: Message = { sender: 'bot', text: botResponse };
      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      const errorMessage: Message = {
        sender: 'bot',
        text: 'Desculpe, não consegui processar sua solicitação. Verifique se sua chave de API do Gemini está correta e tente novamente.'
      };
      setMessages(prev => [...prev, errorMessage]);
      console.error("Error calling Gemini API:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-full flex flex-col">
      <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-6">Assistente IA</h2>
      <Card className="flex-1 flex flex-col">
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((msg, index) => (
            <div key={index} className={`flex items-start gap-3 ${msg.sender === 'user' ? 'justify-end' : ''}`}>
              {msg.sender === 'bot' && (
                <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
                  <Icon name="bot" className="w-5 h-5 text-primary-text" />
                </div>
              )}
              <div className={`max-w-xs md:max-w-md lg:max-w-2xl rounded-lg px-4 py-2 ${msg.sender === 'user' ? 'bg-primary text-primary-text' : 'bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white'}`}>
                <p className="whitespace-pre-wrap">{msg.text}</p>
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
                <Icon name="bot" className="w-5 h-5 text-primary-text" />
              </div>
              <div className="max-w-xs md:max-w-md lg:max-w-2xl rounded-lg px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white">
                <Spinner size="sm" />
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
        <div className="p-4 border-t border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
              placeholder={isConfigured ? "Pergunte sobre seus processos..." : "Configure a API Key para começar"}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary sm:text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white"
              disabled={isLoading || !isConfigured}
            />
            <Button onClick={handleSendMessage} disabled={isLoading || !isConfigured}>
              <Icon name="send" className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default AIAssistant;
