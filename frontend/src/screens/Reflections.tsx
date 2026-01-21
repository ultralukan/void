import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { BookOpen, Send, AlertCircle } from 'lucide-react';
import { motion, Variants } from 'framer-motion';
import { useEntries, useSaveEntryMutation, useDeleteEntryMutation, useUser } from '../hooks/useQueries';
import { LoadingScreen } from '../components/visuals/LoadingScreen';
import { VPage } from '../components/layout/VPage';
import { VInput } from '../components/ui/VInput';
import { useToast } from '../components/ui/Toast';
import { useAppStore } from '../store/useAppStore';
import { VHeader } from '../components/layout/VHeader';
import { NeuralMessage } from '../components/chronicles/NeuralMessage';
import { ErrorState } from '../components/visuals/ErrorState';

const itemVariants: Variants = {
    hidden: { opacity: 0, y: 10 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] } }
};

export const Reflections: React.FC = () => {
    const { t } = useTranslation();
    const { setNavHidden } = useAppStore();
    const { data: user, isLoading: isUserLoading, isError: isUserError } = useUser();
    const { data: entries, isLoading: isEntriesLoading, isError: isEntriesError, refetch: refetchEntries } = useEntries();
    const saveEntryMutation = useSaveEntryMutation();
    const deleteEntryMutation = useDeleteEntryMutation();
    const { showToast } = useToast();
    const [entryText, setEntryText] = useState('');
    const inputRef = useRef<HTMLTextAreaElement>(null);
    const MAX_CHARS = 333;

    // Backend already filters by today's date, just reverse for chat order
    const todayEntries = useMemo(() => {
        if (!entries?.length) return [];
        return [...entries].reverse(); // New entries at bottom (chat style)
    }, [entries]);

    const limits = useMemo(() => {
        if (!user) return { entries: 1, ai: 2, isEntryReached: false, isAiReached: false };
        const maxStorage = user.isPremium ? 10 : 1;
        const maxAi = user.isPremium ? 15 : 2;
        const lastUpdate = user.lastAiUpdateAt ? new Date(user.lastAiUpdateAt).toDateString() : "";
        const today = new Date().toDateString();
        const currentAiCount = lastUpdate === today ? (user.dailyAiCount || 0) : 0;

        return {
            entries: maxStorage,
            ai: maxAi,
            isEntryReached: todayEntries.length >= maxStorage,
            isAiReached: currentAiCount >= maxAi
        };
    }, [user, todayEntries.length]);

    const [isFocused, setIsFocused] = useState(false);

    const scrollToBottom = (behavior: ScrollBehavior = 'smooth') => {
        const exec = () => {
            window.scrollTo({
                top: document.documentElement.scrollHeight + 1000,
                behavior
            });
        };
        exec();
        setTimeout(exec, 100);
        setTimeout(exec, 500);
        setTimeout(exec, 1000); // Heavy insurance for TG mobile header/safe area
    };

    // Viewport listener for keyboard shifts
    useEffect(() => {
        window.addEventListener('resize', () => scrollToBottom('auto'));
        return () => window.removeEventListener('resize', () => scrollToBottom('auto'));
    }, []);

    // Initial and updates scroll
    useEffect(() => {
        if (!isEntriesLoading && todayEntries.length > 0) {
            scrollToBottom('auto');
        }
    }, [isEntriesLoading]);

    // Expand input height like TG
    useEffect(() => {
        if (inputRef.current) {
            inputRef.current.style.height = 'auto';
            inputRef.current.style.height = `${Math.min(inputRef.current.scrollHeight, 120)}px`;
        }
    }, [entryText]);

    const handleFocus = () => {
        setIsFocused(true);
        setNavHidden(true);
        (window as any).Telegram?.WebApp?.expand?.();
        scrollToBottom('smooth');
    };

    const handleBlur = () => {
        setIsFocused(false);
        setNavHidden(false);
    };

    const handleSaveEntry = () => {
        if (entryText.trim().length < 5) {
            showToast(t('journal.validation.too_short'), 'error');
            return;
        }
        if (entryText.length > MAX_CHARS) {
            showToast(t('journal.validation.too_long'), 'error');
            return;
        }
        saveEntryMutation.mutate(entryText, {
            onSuccess: () => {
                setEntryText('');
                handleBlur();
                (window as any).Telegram?.WebApp?.HapticFeedback?.notificationOccurred('success');
                scrollToBottom('smooth');
            },
            onError: (err: any) => {
                const errorCode = err?.message;
                const message = errorCode === 'JOURNAL_LIMIT_FREE' ? t('chronicles.limit_reached_free') :
                    errorCode === 'JOURNAL_LIMIT_PREMIUM' ? t('chronicles.limit_reached_premium') :
                        errorCode === 'AI_LIMIT_REACHED' ? t('chronicles.ai_limit_reached') :
                            t('errors.connection_lost');
                showToast(message, 'error');
            }
        });
    };

    // Helper to check if entry can be deleted (must be LATEST entry AND within 5 min)
    const canDeleteEntry = (entryId: string, createdAt: string) => {
        // Must be within 5-minute window
        const DELETION_WINDOW_MS = 5 * 60 * 1000;
        const isWithinWindow = Date.now() - new Date(createdAt).getTime() < DELETION_WINDOW_MS;

        // Must be the latest (first in reversed array = last in original)
        const isLatest = todayEntries.length > 0 && todayEntries[todayEntries.length - 1]?.id === entryId;

        return isWithinWindow && isLatest;
    };



    if (isUserLoading || isEntriesLoading) return <LoadingScreen />;

    if (isUserError || isEntriesError) {
        return <ErrorState onRetry={refetchEntries} />;
    }

    return (
        <VPage className="!pb-[300px]">
            {/* HEADER */}
            <VHeader
                title={t('journal.resonance_title')}
                icon={BookOpen}
                iconColor="text-void-cyan"
            />

            {/* CHRONICLES FEED */}
            <motion.div variants={itemVariants} className="flex flex-col gap-6">
                {todayEntries.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 px-8 text-center gap-6">
                        <div className="w-20 h-20 rounded-[2.5rem] glass-liquid border-void-cyan/20 flex items-center justify-center shadow-[0_0_50px_rgba(34,211,238,0.15)] animate-pulse-slow">
                            <BookOpen size={40} className="text-void-cyan opacity-80" />
                        </div>
                        <div className="flex flex-col gap-2 max-w-[260px]">
                            <h3 className="text-[17px] font-black tracking-[0.4em] text-white/50 uppercase font-space">
                                {t('journal.empty_feed')}
                            </h3>
                        </div>
                    </div>
                ) : (
                    todayEntries.map((entry: any) => (
                        <NeuralMessage
                            key={entry.id}
                            entry={entry}
                            isDeletable={canDeleteEntry(entry.id, entry.createdAt)}
                            onDelete={(id) => {
                                deleteEntryMutation.mutate(id, {
                                    onSuccess: () => {
                                        (window as any).Telegram?.WebApp?.HapticFeedback?.notificationOccurred('success');
                                    },
                                    onError: (err: any) => {
                                        const errorCode = err?.message;
                                        if (errorCode === 'DELETE_WINDOW_EXPIRED') {
                                            showToast(t('journal.delete_expired'), 'error');
                                        } else if (errorCode === 'DELETE_NOT_LATEST') {
                                            showToast(t('journal.delete_not_latest'), 'error');
                                        } else {
                                            showToast(t('errors.connection_lost'), 'error');
                                        }
                                    }
                                });
                            }}
                        />
                    ))
                )}
            </motion.div>

            {/* 💎 SIGNATURE DOCK INPUT */}
            <div
                className="fixed left-4 right-4 z-[101] transition-all duration-500 ease-[0.16, 1, 0.3, 1] max-w-[500px] mx-auto"
                style={{ bottom: isFocused ? '10px' : 'calc(130px + env(safe-area-inset-bottom))' }}
            >
                <div className={`
                    flex items-center gap-3 p-3
                    glass-liquid backdrop-blur-3xl 
                    rounded-[2.2rem] border-white/10 shadow-2xl
                    transition-all duration-500
                    ${isFocused ? 'bg-white/[0.08] border-void-cyan/30 shadow-[0_0_40px_rgba(34,211,238,0.15)]' : 'bg-white/[0.03]'}
                    ${(limits.isEntryReached || limits.isAiReached) ? 'opacity-50' : ''}
                `}>
                    <div className="flex-1 pl-2 flex items-center gap-2 overflow-hidden">
                        <VInput
                            ref={inputRef}
                            multiline
                            rows={1}
                            value={entryText}
                            onFocus={handleFocus}
                            onBlur={handleBlur}
                            onChange={(e) => setEntryText(e.target.value.slice(0, MAX_CHARS))}
                            placeholder={
                                limits.isEntryReached
                                    ? (user?.isPremium ? t('chronicles.limit_reached_premium') : t('chronicles.limit_reached_free'))
                                    : limits.isAiReached ? t('chronicles.ai_limit_reached') : t('chronicles.reflection_placeholder')
                            }
                            disabled={limits.isEntryReached || limits.isAiReached}
                            className="flex-1 !bg-transparent !border-0 !px-3 !py-0 !shadow-none !text-[16px] !leading-[24px] font-bold !text-white !placeholder:text-white/30 !placeholder:text-[15px] !placeholder:font-medium !min-h-[24px] max-h-[120px] !block"
                        />
                        {entryText.length > 0 && !limits.isEntryReached && !limits.isAiReached && (
                            <span className="text-[10px] font-black font-space text-white/20 select-none">
                                {MAX_CHARS - entryText.length}
                            </span>
                        )}
                    </div>

                    <button
                        onClick={handleSaveEntry}
                        disabled={entryText.trim().length < 5 || saveEntryMutation.isPending || limits.isEntryReached || limits.isAiReached}
                        className={`
                            w-12 h-12 rounded-full flex items-center justify-center transition-all flex-shrink-0
                            ${entryText.trim().length >= 5 && !limits.isEntryReached && !limits.isAiReached
                                ? 'bg-void-cyan text-white shadow-[0_5px_20px_rgba(34,211,238,0.4)] active:scale-90'
                                : 'bg-white/5 text-white/10'
                            }
                        `}
                    >
                        {saveEntryMutation.isPending ? (
                            <div className="w-5 h-5 border-2 border-white/20 border-t-white animate-spin rounded-full" />
                        ) : (
                            limits.isEntryReached || limits.isAiReached ? (
                                <AlertCircle size={22} className="text-void-cyan/50" />
                            ) : (
                                <Send size={22} strokeWidth={2.5} />
                            )
                        )}
                    </button>
                </div>
            </div>
        </VPage>
    );
};
