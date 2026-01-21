import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, SkipForward, X, Brain, Zap, Target, TrendingUp, Shield, Trash2 } from 'lucide-react';

export const CategoryIcon = ({ category, size = 18, className }: { category: string; size?: number; className?: string }) => {
    switch (category) {
        case 'mind': return <Brain size={size} className={className} />;
        case 'body': return <Zap size={size} className={className} />;
        case 'focus': return <Target size={size} className={className} />;
        case 'growth': return <TrendingUp size={size} className={className} />;
        default: return <Shield size={size} className={className} />;
    }
};

export const CategoryColor = (category: string) => {
    switch (category) {
        case 'mind': return 'text-void-indigo';
        case 'body': return 'text-void-amber';
        case 'focus': return 'text-void-rose';
        case 'growth': return 'text-void-cyan';
        default: return 'text-white';
    }
};

export const CategoryBg = (category: string) => {
    switch (category) {
        case 'mind': return 'bg-void-indigo/10 border-void-indigo/20';
        case 'body': return 'bg-void-amber/10 border-void-amber/20';
        case 'focus': return 'bg-void-rose/10 border-void-rose/20';
        case 'growth': return 'bg-void-cyan/10 border-void-cyan/20';
        default: return 'bg-white/5 border-white/10';
    }
};

interface HabitCardProps {
    habit: any;
    isEditMode?: boolean;
    selectedDate?: Date;
    handleToggleHabit?: (id: string, status: string) => void;
    handleDeleteHabit?: (id: string) => void;
    dragAttributes?: any;
    dragListeners?: any;
    isDragging?: boolean;
}

