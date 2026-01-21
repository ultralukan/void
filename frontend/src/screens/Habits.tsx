import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
// removed unused imports
import { Plus, Edit3, Filter, EyeOff, ListTodo, Brain, Zap, Target, TrendingUp } from 'lucide-react';
import { HabitCard, CategoryColor, CategoryIcon } from '../components/habits/HabitCard';
import { motion, AnimatePresence } from 'framer-motion';
import { z } from 'zod';
import { LoadingScreen } from '../components/visuals/LoadingScreen';
import { ErrorState } from '../components/visuals/ErrorState';

// 💠 dnd-kit COMPONENTS
import {
    DndContext,
    closestCenter,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
    DragOverlay,
    defaultDropAnimationSideEffects
} from '@dnd-kit/core';
import {
    arrayMove,
    SortableContext,
    sortableKeyboardCoordinates,
    verticalListSortingStrategy,
    useSortable
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { restrictToVerticalAxis, restrictToWindowEdges } from '@dnd-kit/modifiers';

// 💠 UI COMPONENTS
import { VButton } from '../components/ui/VButton';
import { VInput } from '../components/ui/VInput';
import { VBottomSheet } from '../components/ui/VBottomSheet';
import { VPage } from '../components/layout/VPage';
import { useToast } from '../components/ui/Toast';
import { VTabs } from '../components/ui/VTabs';

import {
    useHabits,
    // useUser,
    useToggleHabitMutation,
    useCreateHabitMutation,
    useDeleteHabitMutation,
    useReorderHabitsMutation,
    useUser
} from '../hooks/useQueries';
import { Habit } from '../types';
// removed unused imports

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


export const Habits: React.FC = () => {
    const { t } = useTranslation();
    const selectedDate = useMemo(() => {
        const d = new Date();
        d.setHours(0, 0, 0, 0);
        return d;
    }, []);

    const dateStr = useMemo(() => {
        const year = selectedDate.getFullYear();
        const month = String(selectedDate.getMonth() + 1).padStart(2, '0');
        const day = String(selectedDate.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }, [selectedDate]);

    const { data: habits = [], isLoading: habitsLoading, isError, refetch } = useHabits(dateStr);
    const { data: user } = useUser();
    const toggleMutation = useToggleHabitMutation();
    const createHabitMutation = useCreateHabitMutation();
    const deleteHabitMutation = useDeleteHabitMutation();
    const reorderMutation = useReorderHabitsMutation();
    const { showToast } = useToast();

    const [isAddOpen, setIsAddOpen] = useState(false);
    const [isEditMode, setIsEditMode] = useState(false);
    const [isHideCompleted, setIsHideCompleted] = useState(false);
    const [activeId, setActiveId] = useState<string | null>(null);

    // ⚡️ PERFORMANCE OPTIMIZED LOCAL STATE
    const [localHabits, setLocalHabits] = useState<Habit[]>([]);
    const syncTimeout = useRef<any>(null);

    useEffect(() => {
        setLocalHabits(habits);
    }, [habits]);

    const [newHabit, setNewHabit] = useState<{
        title: string;
        category: 'mind' | 'body' | 'focus' | 'growth';
        daysOfWeek: string;
    }>({
        title: '',
        category: 'mind',
        daysOfWeek: '1,2,3,4,5,6,7'
    });

    const [repeatType, setRepeatType] = useState<'daily' | 'custom'>('daily');
    const [customDays, setCustomDays] = useState<number[]>([]);

    const [error, setError] = useState<string | null>(null);

    const resetNewHabit = useCallback(() => {
        setNewHabit({ title: '', category: 'mind', daysOfWeek: '1,2,3,4,5,6,7' });
        setRepeatType('daily');
        setCustomDays([]);
        setError(null);
    }, []);

    // Reset when opening modal to ensure fresh state
    useEffect(() => {
        if (isAddOpen) {
            resetNewHabit();
        }
    }, [isAddOpen, resetNewHabit]);
    const hasInitiallyLoaded = useRef(false);

    if (!habitsLoading && !hasInitiallyLoaded.current) {
        hasInitiallyLoaded.current = true;
    }

    if (isError) {
        return <ErrorState onRetry={refetch} />;
    }

    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: { distance: 8 }
        }),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    const habitSchema = useMemo(() => z.object({
        title: z.string()
            .min(2, t('shards.validation.title_min'))
            .max(50, t('shards.validation.title_max'))
    }), [t]);

    const handleToggleHabit = useCallback((habitId: string, status: 'COMPLETED' | 'SKIPPED' = 'COMPLETED') => {
        toggleMutation.mutate({ habitId, date: dateStr, status });
    }, [dateStr, toggleMutation]);

    const handleCreateHabit = useCallback(() => {
        try {
            habitSchema.parse(newHabit);
            setError(null);
            createHabitMutation.mutate(newHabit, {
                onSuccess: () => {
                    setIsAddOpen(false);
                    resetNewHabit();
                },
                onError: (err: any) => {
                    const rawError = err?.response?.data?.error || err?.message;
                    const message = rawError === 'LIMIT_REACHED_FREE' ? t('shards.limit_reached_free') :
                        rawError === 'LIMIT_REACHED_PREMIUM' ? t('shards.limit_reached_premium') :
                            rawError || t('errors.connection_lost');
                    showToast(message, 'error');
                }
            });
        } catch (err: any) {
            if (err instanceof z.ZodError) {
                setError(err.issues[0].message);
            }
        }
    }, [newHabit, habitSchema, createHabitMutation, t, showToast]);

    const handleDeleteHabit = useCallback((id: string) => {
        deleteHabitMutation.mutate(id);
    }, [deleteHabitMutation]);

    const handleDragStart = (event: any) => {
        setActiveId(event.active.id);
    };

    const handleDragEnd = (event: any) => {
        const { active, over } = event;
        setActiveId(null);

        if (!over || active.id === over.id) return;

        const activeHabit = localHabits.find(h => h.id === active.id);
        const overHabit = localHabits.find(h => h.id === over.id);

        if (!activeHabit || !overHabit || activeHabit.category !== overHabit.category) return;

        const oldIndex = localHabits.findIndex(h => h.id === active.id);
        const newIndex = localHabits.findIndex(h => h.id === over.id);

        const newOrder = arrayMove(localHabits, oldIndex, newIndex);
        setLocalHabits(newOrder);

        if (syncTimeout.current) clearTimeout(syncTimeout.current);
        syncTimeout.current = setTimeout(() => {
            reorderMutation.mutate(newOrder.map(h => h.id));
        }, 800);
    };

    const filteredHabits = useMemo(() => {
        if (!isHideCompleted) return localHabits;
        return localHabits.filter(h => !h.completed && !h.skipped);
    }, [localHabits, isHideCompleted]);

    const groupedHabits = useMemo(() => {
        const categories: Record<string, Habit[]> = { mind: [], body: [], focus: [], growth: [] };
        filteredHabits.forEach(h => {
            if (categories[h.category]) categories[h.category].push(h);
        });
        return categories;
    }, [filteredHabits]);

    const activeCategories = useMemo(() => {
        return Object.entries(groupedHabits).filter(([_, h]) => (h as Habit[]).length > 0) as [Habit['category'], Habit[]][];
    }, [groupedHabits]);

    const habitsCountByCategory = useMemo(() => {
        const counts: Record<string, number> = { mind: 0, body: 0, focus: 0, growth: 0 };
        localHabits.forEach(h => {
            if (counts[h.category] !== undefined) counts[h.category]++;
        });
        return counts;
    }, [localHabits]);

    const isCategoryAtLimit = useCallback((category: string) => {
        if (!user) return false;
        const limit = user.isPremium ? 10 : 1;
        return (habitsCountByCategory[category] || 0) >= limit;
    }, [user, habitsCountByCategory]);

    const isFirstLoad = !hasInitiallyLoaded.current && habitsLoading;

    return (
        <VPage>
            {isFirstLoad && <LoadingScreen />}
            <motion.div variants={itemVariants} className="v-header mt-2 !mb-0">
                <div className="flex flex-col gap-1">
                    <h1 className="text-h1">{t('shards.title')}</h1>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={() => setIsHideCompleted(!isHideCompleted)}
                        disabled={habits.length === 0}
                        className={`w-11 h-11 rounded-xl border flex items-center justify-center transition-all ${habits.length === 0 ? 'opacity-20 pointer-events-none' :
                            isHideCompleted ? 'bg-void-indigo text-black border-void-indigo shadow-[0_0_20px_rgba(129,140,248,0.2)]' :
                                'border-white/10 glass-liquid text-white/40 hover:text-white hover:border-white/20'
                            }`}
                    >
                        {isHideCompleted ? <Filter size={18} strokeWidth={3} /> : <EyeOff size={18} />}
                    </button>

                    <button
                        onClick={() => setIsEditMode(!isEditMode)}
                        disabled={habits.length === 0}
                        className={`w-11 h-11 rounded-xl border flex items-center justify-center shadow-xl transition-all duration-200 active:scale-90 ${habits.length === 0 ? 'opacity-20 pointer-events-none' :
                            isEditMode ? 'bg-void-amber/20 text-void-amber border-void-amber/40 shadow-[0_0_20px_rgba(245,158,11,0.2)] scale-95' :
                                'border-white/10 glass-liquid text-white/40 hover:text-white hover:border-white/20'
                            }`}
                    >
                        <Edit3 size={18} />
                    </button>

                    <button
                        onClick={() => setIsAddOpen(true)}
                        className="w-11 h-11 rounded-xl border border-white/10 glass-liquid flex items-center justify-center shadow-xl transition-all duration-200 active:scale-90 text-void-indigo hover:text-white hover:border-white/30 hover:bg-void-indigo/20"
                    >
                        <Plus size={24} strokeWidth={3} className={habits.length === 0 ? 'animate-pulse' : ''} />
                    </button>
                </div>
            </motion.div>

            {/* 🕰 TIMESTAMP HEADER */}
            <motion.div variants={itemVariants} className="px-1 mt-1 mb-2">
                <div className="flex flex-col gap-1">
                    <span className="text-[9px] font-black text-void-amber uppercase tracking-[0.5em] font-space opacity-80">{t('common.time_label')}</span>
                    <h2 className="text-[18px] font-black text-white tracking-widest leading-none uppercase font-space">
                        {new Date().toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' }).toUpperCase()}
                    </h2>
                </div>
            </motion.div>

            <motion.div variants={itemVariants} className="flex flex-col gap-8">
                <DndContext
                    sensors={sensors}
                    collisionDetection={closestCenter}
                    onDragStart={handleDragStart}
                    onDragEnd={handleDragEnd}
                    modifiers={[restrictToVerticalAxis, restrictToWindowEdges]}
                >
                    {habitsLoading ? (
                        <div className="flex flex-col gap-6 pt-5">
                            {[1, 2].map(i => <div key={i} className="h-24 w-full rounded-[2.5rem] bg-white/5 animate-pulse" />)}
                        </div>
                    ) : (habits.length === 0 || (isHideCompleted && filteredHabits.length === 0)) ? (
                        <div className="flex flex-col items-center justify-center py-20 px-8 text-center gap-6">
                            <div className="w-20 h-20 rounded-[2.5rem] glass-liquid border-white/10 flex items-center justify-center shadow-[0_0_50px_rgba(129,140,248,0.15)] animate-pulse-slow">
                                <ListTodo size={40} className="text-void-indigo/60" />
                            </div>
                            <div className="flex flex-col gap-2 max-w-[260px]">
                                <h3 className="text-[17px] font-black tracking-[0.4em] text-white/50 uppercase font-space">
                                    {isHideCompleted ? t('shards.all_done_title') || "All Clear" : t('shards.empty_state_1')}
                                </h3>
                                {!isHideCompleted && (
                                    <p className="text-[12px] font-medium text-white/30 font-outfit leading-normal">
                                        {t('shards.empty_state_2')}
                                    </p>
                                )}
                            </div>
                        </div>
                    ) : (
                        activeCategories.map(([category, categoryHabits]) => (
                            <div key={category} className="flex flex-col gap-4">
                                {/* 🏷 SPHERE HEADER */}
                                <div className="flex items-center justify-between px-1">
                                    <div className="flex items-center gap-3">
                                        <div className={`w-9 h-9 rounded-xl border glass-liquid flex items-center justify-center ${CategoryColor(category)}`}>
                                            <CategoryIcon category={category} size={18} />
                                        </div>
                                        <div className="flex flex-col">
                                            <h2 className="text-[15px] font-black uppercase tracking-[0.1em] text-white font-space leading-none">
                                                {t(`spheres.${category}`)}
                                            </h2>
                                            <div className="flex items-center gap-1.5 mt-1.5">
                                                <div className="w-20 h-1 bg-white/5 rounded-full overflow-hidden">
                                                    <motion.div
                                                        initial={{ width: 0 }}
                                                        animate={{ width: `${(categoryHabits.filter(h => h.completed || h.skipped).length / categoryHabits.length) * 100}%` }}
                                                        className={`h-full ${CategoryColor(category).replace('text-', 'bg-')}`}
                                                    />
                                                </div>
                                                <span className="text-[8px] font-black text-white/60 uppercase tracking-[0.2em] whitespace-nowrap">
                                                    {Math.round((categoryHabits.filter(h => h.completed || h.skipped).length / categoryHabits.length) * 100)}%
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex flex-col gap-2.5">
                                    <SortableContext items={categoryHabits.map(h => h.id)} strategy={verticalListSortingStrategy}>
                                        {categoryHabits.map((habit) => (
                                            <SortableHabitItem
                                                key={habit.id}
                                                habit={habit}
                                                isEditMode={isEditMode}
                                                selectedDate={selectedDate}
                                                handleToggleHabit={handleToggleHabit}
                                                handleDeleteHabit={handleDeleteHabit}
                                            />
                                        ))}
                                    </SortableContext>
                                </div>
                            </div>
                        ))
                    )}

                    <DragOverlay dropAnimation={{
                        sideEffects: defaultDropAnimationSideEffects({
                            styles: { active: { opacity: '0.5' } }
                        })
                    }}>
                        {activeId ? (
                            <div className="w-full opacity-100 scale-105 transition-transform duration-100">
                                <HabitCard habit={localHabits.find(h => h.id === activeId)!} isDragging />
                            </div>
                        ) : null}
                    </DragOverlay>
                </DndContext>
            </motion.div>

            <VBottomSheet isOpen={isAddOpen} onClose={() => setIsAddOpen(false)} title={t('shards.add_title')}>
                <div className="flex flex-col gap-6 pt-2">
                    {/* 🖋 INPUT PHASE */}
                    <div className="relative group">
                        <VInput
                            autoFocus
                            label={t('shards.add_objective')}
                            placeholder={t('shards.add_placeholder')}
                            value={newHabit.title}
                            error={error || undefined}
                            onChange={(e) => { setNewHabit({ ...newHabit, title: e.target.value }); if (error) setError(null); }}
                            className="!text-[22px] !font-black !tracking-tight !bg-transparent !border-0 !border-b-2 !border-white/5 focus:!border-void-indigo/30 transition-all !px-0 !pb-2 !rounded-none !shadow-none !font-space uppercase"
                        />
                    </div>

                    {/* 💠 SPHERE GLYPH SELECTOR */}
                    <div className="flex flex-col gap-4">
                        <VTabs
                            activeId={newHabit.category}
                            onChange={(id) => setNewHabit({ ...newHabit, category: id as any })}
                            options={[
                                { id: 'mind', label: t('spheres.mind'), icon: Brain, activeColor: 'indigo' },
                                { id: 'body', label: t('spheres.body'), icon: Zap, activeColor: 'amber' },
                                { id: 'focus', label: t('spheres.focus'), icon: Target, activeColor: 'rose' },
                                { id: 'growth', label: t('spheres.growth'), icon: TrendingUp, activeColor: 'cyan' }
                            ]}
                        />

                        {/* ℹ️ LEVEL 2 DETAILS */}
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={newHabit.category}
                                initial={{ opacity: 0, scale: 0.98 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 1.02 }}
                                className="flex flex-col items-center text-center gap-1.5 px-4"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-[1px] bg-gradient-to-r from-transparent to-white/10" />
                                    <span className={`text-[12px] font-black tracking-[0.4em] uppercase font-space ${CategoryColor(newHabit.category)}`}>
                                        {t(`spheres.${newHabit.category}`)}
                                    </span>
                                    <div className="w-8 h-[1px] bg-gradient-to-l from-transparent to-white/10" />
                                </div>
                                <p className="text-[14px] text-white/60 font-medium font-outfit tracking-normal">
                                    {isCategoryAtLimit(newHabit.category)
                                        ? (user?.isPremium
                                            ? t('shards.limit_reached_premium_short') || "Peak Capacity Reached"
                                            : t('shards.limit_reached_free_short') || "Upgrade for More Slots")
                                        : t(`shards.help_${newHabit.category}`)}
                                </p>
                            </motion.div>
                        </AnimatePresence>
                    </div>

                    {/* 🔄 RHYTHM SELECTOR */}
                    <div className="flex flex-col gap-4">
                        <VTabs
                            activeId={repeatType}
                            onChange={(id) => {
                                const type = id as 'daily' | 'custom';
                                setRepeatType(type);
                                if (type === 'daily') {
                                    setNewHabit(prev => ({ ...prev, daysOfWeek: '1,2,3,4,5,6,7' }));
                                } else {
                                    setNewHabit(prev => ({ ...prev, daysOfWeek: customDays.join(',') }));
                                }
                            }}
                            options={[
                                { id: 'daily', label: t('shards.repeat_daily') },
                                { id: 'custom', label: t('shards.repeat_custom') }
                            ]}
                        />

                        {repeatType === 'custom' && (
                            <motion.div
                                initial={{ opacity: 0, y: 5 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="flex justify-between gap-1"
                            >
                                {[1, 2, 3, 4, 5, 6, 7].map((day) => {
                                    const isSelected = customDays.includes(day);
                                    const dayName = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'][day - 1];
                                    return (
                                        <button
                                            key={day}
                                            onClick={() => {
                                                const next = isSelected
                                                    ? customDays.filter(d => d !== day)
                                                    : [...customDays, day].sort();
                                                if (next.length === 0) return;
                                                setCustomDays(next);
                                                setNewHabit(prev => ({ ...prev, daysOfWeek: next.join(',') }));
                                            }}
                                            className={`flex-1 h-9 rounded-lg border flex items-center justify-center text-[10px] font-black transition-all duration-300 font-space ${isSelected
                                                ? 'bg-white border-white text-black shadow-md'
                                                : 'bg-white/5 border-white/10 text-white/20 hover:bg-white/10 hover:border-white/30 hover:text-white'
                                                }`}
                                        >
                                            {t(`days.${dayName}`).substring(0, 2)}
                                        </button>
                                    );
                                })}
                            </motion.div>
                        )}
                    </div>

                    <VButton
                        onClick={handleCreateHabit}
                        disabled={
                            newHabit.title.trim().length < 2 ||
                            isCategoryAtLimit(newHabit.category) ||
                            (repeatType === 'custom' && customDays.length === 0)
                        }
                        loading={createHabitMutation.isPending}
                        className="!h-14 !rounded-2xl mt-4 mb-2 bg-white text-black hover:bg-white/90 disabled:opacity-50 shadow-[0_15px_30px_rgba(255,255,255,0.1)] !text-md !font-black !font-space !tracking-[0.2em] uppercase transition-all"
                    >
                        {isCategoryAtLimit(newHabit.category) ? t('common.limit_reached') : t('shards.add_button')}
                    </VButton>
                </div>
            </VBottomSheet>
        </VPage >
    );
};

// 💎 SORTABLE WRAPPER
const SortableHabitItem = ({ habit, isEditMode, ...props }: any) => {
    const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
        id: habit.id,
        disabled: !isEditMode
    });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0 : 1
    };

    return (
        <div ref={setNodeRef} style={style} className="touch-none">
            <HabitCard
                habit={habit}
                isEditMode={isEditMode}
                dragAttributes={attributes}
                dragListeners={listeners}
                {...props}
            />
        </div>
    );
};

