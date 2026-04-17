'use client';

import { useState, useEffect } from 'react';
import { X, Send } from 'lucide-react';
import { getNexusGuideResponse } from '@/lib/ai.adapter';

export default function AIAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{ role: 'user' | 'model', text: string }[]>([
    { role: 'model', text: 'مرحباً بك في مستشاري نيكسوس! أنا "دليل النكسوس"، كيف يمكنني مساعدتك اليوم؟' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const handleOpen = () => setIsOpen(true);
    window.addEventListener('open-nexus-guide', handleOpen);
    return () => window.removeEventListener('open-nexus-guide', handleOpen);
  }, []);

  const suggestions = [
    "كيف تعمل المنصة؟",
    "أريد استشارة طبية",
    "كيف أجد خبيراً قانونياً؟"
  ];

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsLoading(true);

    try {
      // Format history for Gemini
      const history = messages.map(m => ({
        role: m.role,
        parts: [{ text: m.text }]
      }));

      const response = await getNexusGuideResponse(userMsg, history);
      setMessages(prev => [...prev, { role: 'model', text: response || 'عذراً، حدث خطأ.' }]);
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { role: 'model', text: 'حدث خطأ في الاتصال. يرجى المحاولة لاحقاً.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Nexus Guide (Floating AI Assistant) */}
      <div className={`fixed bottom-8 left-8 z-[60] ${isOpen ? 'hidden' : 'block'}`}>
        <div className="relative group">
          <div className="absolute inset-0 bg-primary-container blur-2xl opacity-20 group-hover:opacity-40 transition-opacity"></div>
          <button 
            onClick={() => setIsOpen(true)}
            className="relative w-16 h-16 bg-surface-container border border-primary-container/50 rounded-full flex items-center justify-center shadow-2xl hover:scale-105 active:scale-95 transition-all"
          >
            <span className="material-symbols-outlined text-primary-container text-3xl" style={{fontVariationSettings: "'FILL' 1"}}>auto_awesome</span>
          </button>
          {/* Guide Bubble Tooltip */}
          <div className="absolute bottom-20 left-0 w-48 bg-surface-container border border-outline-variant/20 p-4 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none translate-y-4 group-hover:translate-y-0 duration-300">
            <p className="text-xs text-on-surface leading-tight font-['Tajawal']">كيف يمكنني مساعدتك في إدارة أوراكل اليوم؟</p>
            <div className="absolute -bottom-2 left-6 w-4 h-4 bg-surface-container border-r border-b border-outline-variant/20 rotate-45"></div>
          </div>
        </div>
      </div>

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-6 left-6 w-[350px] h-[500px] max-h-[80vh] max-w-[calc(100vw-3rem)] bg-surface-container/90 backdrop-blur-xl rounded-2xl flex flex-col overflow-hidden z-[70] shadow-2xl border border-primary-container/30">
          {/* Header */}
          <div className="p-4 border-b border-outline-variant/20 bg-surface-container-high flex justify-between items-center">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-primary-container/20 flex items-center justify-center text-primary-container">
                <span className="material-symbols-outlined text-sm" style={{fontVariationSettings: "'FILL' 1"}}>auto_awesome</span>
              </div>
              <div>
                <h3 className="font-bold text-sm text-primary">دليل النكسوس</h3>
                <p className="text-[10px] text-primary-container">مساعدك الذكي</p>
              </div>
            </div>
            <button onClick={() => setIsOpen(false)} className="text-on-surface-variant hover:text-primary">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 hide-scrollbar">
            {messages.length === 1 && (
              <div className="grid grid-cols-1 gap-2 mb-4">
                {suggestions.map((s, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      setInput(s);
                      // Optionally trigger send immediately
                    }}
                    className="text-right p-3 text-xs bg-primary-container/10 border border-primary-container/20 rounded-xl text-primary hover:bg-primary-container/20 transition-colors font-['Tajawal']"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
            {messages.map((msg, idx) => (
              <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] p-3 rounded-2xl text-sm font-['Tajawal'] ${
                  msg.role === 'user' 
                    ? 'bg-primary-container text-on-primary-container rounded-bl-none' 
                    : 'bg-surface-container-highest border border-outline-variant/20 text-on-surface rounded-br-none'
                }`}>
                  {msg.text}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-surface-container-highest border border-outline-variant/20 p-3 rounded-2xl rounded-br-none flex gap-1">
                  <div className="w-2 h-2 rounded-full bg-primary-container animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="w-2 h-2 rounded-full bg-primary-container animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="w-2 h-2 rounded-full bg-primary-container animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            )}
          </div>

          {/* Input */}
          <div className="p-3 border-t border-outline-variant/20 bg-surface-container-high">
            <div className="flex gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="اسألني أي شيء..."
                className="flex-1 bg-surface-container border border-outline-variant/30 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-primary-container/50 text-on-surface font-['Tajawal']"
              />
              <button
                onClick={handleSend}
                disabled={!input.trim() || isLoading}
                className="p-2 rounded-xl bg-primary-container/10 text-primary-container hover:bg-primary-container/20 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <Send className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}