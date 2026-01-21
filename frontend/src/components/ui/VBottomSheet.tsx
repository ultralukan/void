import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';

interface VBottomSheetProps {
    isOpen: boolean;
    onClose: () => void;
    title?: string;
    children: React.ReactNode;
    showClose?: boolean;
}

export const VBottomSheet: React.FC<VBottomSheetProps> = ({
    isOpen,
    onClose,
    title,
    children,
    showClose = true
}) => {
    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[10000] flex items-end justify-center">
                    {/* 🌑 BACKDROP - Ultra Snappy */}
                    <motion.div
                        key="v-sheet-backdrop"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2, ease: "linear" }}
                        onClick={onClose}
                        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
                    />

                    {/* 💠 CONTENT - The "Black Version" Physics (0.2s, easeOut) */}
                    <motion.div
                        key="v-sheet-content"
                        initial={{ y: "100%" }}
                        animate={{ y: 0 }}
                        exit={{ y: "100%" }}
                        transition={{
                            type: "tween",
                            duration: 0.2,
                            ease: "easeOut"
                        }}
                        className="relative w-full max-w-[500px] glass-liquid border-t border-white/20 rounded-t-[2.5rem] px-5 pt-2 pb-10 shadow-2xl z-10"
                    >
                        {/* 🏷 REFINED DRAG HANDLE */}
                        <div className="w-12 h-1 bg-white/10 rounded-full mx-auto mb-4" />

                        {(title || showClose) && (
                            <div className="flex items-center justify-between mb-4">
                                {title && (
                                    <h2 className="text-[15px] font-black uppercase tracking-[0.2em] text-white/90">
                                        {title}
                                    </h2>
                                )}
                                {showClose && (
                                    <button
                                        onClick={onClose}
                                        className="w-10 h-10 rounded-xl flex items-center justify-center bg-white/5 text-white/40 border border-white/10 active:scale-90 transition-all"
                                    >
                                        <X size={20} />
                                    </button>
                                )}
                            </div>
                        )}

                        <div className="relative z-20">
                            {children}
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};
