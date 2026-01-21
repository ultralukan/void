import { useState, useEffect } from 'react';

interface VoidCrystalProps {
    index: number;
    size?: 'sm' | 'md' | 'lg';
}

/**
 * 💎 VOID ARTEFACT (The Heart of Void)
 * Uses the official logo with advanced CSS blending for a premium integrated look.
 */
export const VoidCrystal: React.FC<VoidCrystalProps> = ({ index, size = 'md' }) => {
    const [pulse, setPulse] = useState(1);

    useEffect(() => {
        const interval = setInterval(() => {
            setPulse(p => p === 1 ? 1.05 : 1);
        }, 3000);
        return () => clearInterval(interval);
    }, []);

    const sizeClasses = {
        sm: 'w-48 h-48',
        md: 'w-64 h-64',
        lg: 'w-80 h-80'
    };

    const isCrisis = index < 50;
    const glowColor = isCrisis ? 'rgba(251, 191, 36, 0.4)' : (index > 75 ? 'rgba(99, 102, 241, 0.4)' : 'rgba(244, 114, 182, 0.4)');

    return (
        <div className={`relative flex items-center justify-center ${sizeClasses[size]} transition-all duration-1000 select-none`}>
            {/* 🌫 Atmospheric Aura (Sync with Index) */}
            <div
                className="absolute inset-0 rounded-full blur-[80px] opacity-20 animate-pulse transition-colors duration-1000"
                style={{ backgroundColor: glowColor }}
            />

            {/* 🌀 Energy Rings */}
            <div className="absolute inset-4 border border-white/5 rounded-full scale-110 animate-rotate-slow opacity-20" />

            {/* 💎 THE ARTEFACT (Official Logo Blended) */}
            <div
                className="relative z-10 w-full h-full flex items-center justify-center transition-transform duration-[3s] ease-in-out"
                style={{ transform: `scale(${pulse})` }}
            >
                <div className="relative w-full h-full group">
                    {/* Shadow/Depth layer */}
                    <div className="absolute inset-0 bg-black/40 rounded-full blur-2xl opacity-50 scale-75" />

                    {/* Main Image with Blending */}
                    <img
                        src="/assets/logo.png"
                        alt="Void Heart"
                        className="w-full h-full object-contain mix-blend-screen brightness-110 contrast-125 transition-all duration-1000 group-hover:brightness-125"
                    />

                    {/* Secondary glow layer behind image */}
                    <div
                        className="absolute inset-1/4 blur-3xl rounded-full opacity-30 animate-pulse pointer-events-none"
                        style={{ backgroundColor: glowColor }}
                    />
                </div>
            </div>

            {/* ✨ Floating Essence */}
            <div className="absolute top-1/4 left-0 w-1 h-1 bg-white/40 rounded-full animate-float opacity-30" />
            <div className="absolute bottom-1/4 right-0 w-1.5 h-1.5 bg-void-indigo/30 rounded-full blur-sm animate-pulse" />
        </div>
    );
};
