import React from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import {
    Zap,
    Calendar,
    ChevronRight,
    Activity
} from 'lucide-react';
import { formatLocalDate } from '../utils/date';

interface SummaryCardProps {
    summary: {
        id: string;
        type: 'WEEKLY' | 'MONTHLY';
        verdict: string;
        archetype: string;
        stability: number;
        startDate: string;
        endDate: string;
    };
    onClick?: () => void;
}

export const SummaryCard: React.FC<SummaryCardProps> = ({ summary, onClick }) => {
    const { t } = useTranslation();
    const isWeekly = summary.type === 'WEEKLY';

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            whileTap={{ scale: 0.98 }}
            onClick={onClick}
            className={`relative group overflow-hidden v-card !p-5 cursor-pointer border-l-4 transition-all duration-500 hover:shadow-[0_0_30px_rgba(129,140,248,0.15)] ${isWeekly ? 'border-void-indigo/40' : 'border-void-cyan/40'
                }`}
        >
            {/* Background Glow */}
            <div className={`absolute -top-10 -right-10 w-32 h-32 blur-3xl opacity-10 transition-opacity group-hover:opacity-20 ${isWeekly ? 'bg-void-indigo' : 'bg-void-cyan'
                }`} />

            <div className="flex justify-between items-start mb-4 relative z-10">
                <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2">
                        {isWeekly ? (
                            <Zap size={14} className="text-void-indigo" />
                        ) : (
                            <Calendar size={14} className="text-void-cyan" />
                        )}
                        <span className={`text-[10px] font-black tracking-[0.3em] uppercase ${isWeekly ? 'text-void-indigo' : 'text-void-cyan'
                            }`}>
                            {isWeekly ? 'WEEKLY SYNTHESIS' : 'MONTHLY CYCLE'}
                        </span>
                    </div>
                    <h3 className="text-lg font-black text-white uppercase tracking-tight font-space">
                        {t(`dashboard.archetypes.${summary.archetype.toLowerCase()}`, summary.archetype)}
                    </h3>
                </div>
                <div className="flex items-center gap-3">
                    <div className="text-right">
                        <span className="text-[10px] font-bold text-white/30 uppercase block leading-none">Stability</span>
                        <span className="text-base font-black font-space text-white">{summary.stability}%</span>
                    </div>
                    <ChevronRight size={16} className="text-white/20 group-hover:text-white/50 transition-colors" />
                </div>
            </div>

            <div className="p-4 rounded-xl bg-white/[0.03] border border-white/5 mb-4 relative z-10">
                <p className="text-[13px] text-white/70 leading-relaxed italic line-clamp-3">
                    «{summary.verdict}»
                </p>
            </div>

            <div className="flex items-center justify-between text-[10px] font-bold relative z-10">
                <span className="text-white/30 uppercase tracking-widest">
                    {formatLocalDate(new Date(summary.startDate))} — {formatLocalDate(new Date(summary.endDate))}
                </span>
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1.5 text-white/40">
                        <Activity size={10} />
                        <span>ANALYZED</span>
                    </div>
                </div>
            </div>
        </motion.div>
    );
};