export const HabitCard = React.memo(({
    habit, isEditMode, selectedDate, handleToggleHabit, handleDeleteHabit,
    dragAttributes, dragListeners, isDragging
}: HabitCardProps) => {
    const { t } = useTranslation();
    const [showFeedback, setShowFeedback] = useState(false);
    const isFuture = selectedDate ? selectedDate > new Date(new Date().setHours(0, 0, 0, 0)) : false;

    const isDone = habit.completed || habit.skipped;
    const isPast = selectedDate ? selectedDate < new Date(new Date().setHours(0, 0, 0, 0)) : false;

    return (
        <div className={`
            group relative flex items-stretch !rounded-[2rem] transition-all duration-500
            ${isDragging ? 'z-50' : 'z-auto'}
        `}>
            {/* 💎 FEEDBACK LAYER (OVER CARD) */}
            <div className="absolute left-[34px] top-1/2 -translate-y-1/2 z-[100] pointer-events-none">
                <AnimatePresence mode="wait">
                    {showFeedback && (
                        <motion.div
                            key="feedback"
                            initial={{ opacity: 0, y: 0, scale: 0.5 }}
                            animate={{ opacity: 1, y: -60, scale: 1.8 }}
                            exit={{ opacity: 0, scale: 0.5, transition: { duration: 0.2 } }}
                            className="flex items-center justify-center"
                        >
                            <span className={`text-[12px] font-black font-space whitespace-nowrap drop-shadow-[0_0_15px_rgba(255,255,255,0.6)] ${CategoryColor(habit.category)}`}>
                                +{habit.reward} XP
                            </span>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* 💎 CARD BODY */}
            <div className={`
                flex-1 relative flex items-stretch glass-liquid !rounded-[2rem] border-white/5 overflow-hidden transition-all duration-500
                ${isDone ? `shadow-[0_0_20px_rgba(255,255,255,0.02)] border-white/10` : 'opacity-100'}
                ${habit.completed ? 'bg-white/[0.02]' : ''}
                ${isFuture ? 'opacity-30 pointer-events-none' : ''}
                ${isDragging ? 'shadow-2xl scale-[1.02] border-white/20' : ''}
            `}>
                {/* 🌈 SYNCED GLOW (only when completed) */}
                {habit.completed && (
                    <div className={`absolute inset-0 opacity-[0.07] ${CategoryBg(habit.category).split(' ')[0]}`} />
                )}

                <div className={`flex items-center pr-1 pl-4 ${isEditMode ? 'pointer-events-none opacity-50' : ''}`}>
                    <button
                        onClick={() => {
                            handleToggleHabit?.(habit.id, 'COMPLETED');
                            if (!habit.completed) {
                                setShowFeedback(true);
                                setTimeout(() => setShowFeedback(false), 2000);
                            }
                        }}
                        disabled={isFuture || isEditMode || !handleToggleHabit}
                        className={`
                            w-11 h-11 rounded-2xl border flex items-center justify-center transition-all duration-500 relative
                            ${habit.completed
                                ? `${CategoryBg(habit.category)} border-transparent shadow-lg scale-110`
                                : 'bg-white/5 border-white/10 hover:border-white/30'
                            }
                            ${isEditMode ? 'grayscale cursor-not-allowed' : ''}
                        `}
                    >
                        {habit.completed ? (
                            <Check size={22} className="text-white" strokeWidth={4} />
                        ) : habit.skipped ? (
                            <SkipForward size={20} className="text-white/60" />
                        ) : isPast ? (
                            <X size={20} className="text-void-rose opacity-40" />
                        ) : (
                            <div className={`w-2 h-2 rounded-full ${CategoryColor(habit.category).replace('text-', 'bg-')} animate-pulse shadow-[0_0_8px_currentColor]`} />
                        )}
                    </button>
                </div>

                <div className="flex-1 flex flex-col justify-center py-4 pl-3 min-w-0 pr-4">
                    <p className={`text-[15px] font-bold text-white tracking-tight leading-tight font-space uppercase transition-all break-words ${habit.completed ? 'line-through opacity-40' : habit.skipped ? 'opacity-60' : isPast ? 'opacity-30' : ''}`}>
                        {habit.title}
                    </p>
                    <div className="flex items-center gap-2 mt-1.5 overflow-hidden">
                        <span className={`text-[9px] font-black uppercase tracking-[0.2em] font-space shrink-0 ${CategoryColor(habit.category)}`}>
                            {t(`spheres.${habit.category}`)}
                        </span>
                        <div className="w-1 h-1 rounded-full bg-white/10 shrink-0" />
                        <span className="text-[9px] font-black text-white/20 font-space uppercase tracking-widest truncate">
                            {habit.reward} XP
                        </span>
                    </div>
                </div>

                {/* ⚙️ CONTEXTUAL ACTIONS */}
                <div className="flex items-center bg-white/[0.02] border-l border-white/5 px-2">
                    <AnimatePresence mode="wait">
                        {isEditMode ? (
                            <button
                                key="delete"
                                onPointerDown={(e) => e.stopPropagation()}
                                onClick={() => handleDeleteHabit?.(habit.id)}
                                className="w-12 h-12 rounded-2xl bg-void-rose/10 text-void-rose flex items-center justify-center active:scale-90 transition-all"
                            >
                                <Trash2 size={20} />
                            </button>
                        ) : (
                            <div key="actions" className="flex items-center gap-1 h-full">
                                {!habit.completed && !habit.skipped && handleToggleHabit && (
                                    <button
                                        onClick={() => handleToggleHabit(habit.id, 'SKIPPED')}
                                        className="w-11 h-11 rounded-2xl hover:bg-white/5 text-white/10 hover:text-white/40 flex items-center justify-center transition-all"
                                    >
                                        <SkipForward size={18} />
                                    </button>
                                )}
                            </div>
                        )}
                    </AnimatePresence>
                </div>

                {/* 💎 REORDER HANDLE (conditional overlay for edit mode) */}
                {isEditMode && !isDragging && (
                    <div
                        {...dragAttributes}
                        {...dragListeners}
                        className="absolute inset-0 z-30 cursor-grab active:cursor-grabbing"
                    />
                )}
            </div>
        </div>
    );
});
