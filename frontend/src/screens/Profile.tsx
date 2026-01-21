import React from 'react';
import { useTranslation } from 'react-i18next';
import { User as UserIcon, Settings, Award, LogOut, Cpu, Activity, Zap, TrendingUp, ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { LoadingScreen } from '../components/visuals/LoadingScreen';
import { VPage } from '../components/layout/VPage';
import { useUser } from '../hooks/useQueries';
import { User } from '../types';

const itemVariants: any = {
    hidden: { opacity: 0, y: 10 },
    visible: {
        opacity: 1,
        y: 0,
        transition: {
            duration: 0.6,
            ease: [0.16, 1, 0.3, 1]
        }
    }
};

const AttributeItem = ({ icon: Icon, label, value, color }: { icon: any; label: string; value: string | number; color: string }) => (
    <div className="flex flex-col items-center gap-3 min-w-[110px] p-5 rounded-[2rem] glass-liquid bg-white/5 border border-white/5 group hover:bg-white/10 transition-all duration-500 shadow-lg">
        <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${color} bg-opacity-10 border border-white/10 group-hover:scale-110 transition-transform duration-500 shadow-inner`}>
            <Icon size={20} className={color} />
        </div>
        <div className="flex flex-col items-center">
            <span className="text-[17px] font-black font-space text-white tracking-tight">{value}</span>
            <span className="text-[9px] font-black text-white/30 uppercase tracking-[0.2em] mt-1">{label}</span>
        </div>
    </div>
);

export const Profile: React.FC = () => {
    const { t } = useTranslation();
    const { data: user, isLoading } = useUser();

    if (isLoading || !user) {
        return <LoadingScreen />;
    }

    const { firstName, lastName, level, xp, indexScore, stability, shards, syncStreak } = user as User;
    const xpToNextLevel = level * 1000;
    const xpProgress = (xp / xpToNextLevel) * 100;

    return (
        <VPage>
            {/* 🌌 STANDARDIZED HEADER */}
            <motion.div variants={itemVariants} className="v-header mt-2">
                <div className="flex flex-col gap-1">
                    <span className="text-label-sm !text-white/60">
                        {t('profile.identity')}
                    </span>
                    <h1 className="text-h1">
                        {t('profile.profile_title')}
                    </h1>
                </div>
                <div className="w-13 h-13 rounded-xl glass-liquid border-white/10 flex items-center justify-center text-void-indigo shadow-xl transition-all hover:text-white hover:scale-105 active:scale-95 group">
                    <Settings size={22} className="group-hover:rotate-90 transition-transform duration-700" />
                </div>
            </motion.div>

            {/* 👤 IDENTITY PLATE */}
            <motion.div variants={itemVariants}>
                <div className="v-card flex flex-col items-center gap-5 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-void-indigo/10 blur-[40px] -mr-16 -mt-16 group-hover:bg-void-indigo/20 transition-colors duration-1000" />

                    <div className="w-24 h-24 rounded-[2rem] glass-liquid border-white/10 flex items-center justify-center relative shadow-2xl group-hover:scale-105 transition-transform duration-700">
                        <div className="absolute inset-2 border border-void-indigo/20 rounded-full animate-pulse" />
                        <UserIcon size={40} className="text-void-indigo" />
                    </div>

                    <div className="flex flex-col items-center gap-2 relative z-10">
                        <h2 className="text-[22px] font-black font-space text-white uppercase tracking-tight">
                            {firstName} {lastName}
                        </h2>
                        <div className="px-4 py-1.5 rounded-full bg-void-indigo/10 border border-void-indigo/20 flex items-center gap-2">
                            <div className="w-1.5 h-1.5 rounded-full bg-void-indigo animate-pulse" />
                            <span className="text-[10px] font-black text-void-indigo tracking-widest uppercase">
                                {t('profile.level_label', { level })}
                            </span>
                        </div>
                    </div>

                    <div className="w-full flex flex-col gap-2 mt-2">
                        <div className="flex justify-between items-end px-1">
                            <span className="text-[10px] font-black text-white/20 uppercase tracking-[0.2em]">{t('profile.next_layer')}</span>
                            <span className="text-[10px] font-black text-white/50 tracking-widest">{xp} <span className="text-white/10">/</span> {xpToNextLevel}</span>
                        </div>
                        <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden shadow-inner">
                            <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${xpProgress}%` }}
                                transition={{ duration: 1.5, ease: "easeOut" }}
                                className="h-full bg-void-indigo relative"
                            >
                                <div className="absolute inset-0 bg-[linear-gradient(90deg,transparent_0%,rgba(255,255,255,0.3)_50%,transparent_100%)] animate-[flow-shine_2s_infinite]" />
                            </motion.div>
                        </div>
                    </div>
                </div>
            </motion.div>

            {/* 📊 ATTRIBUTES GRID */}
            <motion.div variants={itemVariants} className="flex gap-4 mt-2 overflow-x-auto pb-5 no-scrollbar -mx-1 px-1">
                <AttributeItem icon={Cpu} label={t('profile.index')} value={Math.round(indexScore)} color="text-void-indigo" />
                <AttributeItem icon={Activity} label={t('profile.stable')} value={`${stability}%`} color="text-void-cyan" />
                <AttributeItem icon={Zap} label={t('profile.energy')} value={shards} color="text-void-amber" />
                <AttributeItem icon={TrendingUp} label={t('profile.streak')} value={syncStreak} color="text-void-rose" />
            </motion.div>

            {/* 🛠 ACTIONS SECTION */}
            <div className="flex flex-col gap-4 mt-2">
                <motion.button variants={itemVariants} className="w-full text-left">
                    <div className="v-card p-6 flex items-center justify-between group hover:border-void-indigo/40 active:scale-[0.98]">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-void-indigo/10 blur-[40px] -mr-16 -mt-16 group-hover:bg-void-indigo/20 transition-colors duration-700" />

                        <div className="flex items-center gap-6 relative z-10">
                            <div className="w-14 h-14 rounded-2xl glass-liquid bg-void-indigo/10 flex items-center justify-center text-void-indigo border border-white/10 shrink-0 group-hover:scale-110 transition-transform duration-500 shadow-inner">
                                <Award size={28} />
                            </div>
                            <div className="flex flex-col">
                                <span className="text-[18px] font-bold text-white group-hover:text-void-indigo transition-colors leading-tight">
                                    {t('profile.achievements')}
                                </span>
                                <span className="text-[10px] text-white/20 font-black tracking-widest uppercase mt-1">
                                    {t('profile.achievements_desc', { count: 3, total: 12 })}
                                </span>
                            </div>
                        </div>
                        <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/10 flex items-center justify-center text-void-indigo/70 group-hover:text-void-indigo group-hover:bg-white/20 group-hover:border-white/20 group-hover:translate-x-1 transition-all shrink-0">
                            <ChevronRight size={20} />
                        </div>
                    </div>
                </motion.button>

                <motion.button variants={itemVariants} className="w-full text-left">
                    <div className="v-card p-6 flex items-center justify-between group hover:border-void-rose/40 active:scale-[0.98]">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-void-rose/10 blur-[40px] -mr-16 -mt-16 group-hover:bg-void-rose/20 transition-colors duration-700" />

                        <div className="flex items-center gap-6 relative z-10">
                            <div className="w-14 h-14 rounded-2xl glass-liquid bg-void-rose/10 flex items-center justify-center text-void-rose border border-white/10 shrink-0 group-hover:scale-110 transition-transform duration-500 shadow-inner">
                                <LogOut size={28} />
                            </div>
                            <div className="flex flex-col">
                                <span className="text-[18px] font-bold text-white group-hover:text-void-rose transition-colors leading-tight">
                                    {t('profile.logout')}
                                </span>
                                <span className="text-[10px] text-white/20 font-black tracking-widest uppercase mt-1">
                                    {t('profile.logout_desc')}
                                </span>
                            </div>
                        </div>
                        <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/10 flex items-center justify-center text-void-rose/70 group-hover:text-void-rose group-hover:bg-white/20 group-hover:border-white/20 group-hover:translate-x-1 transition-all shrink-0">
                            <ChevronRight size={20} />
                        </div>
                    </div>
                </motion.button>
            </div>
        </VPage>
    );
};
