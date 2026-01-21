import React, { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import {
    ListTodo, BookOpen, History, Brain, Zap, Target, TrendingUp, X, Filter
} from 'lucide-react';
import { useEntries, useHabitLogs, useHabits } from '../hooks/useQueries';
import { LoadingScreen } from '../components/visuals/LoadingScreen';
import { VPage } from '../components/layout/VPage';
import { VHeader } from '../components/layout/VHeader';
import { NeuralCalendar } from '../components/visuals/NeuralCalendar';
import { NeuralMessage } from '../components/chronicles/NeuralMessage';
import { HabitCard, CategoryColor, CategoryIcon } from '../components/habits/HabitCard';
import { VTabs } from '../components/ui/VTabs';

type TabType = 'habits' | 'diary';

export const Memory: React.FC = () => {
    const { t } = useTranslation();
    const [activeTab, setActiveTab] = useState<TabType>('diary');
    const [selectedDate, setSelectedDate] = useState(() => {
        const d = new Date();
        d.setHours(0, 0, 0, 0);
        return d;
    });
    const [viewDate, setViewDate] = useState(new Date());
    const [selectedHabitIds, setSelectedHabitIds] = useState<string[]>([]);
    const [currentFilterTab, setCurrentFilterTab] = useState<string>('all');

    const dateQuery = useMemo(() => {
        const y = selectedDate.getFullYear();
        const m = String(selectedDate.getMonth() + 1).padStart(2, '0');
        const d = String(selectedDate.getDate()).padStart(2, '0');
        return `${y}-${m}-${d}`;
    }, [selectedDate]);

    const monthRange = useMemo(() => {
        const start = new Date(viewDate.getFullYear(), viewDate.getMonth(), 1);
        const end = new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 0);
        const formatDate = (date: Date) => {
            const year = date.getFullYear();
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const day = String(date.getDate()).padStart(2, '0');
            return `${year}-${month}-${day}`;
        };

        return {
            from: formatDate(start),
            to: formatDate(end)
        };
    }, [viewDate]);

    const { data: habits, isLoading: habitsLoading } = useHabits(dateQuery, {
        enabled: activeTab === 'habits'
    });
    const { data: entries, isLoading: entriesLoading } = useEntries({
        all: true,
        from: monthRange.from,
        to: monthRange.to,
        enabled: activeTab === 'diary'
    });
    const { data: habitLogs, isLoading: logsLoading } = useHabitLogs(monthRange.from, monthRange.to, {
        enabled: activeTab === 'habits'
    });

    const handleSetToday = () => {
        const d = new Date();
        d.setHours(0, 0, 0, 0);
        setSelectedDate(d);
        setViewDate(d);
        setSelectedHabitIds([]);
        setCurrentFilterTab('all');
        (window as any).Telegram?.WebApp?.HapticFeedback?.impactOccurred('medium');
    };

    const displayDate = useMemo(() => {
        const months = t('months.full', { returnObjects: true }) as any;
        const day = selectedDate.getDate();
        const monthKey = selectedDate.toLocaleDateString('en-US', { month: 'long' }).toLowerCase();
        const month = months[monthKey] || selectedDate.toLocaleDateString('ru-RU', { month: 'long' });
        const year = selectedDate.getFullYear();
        return `${day} ${month.toUpperCase()} ${year}`;
    }, [selectedDate, t]);

    const chartData = useMemo(() => {
        const res: any[] = [];
        const entryMap = new Map<string, { v: number, e: boolean }>();

        const isFiltering = selectedHabitIds.length > 0;
        const totalCount = isFiltering ? selectedHabitIds.length : (habits?.length || 5);

        if (activeTab === 'habits') {
            habitLogs?.forEach(l => {
                if (isFiltering && !selectedHabitIds.includes(l.habitId)) return;

                if (l.status === 'COMPLETED') {
                    const d = new Date(l.createdAt).toDateString();
                    const cur = entryMap.get(d) || { v: 0, e: false };
                    const increment = 100 / totalCount;
                    entryMap.set(d, { v: cur.v + increment, e: false });
                }
            });
        } else {
            entries?.forEach(ent => {
                const d = new Date(ent.createdAt).toDateString();
                entryMap.set(d, { v: 100, e: false });
            });
        }

        entryMap.forEach((data, dateStr) => {
            res.push({
                date: new Date(dateStr),
                value: Math.min(100, data.v),
                hasEntry: data.e
            });
        });

        return res;
    }, [activeTab, entries, habitLogs, habits, selectedHabitIds]);

    const groupedHabits = useMemo(() => {
        if (!habits) return {};
        const categories: Record<string, any[]> = { mind: [], body: [], focus: [], growth: [] };
        habits.forEach(h => {
            if (categories[h.category]) {
                categories[h.category].push(h);
            }
        });
        return Object.fromEntries(Object.entries(categories).filter(([_, h]) => h.length > 0));
    }, [habits]);

    const toggleHabit = (habitId: string) => {
        setSelectedHabitIds(prev =>
            prev.includes(habitId)
                ? prev.filter(id => id !== habitId)
                : [...prev, habitId]
        );
        (window as any).Telegram?.WebApp?.HapticFeedback?.selectionChanged();
    };

    const dayEntries = useMemo(() => {
        if (!entries) return [];
        const target = selectedDate.toDateString();
        return entries.filter(e => new Date(e.createdAt).toDateString() === target).reverse();
    }, [entries, selectedDate]);

    if (habitsLoading || entriesLoading || logsLoading) return <LoadingScreen />;

    return (
        <VPage>
            <VHeader
                title={selectedHabitIds.length === 1
                    ? habits?.find(h => h.id === selectedHabitIds[0])?.title || t('chronicles.habit_focus')
                    : selectedHabitIds.length > 1
                        ? t('chronicles.multi_focus', { count: selectedHabitIds.length })
                        : t('chronicles.title')}
                subtitle={t('chronicles.neural_records')}
                icon={History}
                onIconClick={handleSetToday}
                iconColor="text-void-cyan"
                pulsing={false}
            />

            <div className="flex flex-col gap-6">
                <VTabs
                    activeId={activeTab}
                    activeColor="indigo"
                    onChange={(id) => {
                        setActiveTab(id as TabType);
                        if (id === 'diary') {
                            setSelectedHabitIds([]);
                            setCurrentFilterTab('all');
                        }
                    }}
                    options={[
                        { id: 'diary', label: t('journal.resonance_title'), icon: History },
                        { id: 'habits', label: t('shards.activity'), icon: ListTodo }
                    ]}
                />

                <AnimatePresence>
                    {activeTab === 'habits' && (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.98 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.98 }}
                            className="flex flex-col gap-5"
                        >
                            {/* 🌌 SELECTED CHIPS BANK */}
                            <AnimatePresence>
                                {selectedHabitIds.length > 0 && (
                                    <motion.div
                                        initial={{ opacity: 0, height: 0 }}
                                        animate={{ opacity: 1, height: 'auto' }}
                                        exit={{ opacity: 0, height: 0 }}
                                        className="flex flex-wrap gap-2 pb-2 border-b border-white/5"
                                    >
                                        {selectedHabitIds.map(id => {
                                            const habit = habits?.find(h => h.id === id);
                                            if (!habit) return null;
                                            return (
                                                <motion.button
                                                    layout
                                                    key={`active-${id}`}
                                                    onClick={() => toggleHabit(id)}
                                                    className="px-3 py-1.5 rounded-full bg-white text-black text-[9px] font-black uppercase tracking-widest flex items-center gap-2 shadow-xl"
                                                >
                                                    <div className={`w-1 h-1 rounded-full ${CategoryColor(habit.category).replace('text-', 'bg-')}`} />
                                                    {habit.title}
                                                    <X size={10} strokeWidth={3} />
                                                </motion.button>
                                            );
                                        })}
                                        <button
                                            onClick={() => setSelectedHabitIds([])}
                                            className="px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-white/40 text-[9px] font-black uppercase tracking-widest hover:bg-white/10 transition-all"
                                        >
                                            {t('common.reset')}
                                        </button>
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            {/* 🌀 FILTER ENGINE ENGINE */}
                            <div className="flex flex-col gap-3">
                                <div className="flex items-center gap-2 px-1">
                                    <Filter size={10} className="text-void-indigo opacity-50" />
                                    <span className="text-[9px] font-black uppercase tracking-[0.4em] text-white/30 font-space">
                                        {t('shards.filter_by')}
                                    </span>
                                </div>
                                <VTabs
                                    activeId={currentFilterTab}
                                    onChange={(id) => setCurrentFilterTab(id)}
                                    size="sm"
                                    options={[
                                        { id: 'all', label: t('spheres.all'), icon: Filter },
                                        { id: 'mind', label: t('spheres.mind'), icon: Brain, activeColor: 'indigo' },
                                        { id: 'body', label: t('spheres.body'), icon: Zap, activeColor: 'amber' },
                                        { id: 'focus', label: t('spheres.focus'), icon: Target, activeColor: 'rose' },
                                        { id: 'growth', label: t('spheres.growth'), icon: TrendingUp, activeColor: 'cyan' }
                                    ]}
                                />
                            </div>

                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={currentFilterTab}
                                    initial={{ opacity: 0, y: 5 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -5 }}
                                    className="grid grid-cols-2 gap-2"
                                >
                                    {(currentFilterTab === 'all'
                                        ? habits || []
                                        : groupedHabits[currentFilterTab] || []
                                    ).map((habit) => {
                                        const isSelected = selectedHabitIds.includes(habit.id);
                                        const catColor = CategoryColor(habit.category);

                                        return (
                                            <motion.button
                                                key={habit.id}
                                                onClick={() => toggleHabit(habit.id)}
                                                whileTap={{ scale: 0.97 }}
                                                className={`
                                                    h-11 px-4 rounded-xl border flex items-center gap-3 transition-all duration-300
                                                    ${isSelected
                                                        ? `bg-void-indigo border-void-indigo text-white shadow-[0_0_15px_rgba(129,140,248,0.3)]`
                                                        : 'bg-white/[0.02] border-white/5 hover:border-white/20 text-white/40'
                                                    }
                                                `}
                                            >
                                                <div className={`
                                                    w-5 h-5 rounded-md flex items-center justify-center
                                                    ${isSelected ? 'bg-white/20' : 'bg-white/[0.05]'}
                                                `}>
                                                    <CategoryIcon category={habit.category} size={12} className={isSelected ? 'text-white' : catColor} />
                                                </div>
                                                <span className="text-[10px] font-black truncate uppercase tracking-widest font-space">
                                                    {habit.title}
                                                </span>
                                            </motion.button>
                                        );
                                    })}
                                    {(currentFilterTab !== 'all' && (!groupedHabits[currentFilterTab] || groupedHabits[currentFilterTab].length === 0)) && (
                                        <div className="col-span-2 py-8 text-center opacity-20 italic text-[10px] uppercase tracking-widest font-space">
                                            {t('shards.empty_state_1')}
                                        </div>
                                    )}
                                </motion.div>
                            </AnimatePresence>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            <div className="mt-4">
                <NeuralCalendar
                    selectedDate={selectedDate}
                    setSelectedDate={setSelectedDate}
                    viewDate={viewDate}
                    setViewDate={setViewDate}
                    data={chartData}
                    activeTab={activeTab}
                    accentColor={
                        activeTab === 'habits'
                            ? (selectedHabitIds.length === 1
                                ? (habits?.find(h => h.id === selectedHabitIds[0])?.category === 'body' || habits?.find(h => h.id === selectedHabitIds[0])?.category === 'focus' ? 'rose' : 'indigo')
                                : 'indigo')
                            : 'cyan'
                    }
                    showLegend={true}
                />
            </div>

            <div className="flex flex-col gap-6 mt-8">
                <div className="flex items-center justify-between px-1">
                    <div className="flex flex-col gap-1">
                        <span className="text-[9px] font-black text-void-amber uppercase tracking-[0.5em] font-space opacity-80">{t('common.time_label')}</span>
                        <h2 className="text-[18px] font-black text-white tracking-widest leading-none uppercase font-space">
                            {displayDate}
                        </h2>
                    </div>
                </div>

                <AnimatePresence mode="wait">
                    {activeTab === 'habits' ? (
                        <motion.div key="habits-view" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="flex flex-col gap-6">
                            {(!habits || habits.length === 0) ? (
                                <div className="flex flex-col items-center justify-center py-12 px-8 text-center gap-6">
                                    <div className="w-20 h-20 rounded-[2.5rem] bg-white/[0.03] border border-white/5 flex items-center justify-center shadow-[0_0_50px_rgba(129,140,248,0.1)]">
                                        <ListTodo size={40} className="text-void-indigo/60" />
                                    </div>
                                    <div className="flex flex-col gap-2 max-w-[260px]">
                                        <h3 className="text-[17px] font-black tracking-[0.4em] text-white/50 uppercase font-space">
                                            {t('shards.empty_state_1')}
                                        </h3>
                                    </div>
                                </div>
                            ) : (
                                Object.entries(groupedHabits).map(([category, categoryHabits]) => {
                                    // Visual filtering in the list
                                    const isDimmed = selectedHabitIds.length > 0 && !categoryHabits.some(h => selectedHabitIds.includes(h.id));

                                    return (
                                        <div key={category} className={`flex flex-col gap-4 transition-all duration-300 ${isDimmed ? 'opacity-20 scale-[0.98]' : 'opacity-100'}`}>
                                            <div className="flex items-center gap-3 px-1">
                                                <div className={`w-8 h-8 rounded-xl border glass-liquid flex items-center justify-center ${CategoryColor(category)}`}>
                                                    <CategoryIcon category={category} size={16} />
                                                </div>
                                                <div className="flex flex-col">
                                                    <h2 className="text-[14px] font-black uppercase tracking-[0.1em] text-white font-space leading-none text-left">
                                                        {t(`spheres.${category}`)}
                                                    </h2>
                                                    <div className="flex items-center gap-1.5 mt-1.5">
                                                        <div className="w-16 h-0.5 bg-white/5 rounded-full overflow-hidden">
                                                            <motion.div
                                                                initial={{ width: 0 }}
                                                                animate={{ width: `${(categoryHabits.filter(h => h.completed || h.skipped).length / categoryHabits.length) * 100}%` }}
                                                                className={`h-full ${CategoryColor(category).replace('text-', 'bg-')}`}
                                                            />
                                                        </div>
                                                        <span className="text-[8px] font-black text-white/30 tracking-widest uppercase">
                                                            {Math.round((categoryHabits.filter(h => h.completed || h.skipped).length / categoryHabits.length) * 100)}%
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="flex flex-col gap-2.5">
                                                {categoryHabits.map((habit) => (
                                                    <HabitCard
                                                        key={habit.id}
                                                        habit={habit}
                                                        selectedDate={selectedDate}
                                                    />
                                                ))}
                                            </div>
                                        </div>
                                    )
                                })
                            )}
                        </motion.div>
                    ) : (
                        <motion.div key="resonance-view" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="flex flex-col gap-6">
                            {dayEntries.length === 0 ? (
                                <div className="flex flex-col items-center justify-center py-12 px-8 text-center gap-6">
                                    <div className="w-20 h-20 rounded-[2.5rem] bg-white/[0.03] border border-white/5 flex items-center justify-center shadow-[0_0_50px_rgba(34,211,238,0.15)]">
                                        <BookOpen size={40} className="text-void-cyan opacity-80" />
                                    </div>
                                    <div className="flex flex-col gap-2 max-w-[260px]">
                                        <h3 className="text-[17px] font-black tracking-[0.4em] text-white/50 uppercase font-space">
                                            {t('journal.empty_feed')}
                                        </h3>
                                    </div>
                                </div>
                            ) : (
                                dayEntries.map(entry => (
                                    <NeuralMessage
                                        key={entry.id}
                                        entry={entry}
                                        showAiIcon={true}
                                    />
                                ))
                            )}
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </VPage>
    );
};
