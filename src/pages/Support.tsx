import React, { useState, useRef, useEffect } from 'react';
import { HelpCircle, Send, Loader2, User, BrainCircuit, Sparkles, ArrowRight, MessageSquare, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { generateResearchResponse } from '../services/aiService';
import ReactMarkdown from 'react-markdown';
import { cn } from '../lib/utils';
import { useAuth } from '../hooks/useAuth';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export default function Support() {
  const [messages, setMessages] = useState<Message[]>(() => {
    const saved = localStorage.getItem('supportMessages');
    return saved ? JSON.parse(saved).map((m: any) => ({ ...m, timestamp: new Date(m.timestamp) })) : [
      {
        id: '1',
        role: 'assistant',
        content: "Greetings. I am your Neural Support Interface. How can I assist your academic journey today? I can help with research methodologies, citation styles, or general platform guidance.",
        timestamp: new Date()
      }
    ];
  });
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const { user } = useAuth();

  useEffect(() => {
    localStorage.setItem('supportMessages', JSON.stringify(messages));
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const prompt = `You are a helpful academic research assistant for the Campus Research Copilot platform. Provide support and guidance for the following user inquiry:
      
      User Inquiry: ${input}`;
      
      const result = await generateResearchResponse(prompt, 'Graduate', 'General', 'Executive Summary');
      
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: result.answer,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-[calc(100vh-12rem)] flex flex-col gap-12">
      <header className="flex flex-col gap-4 relative">
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center gap-3 text-accent font-bold text-xs uppercase tracking-[0.4em]"
        >
          <HelpCircle size={16} />
          Neural Assistance
        </motion.div>
        <h1 className="display-text text-white/5 absolute -top-16 -left-12 select-none pointer-events-none">Support</h1>
        <h1 className="text-7xl font-serif font-bold tracking-tight relative z-10">
          AI <span className="text-accent italic">Feedback</span>
        </h1>
        <p className="text-white/30 text-2xl font-light max-w-2xl">Direct interface for academic guidance and platform support.</p>
      </header>

      <div className="flex-1 bento-card flex flex-col overflow-hidden p-0">
        <div className="flex-1 overflow-y-auto p-12 space-y-12 scroll-smooth">
          <AnimatePresence mode="popLayout">
            {messages.map((m) => (
              <motion.div 
                key={m.id}
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                className={cn(
                  "flex gap-8 max-w-4xl",
                  m.role === 'user' ? "ml-auto flex-row-reverse" : ""
                )}
              >
                <div className={cn(
                  "w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0 border",
                  m.role === 'user' 
                    ? "bg-accent/10 border-accent/20 text-accent" 
                    : "bg-white/5 border-white/5 text-white/20"
                )}>
                  {m.role === 'user' ? <User size={24} /> : <BrainCircuit size={24} />}
                </div>
                <div className={cn(
                  "space-y-4",
                  m.role === 'user' ? "text-right" : ""
                )}>
                  <div className={cn(
                    "p-8 rounded-[2.5rem] text-lg font-light leading-relaxed",
                    m.role === 'user' 
                      ? "bg-accent text-white shadow-2xl shadow-accent/20" 
                      : "bg-white/5 border border-white/5 text-white/80"
                  )}>
                    <div className="prose prose-invert max-w-none">
                      <ReactMarkdown>{m.content}</ReactMarkdown>
                    </div>
                  </div>
                  <p className="text-[10px] uppercase tracking-[0.2em] font-bold text-white/10">
                    {m.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </motion.div>
            ))}
            {loading && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex gap-8"
              >
                <div className="w-14 h-14 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-center text-accent animate-pulse">
                  <Loader2 className="animate-spin" size={24} />
                </div>
                <div className="p-8 bg-white/5 border border-white/5 rounded-[2.5rem] flex items-center gap-4">
                  <div className="w-2 h-2 bg-accent rounded-full animate-bounce" />
                  <div className="w-2 h-2 bg-accent rounded-full animate-bounce [animation-delay:0.2s]" />
                  <div className="w-2 h-2 bg-accent rounded-full animate-bounce [animation-delay:0.4s]" />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          <div ref={scrollRef} />
        </div>

        <div className="p-12 bg-white/[0.02] border-t border-white/5">
          <form onSubmit={handleSend} className="relative group">
            <div className="absolute -inset-2 bg-accent/20 rounded-3xl blur-2xl opacity-0 group-focus-within:opacity-100 transition-all duration-700" />
            <div className="relative glass rounded-3xl p-3 flex items-center gap-4">
              <input 
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask your neural assistant..."
                className="flex-1 bg-transparent border-none focus:ring-0 px-8 py-4 text-xl font-serif text-white/90 placeholder:text-white/5"
              />
              <button 
                type="submit"
                disabled={!input.trim() || loading}
                className="w-16 h-16 bg-accent text-white rounded-2xl flex items-center justify-center hover:bg-accent/80 transition-all disabled:opacity-50 shadow-2xl shadow-accent/40 group overflow-hidden"
              >
                <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-500" />
                <ArrowRight className="group-hover:translate-x-1 transition-transform relative z-10" size={28} />
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
