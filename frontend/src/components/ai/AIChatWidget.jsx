import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, X, Send, Trash2, Bot, User } from 'lucide-react';
import { ROLES } from '../../constants/roles.js';
import { assistantService } from '../../services/assistantService.js';
import { cn } from '../../utils/cn.js';

const CITIZEN_PROMPTS = [
  'How do I report a pothole?',
  'Which category fits a broken streetlight?',
  'What does "Under Review" mean?',
];

const AUTHORITY_PROMPTS = [
  'Summarize pending critical incidents',
  'How is priority score calculated?',
  'Show department workload summary',
];

export function AIChatWidget({ role = ROLES.CITIZEN }) {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      sender: 'ai',
      text:
        role === ROLES.AUTHORITY
          ? 'Hi Officer — ask me to summarize live incidents, explain priority scores, or check department workload.'
          : 'Hi! I am CivicLens AI. Ask me how to report an issue, pick a category, or track your submissions.',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);

  const bottomRef = useRef(null);
  const prompts = role === ROLES.AUTHORITY ? AUTHORITY_PROMPTS : CITIZEN_PROMPTS;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping, isOpen]);

  const sendMessage = async (text) => {
    const trimmed = text.trim();
    if (!trimmed || isTyping) return;

    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, sender: 'user', text: trimmed, time },
    ]);
    setInput('');
    setIsTyping(true);

    try {
      const res = await assistantService.sendMessage({ message: trimmed, role });
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          sender: 'ai',
          text: res.reply || 'No response generated.',
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          sender: 'ai',
          text: err.message || 'Unable to reach CivicLens AI right now.',
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const clearChat = () => {
    setMessages((prev) => prev.slice(0, 1));
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.18 }}
            className="mb-3 w-[calc(100vw-2.5rem)] sm:w-[370px] h-[500px] bg-white rounded-2xl border border-[#E5E9F2] shadow-2xl flex flex-col overflow-hidden"
            role="dialog"
            aria-label="CivicLens AI Assistant"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-[#0F172A] to-[#1E1B4B] text-white px-4 py-3.5 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-[#4F46E5] text-white flex items-center justify-center">
                  <Sparkles className="w-4 h-4" aria-hidden="true" />
                </div>
                <div className="leading-tight">
                  <p className="font-[Manrope] font-bold text-sm">CivicLens AI</p>
                  <p className="text-[11px] text-[#C7D2FE] capitalize">{role} assistant</p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={clearChat}
                  title="Clear chat"
                  aria-label="Clear chat"
                  className="p-1.5 rounded-lg text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close assistant"
                  className="p-1.5 rounded-lg text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#F8FAFC]">
              {messages.map((msg) => {
                const isUser = msg.sender === 'user';
                return (
                  <div
                    key={msg.id}
                    className={cn('flex items-end gap-2', isUser && 'justify-end')}
                  >
                    {!isUser && (
                      <div className="w-7 h-7 rounded-full bg-[#0F172A] text-[#A5B4FC] flex items-center justify-center shrink-0">
                        <Bot className="w-3.5 h-3.5" aria-hidden="true" />
                      </div>
                    )}
                    <div
                      className={cn(
                        'max-w-[78%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed shadow-xs',
                        isUser
                          ? 'bg-[#4F46E5] text-white rounded-br-sm'
                          : 'bg-white text-[#0F172A] border border-[#E5E9F2] rounded-bl-sm'
                      )}
                    >
                      <p className="whitespace-pre-line">{msg.text}</p>
                      <p
                        className={cn(
                          'text-[10px] mt-1',
                          isUser ? 'text-indigo-100 text-right' : 'text-[#94A3B8]'
                        )}
                      >
                        {msg.time}
                      </p>
                    </div>
                    {isUser && (
                      <div className="w-7 h-7 rounded-full bg-[#EEF2FF] text-[#4F46E5] flex items-center justify-center shrink-0">
                        <User className="w-3.5 h-3.5" aria-hidden="true" />
                      </div>
                    )}
                  </div>
                );
              })}

              {isTyping && (
                <div className="flex items-center gap-2 text-xs text-[#64748B]">
                  <div className="w-7 h-7 rounded-full bg-[#0F172A] text-[#A5B4FC] flex items-center justify-center">
                    <Bot className="w-3.5 h-3.5" aria-hidden="true" />
                  </div>
                  <div className="bg-white border border-[#E5E9F2] rounded-2xl px-3.5 py-2 flex gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#4F46E5] animate-bounce" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#4F46E5] animate-bounce [animation-delay:120ms]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#4F46E5] animate-bounce [animation-delay:240ms]" />
                  </div>
                </div>
              )}

              <div ref={bottomRef} />
            </div>

            {/* Suggested Prompts */}
            <div className="px-3 py-2 bg-white border-t border-[#E5E9F2] flex gap-1.5 overflow-x-auto">
              {prompts.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => sendMessage(p)}
                  className="shrink-0 px-2.5 py-1 rounded-full bg-[#EEF2FF] hover:bg-[#E0E7FF] text-[#4F46E5] text-[11px] font-medium transition-colors cursor-pointer"
                >
                  {p}
                </button>
              ))}
            </div>

            {/* Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage(input);
              }}
              className="p-3 bg-white border-t border-[#E5E9F2] flex items-center gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask CivicLens AI..."
                className="flex-1 h-9 px-3 rounded-xl border border-[#E5E9F2] text-xs text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/25 focus:border-[#4F46E5]"
              />
              <button
                type="submit"
                disabled={!input.trim() || isTyping}
                aria-label="Send message"
                className="w-9 h-9 rounded-xl bg-[#4F46E5] text-white flex items-center justify-center hover:bg-[#4338CA] disabled:opacity-40 transition-colors cursor-pointer shrink-0"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Toggle Button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={isOpen ? 'Close CivicLens AI' : 'Open CivicLens AI'}
        className="w-13 h-13 rounded-2xl bg-gradient-to-br from-[#0F172A] to-[#4F46E5] text-white shadow-lg hover:shadow-xl hover:scale-[1.03] transition-all flex items-center justify-center cursor-pointer ml-auto"
      >
        {isOpen ? (
          <X className="w-5 h-5" aria-hidden="true" />
        ) : (
          <Sparkles className="w-5 h-5" aria-hidden="true" />
        )}
      </button>
    </div>
  );
}

export default AIChatWidget;