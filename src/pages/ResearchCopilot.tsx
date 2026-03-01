import React, { useState } from 'react';
import { 
  Send, 
  Loader2, 
  Bookmark, 
  Quote, 
  Share2, 
  AlertCircle,
  BookOpen,
  HelpCircle,
  Hash,
  Zap,
  Sparkles,
  ArrowRight,
  Copy,
  Check
} from 'lucide-react';
import { generateResearchResponse, ResearchResult } from '../services/aiService';
import { useAuth } from '../hooks/useAuth';
import ReactMarkdown from 'react-markdown';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

export default function ResearchCopilot() {
  const [query, setQuery] = useState(() => localStorage.getItem('research_query') || '');
  const [level, setLevel] = useState(() => localStorage.getItem('research_level') || 'Undergraduate');
  const [subject, setSubject] = useState(() => localStorage.getItem('research_subject') || 'General');
  const [format, setFormat] = useState(() => localStorage.getItem('research_format') || 'Detailed Analysis');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ResearchResult | null>(() => {
    const saved = localStorage.getItem('research_result');
    return saved ? JSON.parse(saved) : null;
  });
  const [copied, setCopied] = useState<string | null>(null);
  const { token } = useAuth();

  React.useEffect(() => {
    localStorage.setItem('research_query', query);
    localStorage.setItem('research_level', level);
    localStorage.setItem('research_subject', subject);
    localStorage.setItem('research_format', format);
    if (result) {
      localStorage.setItem('research_result', JSON.stringify(result));
    } else {
      localStorage.removeItem('research_result');
    }
  }, [query, level, subject, format, result]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    try {
      const data = await generateResearchResponse(query, level, subject, format);
      setResult(data);

      await fetch('/api/queries', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          query,
          response: JSON.stringify(data),
          academic_level: level,
          subject,
          format,
          confusion_score: data.confusionScore
        })
      });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="space-y-20">
      {/* Search Bar & Filters */}
      <section className="relative">
        <div className="absolute -inset-10 bg-accent/5 blur-[120px] rounded-full -z-10 animate-pulse" />
        
        <div className="max-w-5xl mx-auto text-center mb-16 relative">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="inline-flex items-center gap-3 px-6 py-2 rounded-full bg-accent/10 text-accent text-xs font-bold uppercase tracking-[0.3em] mb-8 border border-accent/20"
          >
            <Sparkles size={16} />
            Neural Synthesis Engine
          </motion.div>
          <h1 className="display-text text-white/5 absolute -top-24 left-1/2 -translate-x-1/2 select-none pointer-events-none w-full">Intelligence</h1>
          <h1 className="text-8xl font-serif font-bold tracking-tight mb-6 relative z-10 leading-tight">
            What shall we <span className="text-accent italic">synthesize</span>?
          </h1>
          <p className="text-white/30 text-2xl font-light max-w-3xl mx-auto">Input your academic inquiry. Our neural engine will process, analyze, and generate a high-fidelity synthesis.</p>
        </div>

        <form onSubmit={handleSearch} className="max-w-5xl mx-auto space-y-12">
          <div className="relative group">
            <div className="absolute -inset-2 bg-accent/20 rounded-[3rem] blur-2xl opacity-0 group-focus-within:opacity-100 transition-all duration-700" />
            <div className="relative glass rounded-[3rem] p-4 shadow-2xl border border-white/10">
              <textarea
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Describe your research topic in detail..."
                className="w-full bg-transparent border-none rounded-[2.5rem] p-10 pr-24 text-2xl min-h-[220px] focus:ring-0 transition-all resize-none placeholder:text-white/5 font-serif text-white/90 leading-relaxed"
              />
              <button
                type="submit"
                disabled={loading || !query.trim()}
                className="absolute right-8 bottom-8 w-20 h-20 bg-accent text-white rounded-3xl flex items-center justify-center hover:bg-accent/80 transition-all disabled:opacity-50 shadow-2xl shadow-accent/40 group overflow-hidden"
              >
                <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-500" />
                {loading ? <Loader2 className="animate-spin relative z-10" size={32} /> : <ArrowRight className="group-hover:translate-x-2 transition-transform relative z-10" size={32} />}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 px-6">
            {[
              { label: 'Academic Level', value: level, setter: setLevel, options: ['High School', 'Undergraduate', 'Graduate', 'PhD / Professional'] },
              { label: 'Subject Area', value: subject, setter: setSubject, options: ['General', 'STEM', 'Humanities', 'Social Sciences', 'Business & Law'] },
              { label: 'Response Format', value: format, setter: setFormat, options: ['Detailed Analysis', 'Executive Summary', 'Step-by-Step Guide', 'Literature Review'] }
            ].map((filter, i) => (
              <div key={i} className="space-y-4">
                <label className="block text-[10px] font-bold uppercase tracking-[0.3em] text-white/20 ml-4">{filter.label}</label>
                <select 
                  value={filter.value}
                  onChange={(e) => filter.setter(e.target.value)}
                  className="w-full glass border border-white/5 rounded-2xl px-8 py-5 text-sm font-semibold focus:ring-2 focus:ring-accent/20 shadow-lg appearance-none cursor-pointer hover:bg-white/5 transition-all text-white/70"
                >
                  {filter.options.map(opt => <option key={opt} className="bg-bg">{opt}</option>)}
                </select>
              </div>
            ))}
          </div>
        </form>
      </section>

      {/* Results Section */}
      <AnimatePresence>
        {result && (
          <motion.div 
            initial={{ opacity: 0, y: 60 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-12"
          >
            {/* Main Answer */}
            <div className="lg:col-span-8 space-y-12">
              <div className="bento-card">
                <div className="flex items-center justify-between mb-12">
                  <div className="flex items-center gap-6">
                    <div className="w-16 h-16 bg-accent/10 rounded-2xl flex items-center justify-center text-accent border border-accent/20">
                      <BookOpen size={32} />
                    </div>
                    <div>
                      <h3 className="text-3xl font-serif font-bold">Neural Synthesis</h3>
                      <p className="text-xs text-white/20 font-bold uppercase tracking-[0.2em]">High-Fidelity Analysis</p>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <button className="p-4 glass hover:bg-white/10 rounded-2xl text-white/20 hover:text-white transition-all">
                      <Bookmark size={24} />
                    </button>
                    <button className="p-4 glass hover:bg-white/10 rounded-2xl text-white/20 hover:text-white transition-all">
                      <Share2 size={24} />
                    </button>
                  </div>
                </div>
                <div className="prose max-w-none">
                  <ReactMarkdown>{result.answer}</ReactMarkdown>
                </div>
              </div>

              {/* Citations */}
              <div className="bento-card">
                <div className="flex items-center gap-6 mb-12">
                  <div className="w-16 h-16 bg-accent/10 rounded-2xl flex items-center justify-center text-accent border border-accent/20">
                    <Quote size={32} />
                  </div>
                  <div>
                    <h3 className="text-3xl font-serif font-bold">Academic Citations</h3>
                    <p className="text-xs text-white/20 font-bold uppercase tracking-[0.2em]">Standardized Formats</p>
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-6">
                  {Object.entries(result.citations).map(([style, text]) => (
                    <div key={style} className="group relative p-8 bg-white/[0.02] rounded-[2.5rem] border border-white/5 hover:border-accent/30 transition-all">
                      <div className="flex justify-between items-start mb-4">
                        <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-accent bg-accent/10 px-4 py-1.5 rounded-full border border-accent/20">{style}</span>
                        <button 
                          onClick={() => copyToClipboard(text, style)}
                          className="p-3 text-white/20 hover:text-accent transition-colors"
                        >
                          {copied === style ? <Check size={20} className="text-emerald-400" /> : <Copy size={20} />}
                        </button>
                      </div>
                      <p className="text-lg italic text-white/60 leading-relaxed font-serif">{text}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Sidebar Tools */}
            <div className="lg:col-span-4 space-y-12">
              {/* Confusion Detector */}
              <div className="bento-card overflow-hidden relative">
                <div className="absolute -right-16 -top-16 w-64 h-64 bg-accent/5 rounded-full blur-3xl" />
                <h3 className="text-2xl font-serif font-bold mb-10 flex items-center gap-4">
                  <AlertCircle className={cn(
                    result.confusionScore > 60 ? "text-orange-400" : "text-emerald-400"
                  )} size={28} />
                  Cognitive Friction
                </h3>
                <div className="space-y-8 relative">
                  <div className="flex items-end justify-between">
                    <span className="text-7xl font-display tracking-tighter">{result.confusionScore}<span className="text-2xl opacity-20">%</span></span>
                    <span className={cn(
                      "text-[10px] font-bold uppercase tracking-[0.2em] px-4 py-1.5 rounded-full border",
                      result.confusionScore > 60 ? "bg-orange-500/10 text-orange-400 border-orange-500/20" : "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                    )}>
                      {result.confusionScore > 60 ? 'High Complexity' : 'Optimal Clarity'}
                    </span>
                  </div>
                  <div className="w-full h-4 bg-white/5 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${result.confusionScore}%` }}
                      transition={{ duration: 2, ease: [0.22, 1, 0.36, 1] }}
                      className={cn(
                        "h-full shadow-[0_0_20px_rgba(242,125,38,0.5)]",
                        result.confusionScore > 60 ? "bg-orange-500" : "bg-emerald-500"
                      )}
                    />
                  </div>
                  <p className="text-lg text-white/40 leading-relaxed italic font-light">
                    {result.confusionScore > 60 
                      ? "The conceptual density of this topic is significant. We recommend reviewing the simplified neural explanation." 
                      : "This topic is well-aligned with your academic background and level."}
                  </p>
                </div>
              </div>

              {/* Simplified Explanation */}
              <div className="bg-accent text-white rounded-[3rem] p-12 shadow-[0_30px_60px_-12px_rgba(242,125,38,0.3)] relative overflow-hidden group">
                <div className="absolute -right-12 -bottom-12 w-56 h-56 bg-white/10 rounded-full blur-3xl group-hover:scale-125 transition-transform duration-1000" />
                <h3 className="text-2xl font-serif font-bold mb-8 flex items-center gap-4">
                  <Zap size={28} />
                  Simplified View
                </h3>
                <p className="text-xl leading-relaxed opacity-80 font-light italic">
                  "{result.simplifiedExplanation}"
                </p>
              </div>

              {/* Keywords */}
              <div className="bento-card">
                <h3 className="text-2xl font-serif font-bold mb-8 flex items-center gap-4">
                  <Hash className="text-accent" size={28} />
                  Neural Taxonomy
                </h3>
                <div className="flex flex-wrap gap-3">
                  {result.keywords.map((kw, i) => (
                    <span key={i} className="px-5 py-2.5 glass hover:bg-accent/10 hover:text-accent rounded-2xl text-xs font-bold transition-all cursor-default border border-white/5 hover:border-accent/20">
                      {kw}
                    </span>
                  ))}
                </div>
              </div>

              {/* Practice Questions */}
              <div className="bento-card">
                <h3 className="text-2xl font-serif font-bold mb-8 flex items-center gap-4">
                  <HelpCircle className="text-accent" size={28} />
                  Knowledge Check
                </h3>
                <ul className="space-y-6">
                  {result.practiceQuestions.map((q, i) => (
                    <li key={i} className="flex gap-6 group">
                      <span className="flex-shrink-0 w-10 h-10 bg-white/5 group-hover:bg-accent group-hover:text-white rounded-2xl flex items-center justify-center text-xs font-bold text-white/20 transition-all border border-white/5">
                        {i + 1}
                      </span>
                      <p className="text-lg text-white/50 leading-relaxed font-light group-hover:text-white transition-colors">{q}</p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
