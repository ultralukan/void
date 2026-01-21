import { Home, Trophy, Plus, History, User } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { NavLink } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppStore } from '../../store/useAppStore';

export const Navigation: React.FC = () => {
    const { t } = useTranslation();
    const { isNavHidden } = useAppStore();

    const navItemStatic = "flex flex-col items-center gap-1.5 flex-1 py-1 transition-all duration-300";
    const activeClass = "text-void-cyan drop-shadow-[0_0_8px_rgba(34,211,238,0.5)] scale-110";
    const inactiveClass = "text-white/70 hover:text-white/90";

    return (
        <AnimatePresence>
            {!isNavHidden && (
                <motion.nav
                    initial={{ y: 100, x: '-50%', opacity: 0 }}
                    animate={{ y: 0, x: '-50%', opacity: 1 }}
                    exit={{ y: 100, x: '-50%', opacity: 0 }}
                    transition={{ duration: 0.3, ease: 'backOut' }}
                    className="fixed bottom-6 left-1/2 z-[100] w-[calc(100%-40px)] max-w-[460px]"
                >
                    <div className="glass-liquid backdrop-blur-xl p-2.5 flex items-center justify-between shadow-2xl rounded-[2.2rem]">
                        <NavLink to="/" className={({ isActive }) => `${navItemStatic} ${isActive ? activeClass : inactiveClass}`}>
                            {({ isActive }) => (
                                <>
                                    <Home size={20} strokeWidth={isActive ? 2.5 : 1.5} />
                                    <span className="text-[8px] font-black tracking-widest uppercase">{t('nav.home')}</span>
                                </>
                            )}
                        </NavLink>

                        <NavLink to="/leaderboard" className={({ isActive }) => `${navItemStatic} ${isActive ? activeClass : inactiveClass}`}>
                            {({ isActive }) => (
                                <>
                                    <Trophy size={20} strokeWidth={isActive ? 2.5 : 1.5} />
                                    <span className="text-[8px] font-black tracking-widest uppercase">{t('leaderboard.title')}</span>
                                </>
                            )}
                        </NavLink>

                        <div className="px-1.5 focus-within:scale-105 transition-transform flex flex-col items-center gap-1">
                            <NavLink to="/journal" className="w-14 h-14 rounded-2xl bg-void-cyan text-white flex items-center justify-center shadow-[0_0_25px_rgba(34,211,238,0.4)] active:scale-90 transition-all relative overflow-hidden group">
                                <div className="absolute inset-0 bg-white/20 -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
                                <Plus size={32} strokeWidth={2.5} />
                            </NavLink>
                            <span className="text-[8px] font-black tracking-widest uppercase text-white/70">{t('journal.hub_title')}</span>
                        </div>

                        <NavLink to="/memory" className={({ isActive }) => `${navItemStatic} ${isActive ? activeClass : inactiveClass}`}>
                            {({ isActive }) => (
                                <>
                                    <History size={20} strokeWidth={isActive ? 2.5 : 1.5} />
                                    <span className="text-[8px] font-black tracking-widest uppercase">{t('nav.memory')}</span>
                                </>
                            )}
                        </NavLink>

                        <NavLink to="/profile" className={({ isActive }) => `${navItemStatic} ${isActive ? activeClass : inactiveClass}`}>
                            {({ isActive }) => (
                                <>
                                    <User size={20} strokeWidth={isActive ? 2.5 : 1.5} />
                                    <span className="text-[8px] font-black tracking-widest uppercase">{t('nav.profile')}</span>
                                </>
                            )}
                        </NavLink>
                    </div>
                </motion.nav>
            )}
        </AnimatePresence>
    );
};
