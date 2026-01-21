import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Header } from './components/layout/Header';
import { Navigation } from './components/layout/Navigation';
import { Dashboard } from './screens/Dashboard';
import { Memory } from './screens/Memory';
import { Profile } from './screens/Profile';
import { Habits } from './screens/Habits';
import { JournalHub } from './screens/JournalHub';
import { Reflections } from './screens/Reflections';
import { Leaderboard } from './screens/Leaderboard';
import { Background } from './components/visuals/Background';
import { useAppStore } from './store/useAppStore';

const AppLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isInitialized } = useAppStore();

  return (
    <div className="relative min-h-screen w-full bg-[#030303] text-white selection:bg-void-indigo/30 overflow-x-hidden">
      {/* 🌌 COSMIC BACKGROUND ENGINE */}
      <Background />

      {/* 🛡 FIXED HEADER - Hidden during init */}
      {isInitialized && <Header />}

      {/* 🚀 MAIN CONTENT AREA - Unified Gutter */}
      <main className="relative pt-16 px-5 max-w-[500px] mx-auto min-h-screen flex flex-col w-full">
        {children}
      </main>

      {/* 🗺 FIXED NAVIGATION - Hidden during init */}
      {isInitialized && <Navigation />}

      {/* ✨ GLOBAL EFFECTS (Minimalist) */}
      <div className="fixed inset-0 pointer-events-none z-[1] opacity-20">
        {/* All gradients removed for pure cosmos immersion */}
      </div>
    </div>
  );
};

export default function App() {
  const { i18n } = useTranslation();
  const { initialize } = useAppStore();

  useEffect(() => {
    // 🚀 Start Engine (Fetch identity & data)
    initialize();

    // Set initial language from Telegram or default
    const tg = (window as any).Telegram?.WebApp;
    if (tg?.initDataUnsafe?.user?.language_code) {
      i18n.changeLanguage(tg.initDataUnsafe.user.language_code);
    }
  }, [i18n, initialize]);

  return (
    <Router>
      <AppLayout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/leaderboard" element={<Leaderboard />} />
          <Route path="/stats" element={<Navigate to="/memory" replace />} />
          <Route path="/memory" element={<Memory />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/journal" element={<JournalHub />} />
          <Route path="/habits" element={<Habits />} />
          <Route path="/reflections" element={<Reflections />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AppLayout>
    </Router>
  );
}
