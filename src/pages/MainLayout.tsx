import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { 
  Search, 
  History, 
  Bookmark, 
  BarChart3, 
  LogOut, 
  GraduationCap,
  BrainCircuit,
  Zap,
  LayoutDashboard,
  Menu,
  X,
  AlertCircle,
  HelpCircle
} from 'lucide-react';
import ResearchCopilot from './ResearchCopilot';
import Dashboard from './Dashboard';
import Analytics from './Analytics';
import ConfusionDetector from './ConfusionDetector';
import Support from './Support';
import HistoryView from './History';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

type Page = 'dashboard' | 'copilot' | 'analytics' | 'history' | 'confusion' | 'support';

export default function MainLayout() {
  const [activePage, setActivePage] = useState<Page>(() => {
    const saved = localStorage.getItem('activePage');
    return (saved as Page) || 'dashboard';
  });
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const { user, logout } = useAuth();

  useEffect(() => {
    localStorage.setItem('activePage', activePage);
  }, [activePage]);

  const navItems = [
    { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
    { id: 'copilot', label: 'Research', icon: BrainCircuit },
    { id: 'analytics', label: 'Insights', icon: Zap },
    { id: 'confusion', label: 'Confusion', icon: AlertCircle },
    { id: 'history', label: 'Archive', icon: History },
    { id: 'support', label: 'Support', icon: HelpCircle },
  ];

  return (
    <div className="flex h-screen bg-bg text-ink font-sans overflow-hidden">
      {/* Sidebar */}
      <AnimatePresence mode="wait">
        {isSidebarOpen && (
          <motion.aside 
            initial={{ x: -320 }}
            animate={{ x: 0 }}
            exit={{ x: -320 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="w-80 glass border-r border-white/5 flex flex-col z-30 relative"
          >
            <div className="p-10 flex items-center gap-5">
              <div className="w-14 h-14 bg-accent rounded-2xl flex items-center justify-center text-white shadow-2xl shadow-accent/40">
                <GraduationCap size={32} />
              </div>
              <div>
                <span className="font-display text-3xl tracking-tight block leading-none">Copilot</span>
                <span className="text-[10px] uppercase tracking-[0.3em] font-bold text-white/30">Intelligence</span>
              </div>
            </div>

            <nav className="flex-1 px-8 py-10 space-y-3">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActivePage(item.id as Page)}
                  className={cn(
                    "w-full flex items-center gap-5 px-6 py-5 rounded-2xl text-sm font-semibold transition-all group relative overflow-hidden",
                    activePage === item.id 
                      ? "text-white" 
                      : "text-white/30 hover:text-white hover:bg-white/5"
                  )}
                >
                  {activePage === item.id && (
                    <motion.div 
                      layoutId="nav-bg"
                      className="absolute inset-0 bg-accent/10 border border-accent/20 rounded-2xl -z-10"
                    />
                  )}
                  <item.icon size={22} className={cn(activePage === item.id ? "text-accent" : "text-white/20 group-hover:text-white/40")} />
                  {item.label}
                  {activePage === item.id && (
                    <motion.div layoutId="active-dot" className="ml-auto w-1.5 h-1.5 rounded-full bg-accent shadow-[0_0_10px_rgba(242,125,38,1)]" />
                  )}
                </button>
              ))}
            </nav>

            <div className="p-8">
              <div className="glass rounded-[2rem] p-8 relative overflow-hidden group">
                <div className="absolute -right-6 -top-6 w-32 h-32 bg-accent/10 rounded-full blur-3xl group-hover:bg-accent/20 transition-all" />
                <p className="text-[10px] font-bold text-white/20 uppercase tracking-[0.2em] mb-3">Session</p>
                <p className="text-lg font-serif font-bold truncate mb-1">{user?.name}</p>
                <p className="text-xs text-white/30 truncate mb-6">{user?.email}</p>
                <button 
                  onClick={logout}
                  className="flex items-center gap-3 text-xs font-bold text-accent hover:text-accent/80 transition-colors"
                >
                  <LogOut size={16} />
                  Terminate Session
                </button>
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 relative">
        <header className="h-24 glass border-b border-white/5 flex items-center justify-between px-12 sticky top-0 z-20">
          <div className="flex items-center gap-8">
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-3 hover:bg-white/5 rounded-2xl text-white/30 hover:text-white transition-all"
            >
              {isSidebarOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
            <h2 className="text-2xl font-serif font-bold tracking-tight text-white/90">
              {navItems.find(i => i.id === activePage)?.label}
            </h2>
          </div>
          
          <div className="flex items-center gap-8">
            <div className="relative group">
              <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-white/20 group-focus-within:text-accent transition-colors" size={20} />
              <input 
                type="text" 
                placeholder="Search Archive..." 
                className="bg-white/5 border border-white/5 rounded-2xl py-4 pl-14 pr-8 text-sm focus:ring-2 focus:ring-accent/20 w-80 transition-all placeholder:text-white/10 font-medium text-white"
              />
            </div>
            <div className="w-12 h-12 rounded-2xl bg-accent/10 flex items-center justify-center text-accent font-bold text-lg border border-accent/20 shadow-lg shadow-accent/5">
              {user?.name.charAt(0)}
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto scroll-smooth">
          <div className="p-12 max-w-7xl mx-auto">
            <AnimatePresence mode="wait">
              <motion.div
                key={activePage}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              >
                {activePage === 'dashboard' && <Dashboard />}
                {activePage === 'copilot' && <ResearchCopilot />}
                {activePage === 'analytics' && <Analytics />}
                {activePage === 'confusion' && <ConfusionDetector />}
                {activePage === 'support' && <Support />}
                {activePage === 'history' && <HistoryView onNavigate={setActivePage} />}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </main>
    </div>
  );
}
