import React, { useEffect, useState } from 'react';
import { History, Search, Bookmark, ExternalLink, Calendar, BookOpen, Trash2 } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { formatDate, cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

interface Query {
  id: number;
  query: string;
  response: string;
  academic_level: string;
  subject: string;
  format: string;
  confusion_score: number;
  is_bookmarked: boolean;
  created_at: string;
}

export default function HistoryView({ onNavigate }: { onNavigate: (page: any) => void }) {
  const [queries, setQueries] = useState<Query[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState(() => localStorage.getItem('history_search') || '');
  const { token } = useAuth();

  useEffect(() => {
    localStorage.setItem('history_search', searchTerm);
  }, [searchTerm]);

  useEffect(() => {
    fetch('/api/queries', {
      headers: { Authorization: `Bearer ${token}` }
    })
    .then(res => res.json())
    .then(data => {
      setQueries(data);
      setLoading(false);
    });
  }, [token]);

  const filteredQueries = queries.filter(q => 
    q.query.toLowerCase().includes(searchTerm.toLowerCase()) ||
    q.subject.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const toggleBookmark = async (id: number, current: boolean) => {
    try {
      await fetch(`/api/queries/${id}`, {
        method: 'PATCH',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ is_bookmarked: !current })
      });
      setQueries(queries.map(q => q.id === id ? { ...q, is_bookmarked: !current } : q));
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-40">
        <div className="w-16 h-16 border-4 border-accent/20 border-t-accent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-12">
      <div className="flex flex-col gap-4 relative">
        <h3 className="display-text text-white/5 absolute -top-10 -left-10 select-none pointer-events-none">Archive</h3>
        <h3 className="text-6xl font-serif font-bold tracking-tight relative z-10">Research Archive</h3>
        <p className="text-white/40 text-xl font-light">Your curated collection of academic insights.</p>
      </div>

      <div className="relative group max-w-2xl">
        <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-white/20 group-focus-within:text-accent transition-colors" size={24} />
        <input 
          type="text" 
          placeholder="Filter through your neural history..." 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full bg-white/5 border border-white/10 rounded-3xl py-6 pl-16 pr-8 text-lg focus:ring-2 focus:ring-accent/20 transition-all placeholder:text-white/10 font-medium text-white"
        />
      </div>

      {filteredQueries.length === 0 ? (
        <div className="bento-card text-center py-32">
          <div className="w-32 h-32 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-10 border border-white/5">
            <History className="text-white/10" size={56} />
          </div>
          <h4 className="text-3xl font-serif font-bold mb-4">No records found</h4>
          <p className="text-white/20 max-w-md mx-auto text-lg font-light">Start a new research session to populate your encrypted archive.</p>
          <button 
            onClick={() => onNavigate('copilot')}
            className="mt-12 px-10 py-4 bg-accent text-white rounded-2xl font-bold text-sm shadow-2xl shadow-accent/40 hover:bg-accent/80 transition-all uppercase tracking-widest"
          >
            Initiate Research
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-8">
          <AnimatePresence mode="popLayout">
            {filteredQueries.map((q) => (
              <motion.div 
                key={q.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bento-card group hover:border-accent/40"
              >
                <div className="flex flex-col md:flex-row gap-10">
                  <div className="flex-1 space-y-6">
                    <div className="flex items-center gap-4">
                      <span className="px-4 py-1.5 bg-accent/10 text-accent text-[10px] font-bold uppercase tracking-[0.2em] rounded-full border border-accent/20">
                        {q.subject}
                      </span>
                      <span className="flex items-center gap-2 text-white/20 text-xs font-bold uppercase tracking-widest">
                        <Calendar size={14} />
                        {formatDate(q.created_at)}
                      </span>
                    </div>
                    <h4 className="text-3xl font-serif font-bold leading-tight line-clamp-2 group-hover:text-accent transition-colors">
                      {q.query}
                    </h4>
                    <div className="flex items-center gap-8">
                      <div className="flex items-center gap-3">
                        <div className="w-2 h-2 rounded-full bg-accent animate-pulse" />
                        <span className="text-xs font-bold text-white/40 uppercase tracking-widest">{q.academic_level}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className={cn(
                          "w-2 h-2 rounded-full",
                          q.confusion_score > 60 ? "bg-orange-500" : "bg-emerald-500"
                        )} />
                        <span className="text-xs font-bold text-white/40 uppercase tracking-widest">{q.confusion_score}% Friction</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex md:flex-col gap-4 justify-center">
                    <button 
                      onClick={() => toggleBookmark(q.id, q.is_bookmarked)}
                      className={cn(
                        "p-5 rounded-2xl border transition-all",
                        q.is_bookmarked 
                          ? "bg-accent/20 border-accent/40 text-accent" 
                          : "bg-white/5 border-white/5 text-white/20 hover:text-white hover:bg-white/10"
                      )}
                    >
                      <Bookmark size={24} fill={q.is_bookmarked ? "currentColor" : "none"} />
                    </button>
                    <button className="p-5 bg-white/5 border border-white/5 rounded-2xl text-white/20 hover:text-white hover:bg-white/10 transition-all">
                      <ExternalLink size={24} />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
