import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

interface GlassCardProps {
    children: React.ReactNode;
    className?: string;
    variant?: 'default' | 'indigo' | 'rose' | 'amber';
    interactive?: boolean;
}

/**
 * 🧊 GLASS CARD V11.1
 * Visible refractive edges, deep blur, and inner reflection.
 */
export const GlassCard: React.FC<GlassCardProps> = ({
    children,
    className,
    variant = 'default',
    interactive = false
}) => {
    const variants = {
        default: 'border-white/12 bg-white/[0.04]',
        indigo: 'border-void-indigo/30 bg-void-indigo/5 shadow-[inset_0_0_25px_rgba(99,102,241,0.08)]',
        rose: 'border-void-rose/30 bg-void-rose/5 shadow-[inset_0_0_25px_rgba(244,114,182,0.08)]',
        amber: 'border-void-amber/30 bg-void-amber/5 shadow-[inset_0_0_25px_rgba(251,191,36,0.08)]'
    };

    return (
        <div className={cn(
            "glass-v11 rounded-[2.5rem] overflow-hidden backdrop-blur-[48px]",
            variants[variant],
            interactive && "active:scale-[0.97] transition-all cursor-pointer",
            className
        )}>
            <div className="relative z-10 w-full h-full">{children}</div>
        </div>
    );
};
