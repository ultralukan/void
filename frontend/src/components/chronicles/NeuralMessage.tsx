import React from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { Trash2 } from 'lucide-react';

interface NeuralMessageProps {
    entry: {
        id: string;
        text: string;
        createdAt: string;
        aiReply?: string;
    };
    isDeletable?: boolean;
    onDelete?: (id: string) => void;
    showAiIcon?: boolean;
    compact?: boolean;
}

export const NeuralMessage: React.FC<NeuralMessageProps> = ({
    entry,
    isDeletable = false,
    onDelete,
    showAiIcon = true,
    compact = false
}) => {
    const { t } = useTranslation();

    return (
        <div key={entry.id} className={`flex flex-col ${compact ? 'gap-3' : 'gap-5'}`}>
            {/* USER MESSAGE */}
            <div className="flex items-start justify-end gap-2">
                {isDeletable && (
                    <motion.button
                        whileTap={{ scale: 0.9 }}
                        onClick={() => onDelete?.(entry.id)}
                        className="w-8 h-8 rounded-full bg-void-cyan/10 border border-void-cyan/20 flex items-center justify-center text-void-cyan/60 hover:text-void-cyan hover:bg-void-cyan/20 transition-all mt-1 flex-shrink-0"
                    >
                        <Trash2 size={14} />
                    </motion.button>
                )}

                <div className={`v-card border-void-cyan/5 bg-white/5 shadow-2xl self-end max-w-[88%] relative overflow-hidden backdrop-blur-3xl rounded-3xl ${compact ? '!p-4' : '!p-5 border-l-2 border-l-void-cyan/30'}`}>
                    <div className="absolute top-0 right-0 w-32 h-32 bg-void-cyan/5 blur-[50px] -mr-16 -mt-16 opacity-20" />
                    <p className={`text-white leading-relaxed relative z-10 break-words font-outfit text-left whitespace-pre-wrap ${compact ? 'text-[14px] font-medium' : 'text-[15px] font-semibold mb-3'}`}>
                        {entry.text}
                    </p>
                    <div className="flex justify-end relative z-10">
                        <span className={`font-black font-space tracking-widest ${compact ? 'text-[9px] text-white/50' : 'text-[10px] text-white/40 bg-white/5 px-2 py-0.5 rounded-lg border border-white/5'}`}>
                            {new Date(entry.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                    </div>
                </div>
            </div>

            {/* AI RESPONSE */}
            {entry.aiReply && (
                <div className={`v-card bg-void-cyan/5 border-void-cyan/10 self-start max-w-[94%] relative overflow-hidden shadow-2xl border-r-2 border-r-void-cyan/20 rounded-3xl backdrop-blur-2xl ${compact ? '!p-4' : '!p-6'}`}>
                    <div className="absolute top-0 left-0 w-48 h-48 bg-void-cyan/5 blur-[70px] -ml-24 -mt-24 opacity-30" />
                    {showAiIcon && (
                        <div className="flex items-center gap-3 mb-4 relative z-10">
                            <div className="w-2 h-2 rounded-full bg-void-cyan shadow-[0_0_15px_#22d3ee]" />
                            <span className="text-[10px] font-black tracking-[0.3em] text-void-cyan uppercase font-space">
                                {t('chronicles.resonance_response')}
                            </span>
                        </div>
                    )}
                    <p className={`text-white/95 leading-relaxed relative z-10 font-outfit tracking-normal break-words whitespace-pre-wrap text-left ${compact ? 'text-[14px] font-bold' : 'text-[15px] font-black'}`}>
                        {entry.aiReply}
                    </p>
                </div>
            )}
            {!entry.aiReply && !compact && (
                <div className="v-card !p-4 bg-void-cyan/5 border-white/5 self-start max-w-[85%] relative overflow-hidden opacity-50">
                    <p className="text-[14px] text-white/50 animate-pulse font-space uppercase tracking-widest">
                        {t('shards.analysis_progress')}
                    </p>
                </div>
            )}
        </div>
    );
};
