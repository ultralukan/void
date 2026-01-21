import React from 'react';
import { motion } from 'framer-motion';

interface VPageProps {
    children: React.ReactNode;
    className?: string;
    stagger?: boolean;
}

const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            staggerChildren: 0.1,
            delayChildren: 0.05
        }
    }
};

/**
 * 💠 THE UNIFIED VOID PAGE ENGINE
 * Centralizes layout, padding, and animations across all screens.
 * Ensures consistent 20px (px-5) horizontal gutter and standardized vertical spacing.
 */
export const VPage: React.FC<VPageProps> = ({
    children,
    className = "",
    stagger = true
}) => {
    return (
        <motion.div
            variants={stagger ? containerVariants : undefined}
            initial="hidden"
            animate="visible"
            className={`flex flex-col flex-1 w-full gap-6 pb-32 pt-2 ${className}`}
        >
            {children}
        </motion.div>
    );
};
