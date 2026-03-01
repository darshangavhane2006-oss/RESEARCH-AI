import React, { useEffect, useState } from 'react';
import { 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar
} from 'recharts';
import { useAuth } from '../hooks/useAuth';
import { motion } from 'motion/react';
import { Sparkles, TrendingUp, BarChart2, PieChart } from 'lucide-react';

const formatDate = (dateStr: string) => {
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

export default function Analytics() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const { token } = useAuth();

  useEffect(() => {
    fetch('/api/analytics', {
      headers: { Authorization: `Bearer ${token}` }
    })
    .then(res => res.json())
    .then(d => {
      setData(d);
      setLoading(false);
    });
  }, [token]);

  if (loading) {
    return (
      <div className="h-[60vh] flex flex-col items-center justify-center gap-8">
        <div className="relative">
          <div className="w-24 h-24 border-4 border-accent/10 rounded-full animate-ping absolute inset-0" />
          <div className="w-24 h-24 border-4 border-accent border-t-transparent rounded-full animate-spin relative z-10" />
        </div>
        <p className="text-accent font-bold text-xs uppercase tracking-[0.4em] animate-pulse">Synchronizing Neural Data</p>
      </div>
    );
  }

  return (
    <div className="space-y-16">
      <header className="flex flex-col gap-4 relative">
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center gap-3 text-accent font-bold text-xs uppercase tracking-[0.4em]"
        >
          <Sparkles size={16} />
          Intelligence Metrics
        </motion.div>
        <h1 className="display-text text-white/5 absolute -top-16 -left-12 select-none pointer-events-none">Insights</h1>
        <h1 className="text-7xl font-serif font-bold tracking-tight relative z-10 text-white/90">Data Intelligence</h1>
        <p className="text-white/30 text-2xl font-light max-w-2xl">A high-fidelity visualization of your cognitive research trajectories.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-6 gap-8">
        {/* Confusion Trend Chart */}
        <div className="lg:col-span-6 bento-card">
          <div className="flex items-center justify-between mb-12">
            <div>
              <h3 className="text-3xl font-serif font-bold mb-1">Cognitive Friction Trend</h3>
              <p className="text-xs text-white/20 font-bold uppercase tracking-widest">Temporal Analysis</p>
            </div>
            <div className="w-14 h-14 bg-white/5 rounded-2xl flex items-center justify-center text-accent border border-white/5">
              <TrendingUp size={28} />
            </div>
          </div>
          <div className="h-[450px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data?.stats}>
                <defs>
                  <linearGradient id="colorConfusion" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#F27D26" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#F27D26" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" vertical={false} />
                <XAxis 
                  dataKey="date" 
                  tickFormatter={formatDate} 
                  stroke="rgba(255,255,255,0.2)"
                  fontSize={10}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis 
                  stroke="rgba(255,255,255,0.2)"
                  fontSize={10}
                  tickLine={false}
                  axisLine={false}
                  unit="%"
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'rgba(10, 10, 10, 0.9)', 
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    borderRadius: '20px',
                    backdropFilter: 'blur(10px)',
                    color: '#fff'
                  }}
                  itemStyle={{ color: '#F27D26' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="avg_confusion" 
                  stroke="#F27D26" 
                  strokeWidth={4}
                  fillOpacity={1} 
                  fill="url(#colorConfusion)" 
                  animationDuration={2000}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Query Volume Chart */}
        <div className="lg:col-span-3 bento-card">
          <div className="flex items-center justify-between mb-12">
            <div>
              <h3 className="text-3xl font-serif font-bold mb-1">Neural Volume</h3>
              <p className="text-xs text-white/20 font-bold uppercase tracking-widest">Session Count</p>
            </div>
            <div className="w-14 h-14 bg-white/5 rounded-2xl flex items-center justify-center text-accent border border-white/5">
              <BarChart2 size={28} />
            </div>
          </div>
          <div className="h-[350px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.stats}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" vertical={false} />
                <XAxis 
                  dataKey="date" 
                  tickFormatter={formatDate}
                  stroke="rgba(255,255,255,0.2)"
                  fontSize={10}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis 
                  stroke="rgba(255,255,255,0.2)"
                  fontSize={10}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'rgba(10, 10, 10, 0.9)', 
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    borderRadius: '20px',
                    backdropFilter: 'blur(10px)',
                    color: '#fff'
                  }}
                />
                <Bar 
                  dataKey="count" 
                  fill="#F27D26" 
                  radius={[10, 10, 0, 0]} 
                  animationDuration={1500}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Subject Focus Chart */}
        <div className="lg:col-span-3 bento-card">
          <div className="flex items-center justify-between mb-12">
            <div>
              <h3 className="text-3xl font-serif font-bold mb-1">Subject Focus</h3>
              <p className="text-xs text-white/20 font-bold uppercase tracking-widest">Domain Distribution</p>
            </div>
            <div className="w-14 h-14 bg-white/5 rounded-2xl flex items-center justify-center text-accent border border-white/5">
              <PieChart size={28} />
            </div>
          </div>
          <div className="h-[350px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.subjects} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" horizontal={false} />
                <XAxis type="number" hide />
                <YAxis 
                  dataKey="subject" 
                  type="category" 
                  stroke="rgba(255,255,255,0.4)"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  width={100}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'rgba(10, 10, 10, 0.9)', 
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    borderRadius: '20px',
                    backdropFilter: 'blur(10px)',
                    color: '#fff'
                  }}
                />
                <Bar 
                  dataKey="count" 
                  fill="#F27D26" 
                  radius={[0, 10, 10, 0]} 
                  animationDuration={1500}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
