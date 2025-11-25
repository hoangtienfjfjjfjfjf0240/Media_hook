import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI, Chat, GenerateContentResponse } from "@google/genai";
import { Send, User, Bot, Loader2, RefreshCw } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface Props {
  apiKey: string;
}

interface Message {
  role: 'user' | 'model';
  text: string;
}

export default function ChatBot({ apiKey }: Props) {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const chatSessionRef = useRef<Chat | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initialize Chat Session
  useEffect(() => {
    const ai = new GoogleGenAI({ apiKey });
    chatSessionRef.current = ai.chats.create({
      model: 'gemini-3-pro-preview',
      config: {
        systemInstruction: 'Bạn là một trợ lý AI hữu ích bên trong ứng dụng MediaHook.',
      },
    });
  }, [apiKey]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!input.trim() || !chatSessionRef.current) return;

    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setLoading(true);

    try {
      let fullText = '';
      const result = await chatSessionRef.current.sendMessageStream({ message: userMsg });
      
      // Temporary message for streaming
      setMessages(prev => [...prev, { role: 'model', text: '' }]);

      for await (const chunk of result) {
        const c = chunk as GenerateContentResponse;
        if (c.text) {
          fullText += c.text;
          setMessages(prev => {
            const newArr = [...prev];
            newArr[newArr.length - 1] = { role: 'model', text: fullText };
            return newArr;
          });
        }
      }
    } catch (error) {
      setMessages(prev => [...prev, { role: 'model', text: "Xin lỗi, tôi gặp lỗi khi xử lý yêu cầu của bạn." }]);
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setMessages([]);
    const ai = new GoogleGenAI({ apiKey });
    chatSessionRef.current = ai.chats.create({
        model: 'gemini-3-pro-preview',
        config: { systemInstruction: 'Bạn là một trợ lý AI hữu ích.' }
    });
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-0 overflow-hidden h-[700px] flex flex-col">
       {/* Header */}
       <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50">
            <div>
                <h2 className="text-xl font-bold text-[#1A2B6B] flex items-center gap-2">
                    <Bot className="text-[#304FFE]" /> Trò Chuyện Gemini 3 Pro
                </h2>
                <p className="text-sm text-gray-500">Suy luận và trò chuyện nâng cao.</p>
            </div>
            <button 
                onClick={handleClear}
                className="text-gray-400 hover:text-[#304FFE] p-2 hover:bg-white rounded-full transition-all" 
                title="Bắt đầu lại"
            >
                <RefreshCw size={20} />
            </button>
       </div>

       {/* Messages Area */}
       <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {messages.length === 0 && (
                <div className="h-full flex flex-col items-center justify-center text-gray-400 opacity-50">
                    <MessageSquare size={64} className="mb-4" />
                    <p>Bắt đầu cuộc trò chuyện...</p>
                </div>
            )}
            {messages.map((msg, idx) => (
                <div key={idx} className={`flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 
                        ${msg.role === 'user' ? 'bg-[#1A2B6B] text-white' : 'bg-[#304FFE] text-white'}`}>
                        {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
                    </div>
                    <div className={`max-w-[80%] p-4 rounded-2xl text-sm leading-relaxed shadow-sm
                        ${msg.role === 'user' 
                            ? 'bg-[#1A2B6B] text-white rounded-tr-none' 
                            : 'bg-gray-50 text-gray-800 rounded-tl-none border border-gray-100'}`}>
                        <ReactMarkdown>{msg.text}</ReactMarkdown>
                    </div>
                </div>
            ))}
            {loading && (
                 <div className="flex gap-4">
                    <div className="w-8 h-8 rounded-full bg-[#304FFE] text-white flex items-center justify-center flex-shrink-0">
                        <Bot size={16} />
                    </div>
                    <div className="bg-gray-50 p-4 rounded-2xl rounded-tl-none border border-gray-100 flex items-center gap-2">
                        <Loader2 className="animate-spin text-[#304FFE]" size={16} />
                        <span className="text-sm text-gray-500">Đang suy nghĩ...</span>
                    </div>
                 </div>
            )}
            <div ref={messagesEndRef} />
       </div>

       {/* Input Area */}
       <div className="p-6 bg-white border-t border-gray-100">
            <form onSubmit={handleSend} className="relative">
                <input 
                    type="text" 
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Nhập tin nhắn của bạn..."
                    className="w-full h-14 pl-6 pr-14 rounded-xl border border-gray-200 focus:border-[#304FFE] focus:ring-1 focus:ring-[#304FFE] outline-none"
                    disabled={loading}
                />
                <button 
                    type="submit" 
                    disabled={!input.trim() || loading}
                    className="absolute right-2 top-2 h-10 w-10 bg-[#304FFE] text-white rounded-lg flex items-center justify-center hover:bg-[#1A2B6B] disabled:bg-gray-300 transition-colors"
                >
                    <Send size={18} />
                </button>
            </form>
       </div>
    </div>
  );
}

import { MessageSquare } from 'lucide-react';