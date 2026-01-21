import React from 'react';
import { useTranslation } from 'react-i18next';
import { BarChart2, BookOpen, RefreshCcw, PenTool, ListTodo } from 'lucide-react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { LoadingScreen } from '../components/visuals/LoadingScreen';
import { ErrorState } from '../components/visuals/ErrorState';
import { VPage } from '../components/layout/VPage';
import { useUser, useHabitLogs, useHeatmap, useHabits } from '../hooks/useQueries';
import { useAppStore } from '../store/useAppStore';
import { User } from '../types';
import { HeatmapEngine } from '../components/visuals/HeatmapEngine';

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

export const Dashboard: React.FC = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const { isInitialized } = useAppStore();
    const { data: user, isLoading: userLoading, isError, refetch } = useUser();
    const range = React.useMemo(() => {
        const now = new Date();
        now.setHours(0, 0, 0, 0);
        const day = now.getDay();
        const diffToMonday = day === 0 ? 6 : day - 1;
        const monday = new Date(now);
        monday.setDate(now.getDate() - diffToMonday);
        const sunday = new Date(monday);
        sunday.setDate(monday.getDate() + 6);
        const formatDate = (d: Date) => {
            const year = d.getFullYear();
            const month = String(d.getMonth() + 1).padStart(2, '0');
            const day = String(d.getDate()).padStart(2, '0');
            return `${year}-${month}-${day}`;
        };

        return {
            from: formatDate(monday),
            to: formatDate(sunday),
            daysToShow: 7,
            sunday
        };
    }, []);

    const todayStr = React.useMemo(() => {
        const d = new Date();
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }, []);

    const { data: heatmapData, isLoading: heatmapLoading } = useHeatmap(range.from, range.to);
    const { data: habits = [], isLoading: habitsLoading } = useHabits(todayStr);
    const { isLoading: logsLoading } = useHabitLogs();

    const currentWeekInfo = React.useMemo(() => {
        const now = new Date();
        now.setHours(0, 0, 0, 0);
        const day = now.getDay();
        const diffToMonday = day === 0 ? 6 : day - 1;
        const monday = new Date(now);
        monday.setDate(now.getDate() - diffToMonday);

        const sunday = new Date(monday);
        sunday.setDate(monday.getDate() + 6);

        return {
            monday,
            sunday,
            daysToShow: 7
        };
    }, []);

    const rhythmStats = React.useMemo(() => {
        const total = habits.length;
        const completed = habits.filter(h => h.completed).length;
        const skipped = habits.filter(h => h.skipped).length;
        const remaining = total - completed - skipped;
        const progress = total > 0 ? Math.round(((completed + skipped) / total) * 100) : 0;

        // Group by category for visual pips
        const spheres = {
            mind: { done: habits.filter(h => h.category === 'mind' && h.completed).length, total: habits.filter(h => h.category === 'mind').length, color: 'text-indigo-400' },
            body: { done: habits.filter(h => h.category === 'body' && h.completed).length, total: habits.filter(h => h.category === 'body').length, color: 'text-amber-400' },
            focus: { done: habits.filter(h => h.category === 'focus' && h.completed).length, total: habits.filter(h => h.category === 'focus').length, color: 'text-rose-400' },
            growth: { done: habits.filter(h => h.category === 'growth' && h.completed).length, total: habits.filter(h => h.category === 'growth').length, color: 'text-cyan-400' }
        };

        return { total, completed, skipped, remaining, progress, spheres };
    }, [habits]);

    const voidData = React.useMemo(() => {
        if (!heatmapData) return [];
        return heatmapData.map((d: { date: string, value: number, hasEntry: boolean }) => {
            const [y, m, dstr] = d.date.split('-').map(Number);
            return {
                date: new Date(y, m - 1, dstr),
                // Binary Logic: Only if Entry Exists -> Full Color. Ignore Habit Intensity here.
                value: d.hasEntry ? 100 : 0,
                hasEntry: d.hasEntry
            };
        });
    }, [heatmapData]);

    if (!isInitialized || userLoading || heatmapLoading || logsLoading || habitsLoading) return <LoadingScreen />;

    if (isError || !user) {
        return <ErrorState onRetry={refetch} />;
    }

    const { level, archetype, stability, syncStreak } = user as User;

    return (
        <VPage className="!gap-3">
            {/* 🛡 HEADER: IDENTITY PLATE */}
            <motion.div variants={itemVariants} className="v-header mt-2 !mb-0 w-full">
                <div className="flex flex-col gap-0.5 flex-1">
                    <span className="text-[10px] font-black text-void-cyan/90 uppercase tracking-[0.3em] font-space">
                        {t(`dashboard.archetypes.${(archetype || 'voyager').toLowerCase()}`)}
                    </span>
                    <h1 className="text-h1 flex items-center gap-4 flex-1">
                        <span className="shrink-0">{t('dashboard.level_short')} {level}</span>
                        <div className="flex-1 h-1.5 bg-white/5 rounded-full overflow-hidden mt-1 relative border border-white/5">
                            <div className="absolute inset-0 bg-void-cyan/20 blur-[6px]" />
                            <div className="h-full bg-void-cyan shadow-[0_0_12px_rgba(34,211,238,0.5)] relative z-10" style={{ width: `${(user.shards % 100)}%` }} />
                        </div>
                    </h1>
                </div>
            </motion.div>

            {/* 📊 ACTIVITY WIDGET: UNIFIED (CYAN THEME) */}
            <motion.div variants={itemVariants}>
                <div className="v-card flex flex-col gap-4">
                    <div className="flex items-center gap-2.5">
                        <div className="p-1.5 rounded-lg bg-void-cyan/10 border border-void-cyan/20">
                            <BookOpen size={14} className="text-void-cyan/90" />
                        </div>
                        <span className="text-[10px] font-black text-white/90 uppercase tracking-[0.2em] font-space">
                            {t('journal.resonance_title')}
                        </span>
                    </div>
                    <div className="w-full text-left transition-transform">
                        <HeatmapEngine
                            data={voidData}
                            daysToShow={currentWeekInfo.daysToShow}
                            endDate={currentWeekInfo.sunday}
                            showLegend={true}
                            variant="binary" // Binary Mode: On/Off, No Dots
                            colorScale={(v: number) => {
                                if (v === 0) return 'rgba(255,255,255,0.03)';
                                return `rgba(34, 211, 238, ${0.4})`; // Constant brightness for "Active"
                            }}
                            accentColor="cyan"
                            selectedDate={new Date()}
                        />
                    </div>
                </div>
            </motion.div>

            {/* 🥯 HABITS WIDGET: 2-COLUMN LAYOUT */}
            <motion.div variants={itemVariants}>
                <div onClick={() => navigate('/habits')} className="v-card flex items-start justify-between gap-4 cursor-pointer active:scale-[0.98] transition-all relative overflow-hidden group">
                    {/* Background glow base */}
                    <div className="absolute top-0 right-0 w-32 h-32 bg-void-cyan/5 blur-[40px] -translate-y-1/2 translate-x-1/2" />

                    {/* LEFT COLUMN: HEADER + STATS */}
                    <div className="flex flex-col justify-between min-h-[96px] flex-1 relative z-10">
                        <div className="flex items-center gap-2.5">
                            <div className="p-1.5 rounded-lg bg-void-cyan/10 border border-void-cyan/20 group-hover:border-void-cyan/40 transition-colors">
                                <ListTodo size={14} className="text-void-cyan" />
                            </div>
                            <span className="text-[10px] font-black text-white/90 uppercase tracking-[0.2em] font-space text-left">
                                {t('dashboard.rhythm_title')}
                            </span>
                        </div>

                        <div className="flex flex-wrap gap-x-6 gap-y-3 mt-auto">
                            <div className="flex flex-col text-left">
                                <span className="text-[18px] font-black text-white font-space leading-none">{rhythmStats.completed}</span>
                                <span className="text-[8px] font-bold text-void-cyan tracking-widest uppercase mt-1">{t('dashboard.completed_tasks')}</span>
                            </div>
                            <div className="flex flex-col text-left">
                                <span className="text-[18px] font-black text-white font-space leading-none">{rhythmStats.remaining}</span>
                                <span className="text-[8px] font-bold text-void-cyan tracking-widest uppercase mt-1">{t('dashboard.remaining_tasks')}</span>
                            </div>
                            <div className="flex flex-col text-left">
                                <span className="text-[18px] font-black text-white font-space leading-none">{rhythmStats.skipped}</span>
                                <span className="text-[8px] font-bold text-void-cyan tracking-widest uppercase mt-1">{t('dashboard.skipped_tasks')}</span>
                            </div>
                        </div>
                    </div>

                    {/* RIGHT COLUMN: PROGRESS CIRCLE */}
                    <div className="relative w-24 h-24 flex items-center justify-center shrink-0">
                        <svg className="w-full h-full -rotate-90 transform">
                            {/* Background Track */}
                            <circle
                                cx="48"
                                cy="48"
                                r="38"
                                stroke="currentColor"
                                strokeWidth="8"
                                fill="transparent"
                                className="text-white/[0.03]"
                            />
                            {/* Progress Fill (Shadow Removed) */}
                            <motion.circle
                                cx="48"
                                cy="48"
                                r="38"
                                stroke="currentColor"
                                strokeWidth="8"
                                fill="transparent"
                                strokeDasharray={2 * Math.PI * 38}
                                initial={{ strokeDashoffset: 2 * Math.PI * 38 }}
                                animate={{ strokeDashoffset: 2 * Math.PI * 38 * (1 - rhythmStats.progress / 100) }}
                                transition={{ duration: 1, ease: "easeOut", delay: 0.5 }}
                                strokeLinecap="round"
                                className="text-void-cyan"
                            />
                        </svg>
                        <div className="absolute flex flex-col items-center justify-center leading-none">
                            <span className="text-[18px] font-black text-white font-space">{rhythmStats.progress}%</span>
                        </div>
                    </div>
                </div>
            </motion.div>

            {/* 💎 CORE METRICS GRID (V3: STABILITY / STREAK) */}
            <motion.div variants={itemVariants}>
                <div className="grid grid-cols-2 gap-3">
                    {/* 1. STREAK */}
                    <div className="v-card !p-5 flex flex-col items-start justify-center gap-1 group min-h-[100px]">
                        <div className="flex items-center gap-2 mb-2">
                            <div className="p-1.5 rounded-lg bg-void-cyan/10 border border-void-cyan/20">
                                <RefreshCcw size={14} className="text-void-cyan/90" />
                            </div>
                            <span className="text-[10px] font-black text-white/90 uppercase tracking-[0.2em] font-space">{t('dashboard.sync_active')}</span>
                        </div>
                        <div className="flex flex-col items-start -ml-0.5">
                            <div className="text-3xl font-black font-space text-white tabular-nums leading-none">
                                {syncStreak}
                            </div>
                            <span className="text-[9px] font-black text-white/40 uppercase tracking-widest font-outfit mt-1 pl-0.5">{t('dashboard.streak_unit')}</span>
                        </div>
                    </div>

                    {/* 2. STABILITY */}
                    <div className="v-card !p-5 flex flex-col items-start justify-center gap-1 group min-h-[100px]">
                        <div className="flex items-center gap-2 mb-2">
                            <div className="p-1.5 rounded-lg bg-void-cyan/10 border border-void-cyan/20">
                                <BarChart2 size={14} className="text-void-cyan/90" />
                            </div>
                            <span className="text-[10px] font-black text-white/90 uppercase tracking-[0.2em] font-space">{t('dashboard.stability_label')}</span>
                        </div>
                        <div className="flex flex-col items-start -ml-0.5">
                            <div className="text-3xl font-black font-space text-white tabular-nums leading-none">
                                {stability}%
                            </div>
                            <span className="text-[9px] font-black text-white/40 uppercase tracking-widest font-outfit mt-1 pl-0.5">{t('dashboard.consistency_label')}</span>
                        </div>
                    </div>
                </div>
            </motion.div>

            {/* 📜 VOID WISDOM (DAILY QUOTE) */}
            <motion.div variants={itemVariants}>
                <div className="v-card !p-5 flex flex-col gap-3 justify-center items-start min-h-[100px]">
                    <div className="flex items-center gap-2 mb-1">
                        <div className="p-1.5 rounded-lg bg-void-cyan/10 border border-void-cyan/20">
                            <PenTool size={14} className="text-void-cyan/60" />
                        </div>
                        <span className="text-[10px] font-black text-white/60 uppercase tracking-[0.2em] font-space">{t('dashboard.wisdom_title')}</span>
                    </div>

                    <div className="flex flex-col gap-2 items-start w-full">
                        <p className="text-[14px] text-white font-medium leading-relaxed italic font-outfit text-left">
                            «{user.dailyQuote?.text || t(`quotes.q${(new Date().getDate() % 15) + 1}_text`)}»
                        </p>
                        <span className="text-[10px] text-white/40 uppercase tracking-widest font-black font-space self-end">
                            {user.dailyQuote?.author || t(`quotes.q${(new Date().getDate() % 15) + 1}_author`)}
                        </span>
                    </div>
                </div>
            </motion.div>
        </VPage>
    );
};
