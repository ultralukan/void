import React from 'react';
import { motion, Variants } from 'framer-motion';
import { LucideIcon } from 'lucide-react';

interface VHeaderProps {
    title: string;
    subtitle?: string;
    icon?: LucideIcon;
    onIconClick?: () => void;
    iconColor?: string;
    pulsing?: boolean;
}

const itemVariants: Variants = {
    hidden: { opacity: 0, y: 10 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] } }
};

export const VHeader: React.FC<VHeaderProps> = ({
    title,
    subtitle,
    icon: Icon,
    onIconClick,
    iconColor = 'text-white/60',
    pulsing = false
}) => {
    return (
        <motion.div variants={itemVariants} initial="hidden" animate="visible" className="v-header mt-2 !mb-0">
            <div className="flex flex-col gap-1">
                {subtitle && (
                    <span className="text-[10px] font-black text-white/40 uppercase tracking-[0.4em] font-space text-left">
                        {subtitle}
                    </span>
                )}
                <h1 className="text-h1">
                    {title}
                </h1>
            </div>
            {Icon && (
                <button
                    onClick={onIconClick}
                    className={`w-11 h-11 rounded-xl glass-liquid border-white/10 flex items-center justify-center ${iconColor} shadow-xl transition-all active:scale-95 border group`}
                >
                    <Icon
                        size={22}
                        className={`transition-transform duration-500 group-hover:scale-110 ${pulsing ? 'animate-pulse' : ''}`}
                    />
                </button>
            )}
        </motion.div>
    );
};
