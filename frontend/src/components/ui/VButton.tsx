import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Loader2 } from 'lucide-react';

interface VButtonProps {
    onClick?: () => void;
    children: React.ReactNode;
    variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
    disabled?: boolean;
    loading?: boolean;
    className?: string;
    pill?: boolean;
}

export const VButton: React.FC<VButtonProps> = ({
    onClick,
    children,
    variant = 'primary',
    disabled,
    loading = false,
    className = '',
    pill = false
}) => {
    const variants = {
        primary: "bg-white text-black shadow-[0_15px_40px_rgba(255,255,255,0.25)] hover:bg-white/90 active:bg-white/80",
        secondary: "bg-white/5 border border-white/10 text-white hover:bg-white/10 active:bg-white/20",
        danger: "bg-void-rose/10 border border-void-rose/30 text-void-rose hover:bg-void-rose hover:text-white",
        ghost: "bg-transparent text-white/50 hover:text-white"
    };

    return (
        <motion.button
            whileTap={{ scale: loading ? 1 : 0.96 }}
            transition={{ type: "spring", stiffness: 500, damping: 15 }}
            onClick={onClick}
            disabled={disabled || loading}
            className={`
                relative overflow-hidden transition-all duration-300
                flex items-center justify-center gap-3
                text-[15px] font-black uppercase tracking-[0.35em]
                ${pill ? 'rounded-full' : 'rounded-[1.4rem]'}
                ${variants[variant]}
                h-18 px-10 w-full
                disabled:opacity-20 disabled:pointer-events-none
                ${className}
            `}
        >
            <AnimatePresence mode="wait">
                {loading ? (
                    <motion.div
                        key="loader"
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        className="flex items-center justify-center"
                    >
                        <Loader2 className="animate-spin" size={20} />
                    </motion.div>
                ) : (
                    <motion.span
                        key="content"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="relative z-10 flex items-center justify-center gap-3"
                    >
                        {children}
                    </motion.span>
                )}
            </AnimatePresence>
        </motion.button>
    );
};
