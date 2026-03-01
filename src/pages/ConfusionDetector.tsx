import React, { useState } from 'react';
import { AlertCircle, BrainCircuit, Sparkles, ArrowRight, Loader2, Zap, HelpCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { generateResearchResponse } from '../services/aiService';
import ReactMarkdown from 'react-markdown';
import { cn } from '../lib/utils';

export default function ConfusionDetector() {
  const [text, setText] = useState(() => localStorage.getItem('confusion_text') || '');
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState<any>(() => {
    const saved = localStorage.getItem('confusion_analysis');
    return saved ? JSON.parse(saved) : null;
  });

  React.useEffect(() => {
    localStorage.setItem('confusion_text', text);
    if (analysis) {
      localStorage.setItem('confusion_analysis', JSON.stringify(analysis));
    } else {
      localStorage.removeItem('confusion_analysis');
    }
  }, [text, analysis]);

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;

    setLoading(true);
    try {
      // Reusing the research service but with a specific prompt for confusion detection
      const prompt = `Analyze the following text for conceptual confusion, ambiguity, and complexity. Provide a confusion score (0-100), identify the main sources of friction, and offer a simplified neural explanation.
      
      Text: ${text}`;
      
      const result = await generateResearchResponse(prompt, 'Graduate', 'General', 'Detailed Analysis');
      setAnalysis(result);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-20">
      <header className="flex flex-col gap-4 relative">
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center gap-3 text-accent font-bold text-xs uppercase tracking-[0.4em]"
        >
          <AlertCircle size={16} />
          Ambiguity Analysis
        </motion.div>
        <h1 className="display-text text-white/5 absolute -top-16 -left-12 select-none pointer-events-none">Friction</h1>
        <h1 className="text-7xl font-serif font-bold tracking-tight relative z-10">
          Confusion <span className="text-accent italic">Detector</span>
        </h1>
        <p className="text-white/30 text-2xl font-light max-w-2xl">Paste complex texts or concepts to identify cognitive friction points and receive neural simplifications.</p>
      </header>

      <form onSubmit={handleAnalyze} className="max-w-5xl space-y-12">
        <div className="relative group">
          <div className="absolute -inset-2 bg-accent/20 rounded-[3rem] blur-2xl opacity-0 group-focus-within:opacity-100 transition-all duration-700" />
          <div className="relative glass rounded-[3rem] p-4 shadow-2xl border border-white/10">
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Paste the text you find confusing..."
              className="w-full bg-transparent border-none rounded-[2.5rem] p-10 pr-24 text-2xl min-h-[300px] focus:ring-0 transition-all resize-none placeholder:text-white/5 font-serif text-white/90 leading-relaxed"
            />
            <button
              type="submit"
              disabled={loading || !text.trim()}
              className="absolute right-8 bottom-8 w-20 h-20 bg-accent text-white rounded-3xl flex items-center justify-center hover:bg-accent/80 transition-all disabled:opacity-50 shadow-2xl shadow-accent/40 group overflow-hidden"
            >
              <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-500" />
              {loading ? <Loader2 className="animate-spin relative z-10" size={32} /> : <ArrowRight className="group-hover:translate-x-2 transition-transform relative z-10" size={32} />}
            </button>
          </div>
        </div>
      </form>

      <AnimatePresence>
        {analysis && (
          <motion.div 
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-12"
          >
            <div className="lg:col-span-4 space-y-8">
              <div className="bento-card relative overflow-hidden">
                <div className="absolute -right-16 -top-16 w-64 h-64 bg-accent/5 rounded-full blur-3xl" />
                <h3 className="text-2xl font-serif font-bold mb-10 flex items-center gap-4">
                  <Zap className="text-accent" size={28} />
                  Friction Index
                </h3>
                <div className="space-y-8 relative">
                  <div className="flex items-end justify-between">
                    <span className="text-8xl font-display tracking-tighter">{analysis.confusionScore}<span className="text-2xl opacity-20">%</span></span>
                    <span className={cn(
                      "text-[10px] font-bold uppercase tracking-[0.2em] px-4 py-1.5 rounded-full border",
                      analysis.confusionScore > 60 ? "bg-orange-500/10 text-orange-400 border-orange-500/20" : "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                    )}>
                      {analysis.confusionScore > 60 ? 'High Ambiguity' : 'Clear Concept'}
                    </span>
                  </div>
                  <div className="w-full h-4 bg-white/5 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${analysis.confusionScore}%` }}
                      transition={{ duration: 2, ease: [0.22, 1, 0.36, 1] }}
                      className={cn(
                        "h-full shadow-[0_0_20px_rgba(242,125,38,0.5)]",
                        analysis.confusionScore > 60 ? "bg-orange-500" : "bg-emerald-500"
                      )}
                    />
                  </div>
                </div>
              </div>

              <div className="bento-card">
                <h3 className="text-2xl font-serif font-bold mb-8 flex items-center gap-4">
                  <HelpCircle className="text-accent" size={28} />
                  Key Friction Points
                </h3>
                <ul className="space-y-6">
                  {analysis.practiceQuestions.slice(0, 3).map((q: string, i: number) => (
                    <li key={i} className="flex gap-4 group">
                      <div className="w-2 h-2 rounded-full bg-accent mt-2 flex-shrink-0" />
                      <p className="text-lg text-white/50 leading-relaxed font-light group-hover:text-white transition-colors">{q}</p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="lg:col-span-8 space-y-12">
              <div className="bento-card">
                <div className="flex items-center gap-6 mb-12">
                  <div className="w-16 h-16 bg-accent/10 rounded-2xl flex items-center justify-center text-accent border border-accent/20">
                    <BrainCircuit size={32} />
                  </div>
                  <div>
                    <h3 className="text-4xl font-serif font-bold">Neural Simplification</h3>
                    <p className="text-xs text-white/20 font-bold uppercase tracking-[0.2em]">Cognitive Deconstruction</p>
                  </div>
                </div>
                <div className="prose max-w-none">
                  <ReactMarkdown>{analysis.answer}</ReactMarkdown>
                </div>
              </div>

              <div className="bg-accent text-white rounded-[3rem] p-12 shadow-[0_30px_60px_-12px_rgba(242,125,38,0.3)]">
                <h3 className="text-2xl font-serif font-bold mb-8 flex items-center gap-4">
                  <Sparkles size={28} />
                  The "Aha!" Moment
                </h3>
                <p className="text-2xl leading-relaxed opacity-90 font-light italic">
                  "{analysis.simplifiedExplanation}"
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
