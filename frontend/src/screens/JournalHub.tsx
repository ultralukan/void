import React from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { Plus, ListTodo, BookOpen } from 'lucide-react';
import { motion, Variants } from 'framer-motion';
import { VPage } from '../components/layout/VPage';

const itemVariants: Variants = {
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

export const JournalHub: React.FC = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();

    return (
        <VPage>
            {/* HEADER */}
            <motion.div variants={itemVariants} className="v-header mt-2">
                <div className="flex flex-col gap-1">
                    <span className="text-label-sm !text-white/60">
                        {t('journal.hub_category')}
                    </span>
                    <h1 className="text-h1">
                        {t('journal.hub_title')}
                    </h1>
                </div>
                <div className="w-13 h-13 rounded-xl glass-liquid border-white/10 flex items-center justify-center text-void-cyan shadow-xl transition-all active:scale-95">
                    <Plus size={24} strokeWidth={2.5} />
                </div>
            </motion.div>

            {/* NAVIGATION CARDS */}
            <motion.div className="flex flex-col gap-4">
                {/* REFLECTIONS CARD */}
                <motion.div variants={itemVariants}>
                    <button
                        onClick={() => navigate('/reflections')}
                        className="group relative v-card flex items-center gap-5 hover:border-white/20 transition-all overflow-hidden w-full active:scale-[0.98]"
                    >
                        <div className="absolute top-0 right-0 w-24 h-24 blur-[40px] opacity-10 rounded-full translate-x-12 -translate-y-12 bg-void-cyan group-hover:opacity-20 transition-opacity" />

                        <div className="w-14 h-14 rounded-2xl bg-void-cyan/10 border border-white/5 flex items-center justify-center text-void-cyan relative z-10">
                            <BookOpen size={24} strokeWidth={2} />
                        </div>

                        <div className="flex flex-col items-start text-left flex-1 relative z-10">
                            <h2 className="text-[17px] font-bold text-white uppercase tracking-tight font-space leading-tight">
                                {t('journal.reflections_card')}
                            </h2>
                            <span className="text-[10px] font-black text-white/50 uppercase tracking-widest mt-1 opacity-70">
                                {t('journal.reflections_desc')}
                            </span>
                        </div>
                    </button>
                </motion.div>

                {/* HABITS CARD */}
                <motion.div variants={itemVariants}>
                    <button
                        onClick={() => navigate('/habits')}
                        className="group relative v-card flex items-center gap-5 hover:border-white/20 transition-all overflow-hidden w-full active:scale-[0.98]"
                    >
                        <div className="absolute top-0 right-0 w-24 h-24 blur-[40px] opacity-10 rounded-full translate-x-12 -translate-y-12 bg-void-indigo group-hover:opacity-20 transition-opacity" />

                        <div className="w-14 h-14 rounded-2xl bg-void-indigo/10 border border-white/5 flex items-center justify-center text-void-indigo relative z-10">
                            <ListTodo size={24} strokeWidth={2} />
                        </div>

                        <div className="flex flex-col items-start text-left flex-1 relative z-10">
                            <h2 className="text-[17px] font-bold text-white uppercase tracking-tight font-space leading-tight">
                                {t('journal.habits_card')}
                            </h2>
                            <span className="text-[10px] font-black text-white/50 uppercase tracking-widest mt-1 opacity-70">
                                {t('journal.habits_desc')}
                            </span>
                        </div>
                    </button>
                </motion.div>
            </motion.div>
        </VPage>
    );
};
