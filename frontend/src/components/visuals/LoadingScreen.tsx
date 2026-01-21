import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Background } from './Background';
import { Activity, Shield, Cpu } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export const LoadingScreen: React.FC = () => {
    const { t } = useTranslation();
    const [statusIndex, setStatusIndex] = useState(0);
    const statuses = [
        "status_1",
        "status_2",
        "status_3",
        "status_4",
        "status_5"
    ];

    useEffect(() => {
        const interval = setInterval(() => {
            setStatusIndex((prev) => (prev + 1) % statuses.length);
        }, 1200);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-black overflow-hidden font-outfit">
            {/* 🌌 Cosmic Background Integration */}
            <Background />

            {/* 🌑 Fog Overlay for Focus */}
            <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px] z-[1]"></div>

            <div className="relative z-10 flex flex-col items-center gap-12">
                {/* 🧬 THE NEURAL CORE ANIMATION */}
                <div className="relative">
                    {/* Pulsing Outer Rings */}
                    {[...Array(3)].map((_, i) => (
                        <motion.div
                            key={i}
                            animate={{
                                scale: [1, 1.5 + i * 0.2, 1],
                                opacity: [0.1, 0, 0.1],
                            }}
                            transition={{
                                duration: 3,
                                repeat: Infinity,
                                delay: i * 0.5,
                                ease: "easeInOut"
                            }}
                            className="absolute inset-0 border border-void-indigo/30 rounded-full"
                        />
                    ))}

                    {/* High-End Glass Container */}
                    <motion.div
                        animate={{
                            rotate: 360,
                        }}
                        transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                        className="w-32 h-32 glass-liquid rounded-[2.5rem] border-white/10 flex items-center justify-center relative shadow-[0_0_50px_rgba(99,102,241,0.1)]"
                    >
                        {/* Internal Pulse Core */}
                        <motion.div
                            animate={{
                                scale: [1, 1.15, 1],
                                opacity: [1, 0.7, 1],
                            }}
                            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                            className="w-12 h-12 rounded-2xl bg-gradient-to-br from-void-indigo to-void-rose flex items-center justify-center shadow-[0_0_30px_rgba(99,102,241,0.4)]"
                        >
                            <Activity size={24} className="text-white" />
                        </motion.div>

                        {/* Orbiting Elements */}
                        <div className="absolute inset-2 border border-white/5 rounded-full animate-pulse opacity-20" />
                    </motion.div>
                </div>

                {/* 🔢 STATUS & FEEDBACK AREA */}
                <div className="flex flex-col items-center gap-6">
                    {/* Animated Status Text */}
                    <div className="h-6 flex flex-col items-center justify-center">
                        <AnimatePresence mode="wait">
                            <motion.span
                                key={statusIndex}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                className="text-[10px] font-black tracking-[0.4em] text-white/50 uppercase"
                            >
                                {t(`loading.${statuses[statusIndex]}`)}
                            </motion.span>
                        </AnimatePresence>
                    </div>

                    {/* Progress Loader */}
                    <div className="w-48 h-[1px] bg-white/5 relative overflow-hidden flex items-center justify-center">
                        <motion.div
                            animate={{
                                x: ['-100%', '100%'],
                            }}
                            transition={{
                                duration: 1.5,
                                repeat: Infinity,
                                ease: "easeInOut"
                            }}
                            className="w-24 h-full bg-gradient-to-r from-transparent via-void-indigo/50 to-transparent"
                        />
                    </div>

                    {/* System Icons */}
                    <div className="flex gap-4 opacity-20">
                        <Shield size={12} className="text-white" />
                        <Cpu size={12} className="text-white" />
                    </div>
                </div>
            </div>
        </div>
    );
};
