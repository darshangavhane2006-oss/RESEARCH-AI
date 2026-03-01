import React, { useEffect, useState } from 'react';
import { 
  Search, 
  AlertCircle, 
  TrendingUp,
  Clock,
  ArrowRight,
  Sparkles,
  BookOpen,
  Zap
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { formatDate, cn } from '../lib/utils';
import { motion } from 'motion/react';

export default function Dashboard() {
  const [stats, setStats] = useState<any>(null);
  const { token, user } = useAuth();

  useEffect(() => {
    fetch('/api/analytics', {
      headers: { Authorization: `Bearer ${token}` }
    })
    .then(res => res.json())
    .then(data => setStats(data));
  }, [token]);

  const totalQueries = stats?.stats.reduce((a: any, b: any) => a + b.count, 0) || 0;
  const avgConfusion = Math.round(stats?.stats.reduce((a: any, b: any) => a + b.avg_confusion, 0) / (stats?.stats.length || 1)) || 0;

  return (
    <div className="space-y-16">
      <header className="flex flex-col gap-4 relative">
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center gap-3 text-accent font-bold text-xs uppercase tracking-[0.4em]"
        >
          <Sparkles size={16} />
          Neural Performance
        </motion.div>
        <h1 className="display-text text-white/5 absolute -top-16 -left-12 select-none pointer-events-none">Welcome</h1>
        <h1 className="text-7xl font-serif font-bold tracking-tight relative z-10">
          Greetings, <span className="text-accent italic">{user?.name.split(' ')[0]}</span>
        </h1>
        <p className="text-white/30 text-2xl font-light max-w-2xl">Your cognitive research patterns are being synthesized. Explore your latest intelligence metrics below.</p>
      </header>

      {/* Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-6 gap-8">
        {/* Main Stat */}
        <div className="md:col-span-2 lg:col-span-3 bento-card bg-accent text-white border-none shadow-[0_30px_60px_-12px_rgba(242,125,38,0.3)] relative overflow-hidden group">
          <div className="absolute -right-10 -top-10 w-64 h-64 bg-white/20 rounded-full blur-3xl group-hover:scale-125 transition-transform duration-1000" />
          <div className="relative z-10 flex flex-col h-full justify-between">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-white/60 mb-6">Total Intelligence Volume</p>
              <h3 className="text-9xl font-display tracking-tighter mb-4">{totalQueries}</h3>
              <p className="text-lg text-white/70 font-light">Queries processed across neural subjects</p>
            </div>
            <div className="mt-12 flex items-center gap-3 text-xs font-bold uppercase tracking-[0.2em] group-hover:gap-5 transition-all">
              Access Neural History <ArrowRight size={18} />
            </div>
          </div>
        </div>

        {/* Confusion Score */}
        <div className="md:col-span-2 lg:col-span-3 bento-card relative overflow-hidden">
          <div className="absolute -right-12 -bottom-12 w-48 h-48 bg-accent/5 rounded-full blur-3xl" />
          <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-white/20 mb-6">Average Cognitive Friction</p>
          <div className="flex items-end gap-6 mb-10">
            <h3 className="text-9xl font-display tracking-tighter">{avgConfusion}<span className="text-3xl opacity-20">%</span></h3>
            <div className={cn(
              "mb-6 px-5 py-2 rounded-full text-[10px] font-bold uppercase tracking-[0.2em] border",
              avgConfusion > 50 ? "bg-orange-500/10 text-orange-400 border-orange-500/20" : "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
            )}>
              {avgConfusion > 50 ? 'Complex' : 'Optimal'}
            </div>
          </div>
          <div className="w-full h-3 bg-white/5 rounded-full overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${avgConfusion}%` }}
              transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1] }}
              className={cn("h-full shadow-[0_0_20px_rgba(242,125,38,0.5)]", avgConfusion > 50 ? "bg-orange-500" : "bg-emerald-500")}
            />
          </div>
        </div>

        {/* Recent Activity List */}
        <div className="md:col-span-4 lg:col-span-4 bento-card">
          <div className="flex items-center justify-between mb-12">
            <div>
              <h3 className="text-3xl font-serif font-bold mb-1">Recent Activity</h3>
              <p className="text-xs text-white/20 font-bold uppercase tracking-widest">Neural Logs</p>
            </div>
            <div className="w-14 h-14 bg-white/5 rounded-2xl flex items-center justify-center text-white/20 border border-white/5">
              <Clock size={28} />
            </div>
          </div>
          <div className="space-y-6">
            {stats?.stats.length === 0 ? (
              <div className="py-20 text-center">
                <p className="text-white/10 font-medium text-xl italic">No recent neural activity detected</p>
              </div>
            ) : (
              stats?.stats.slice(0, 4).map((item: any, i: number) => (
                <div key={i} className="flex items-center justify-between p-8 bg-white/[0.02] rounded-[2rem] border border-white/5 hover:border-accent/20 transition-all group">
                  <div className="flex items-center gap-6">
                    <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center text-accent shadow-2xl group-hover:scale-110 transition-transform">
                      <BookOpen size={28} />
                    </div>
                    <div>
                      <p className="text-lg font-bold text-white/90">{formatDate(item.date)}</p>
                      <p className="text-[10px] uppercase tracking-[0.2em] text-white/20 font-bold">{item.count} Neural Sessions</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-3xl font-display text-white/90">{Math.round(item.avg_confusion)}%</p>
                    <p className="text-[10px] uppercase tracking-[0.2em] text-white/20 font-bold">Friction</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Subject Breakdown */}
        <div className="md:col-span-4 lg:col-span-2 bento-card flex flex-col">
          <h3 className="text-3xl font-serif font-bold mb-12">Subject Focus</h3>
          <div className="flex-1 space-y-8">
            {stats?.subjects.length === 0 ? (
              <p className="text-center py-20 text-white/10 font-medium italic">Awaiting neural input</p>
            ) : (
              stats?.subjects.map((sub: any, i: number) => (
                <div key={i} className="space-y-4">
                  <div className="flex justify-between items-end">
                    <span className="text-lg font-bold text-white/80">{sub.subject}</span>
                    <span className="text-[10px] font-bold text-white/20 uppercase tracking-[0.2em]">{sub.count}</span>
                  </div>
                  <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${(sub.count / totalQueries) * 100}%` }}
                      transition={{ duration: 1.5, delay: i * 0.1 }}
                      className="h-full bg-accent shadow-[0_0_15px_rgba(242,125,38,0.3)]" 
                    />
                  </div>
                </div>
              ))
            )}
          </div>
          <div className="mt-12 pt-8 border-t border-white/5">
            <button className="w-full py-5 bg-white/5 hover:bg-white/10 rounded-2xl text-xs font-bold uppercase tracking-[0.3em] text-white/40 hover:text-white transition-all">
              Neural Analytics
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
