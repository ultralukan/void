import React from 'react';
import { useTranslation } from 'react-i18next';
import { Trophy, Activity } from 'lucide-react';
import { motion } from 'framer-motion';
import { VPage } from '../components/layout/VPage';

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

export const Leaderboard: React.FC = () => {
    const { t } = useTranslation();

    return (
        <VPage>
            {/* 🌌 STANDARDIZED HEADER */}
            <motion.div variants={itemVariants} className="v-header mt-2">
                <div className="flex flex-col gap-1">
                    <span className="text-label-sm !text-white/60">
                        {t('leaderboard.category')}
                    </span>
                    <h1 className="text-h1">
                        {t('leaderboard.title')}
                    </h1>
                </div>
                <div className="w-13 h-13 rounded-2xl glass-liquid border-white/10 flex items-center justify-center text-void-amber shadow-xl transition-all hover:scale-105 group">
                    <Trophy size={26} className="group-hover:rotate-[15deg] transition-transform duration-500" />
                </div>
            </motion.div>

            {/* 🌑 PLACEHOLDER STATE */}
            <motion.div
                variants={itemVariants}
                className="flex-1 flex flex-col items-center justify-center py-20 px-5 text-center gap-8"
            >
                <div className="relative">
                    <motion.div
                        animate={{
                            scale: [1, 1.2, 1],
                            opacity: [0.1, 0.3, 0.1]
                        }}
                        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                        className="absolute inset-0 bg-void-amber blur-[60px] rounded-full"
                    />
                    <div className="w-24 h-24 rounded-[2rem] glass-liquid border-white/10 flex items-center justify-center relative z-10">
                        <Activity size={40} className="text-void-amber animate-pulse" />
                    </div>
                </div>

                <div className="flex flex-col gap-4 max-w-[260px]">
                    <h2 className="text-[20px] font-black font-space text-white uppercase tracking-tight">
                        {t('leaderboard.empty_title')}
                    </h2>
                    <p className="text-[12px] font-medium text-white/40 leading-relaxed uppercase tracking-widest px-2">
                        {t('leaderboard.empty_desc')}
                    </p>
                </div>

                {/* Decorative scanning line */}
                <div className="w-32 h-px bg-white/10 relative overflow-hidden">
                    <motion.div
                        animate={{ x: ['-100%', '100%'] }}
                        transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                        className="w-1/2 h-full bg-gradient-to-r from-transparent via-void-amber/50 to-transparent"
                    />
                </div>
            </motion.div>
        </VPage>
    );
};
