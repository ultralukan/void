import React, { useMemo } from 'react';

/**
 * 🌌 THE CINEMATIC STELLAR ENGINE (V14)
 * Multi-layered parallax, twinkling stars and occasional shooting stars.
 * High-end visual depth while maintaining the "Golden Mean" balance.
 */
export const Background: React.FC = () => {
    // 🎇 Generating multi-layered stars for parallax depth
    const starLayers = useMemo(() => {
        const generateLayer = (count: number, minSize: number, maxSize: number, baseOpacity: number) => {
            return [...Array(count)].map((_, i) => ({
                id: i,
                size: Math.random() * (maxSize - minSize) + minSize,
                left: Math.random() * 100,
                top: Math.random() * 100,
                opacity: Math.random() * 0.5 + baseOpacity,
                twinkleDelay: Math.random() * 5,
                twinkleDuration: 2 + Math.random() * 4,
            }));
        };

        return {
            background: generateLayer(100, 0.4, 0.8, 0.1), // Tiny, distant
            middle: generateLayer(60, 0.8, 1.4, 0.2),      // Medium depth
            foreground: generateLayer(20, 1.4, 2.2, 0.3),   // Close, bright
        };
    }, []);

    return (
        <div className="v-background !bg-black overflow-hidden">
            {/* 🌑 Base Atmospheric Depth */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,#0a0a1c_0%,#000000_100%)] z-0" />

            {/* 🎞 Cinematic Grain Texture */}
            <div className="absolute inset-0 opacity-[0.03] pointer-events-none mix-blend-overlay z-[5]"
                style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")` }}
            />

            {/* 🏮 Subtle Ambient Glows */}
            <div className="absolute inset-0 z-0 opacity-30">
                <div className="v-glow bg-indigo-900/10 top-[-10%] left-[-10%] w-full h-full blur-[140px]" />
                <div className="v-glow bg-void-rose/[0.03] bottom-0 right-0 w-[80%] h-[80%] blur-[160px]" />
            </div>

            {/* � PARALLAX STELLAR LAYERS */}

            {/* Layer 1: Distant (Slowest) */}
            <div className="absolute inset-0 animate-[stars-drift-slow_160s_linear_infinite] z-[1]">
                {starLayers.background.map((star) => (
                    <div key={`bg-${star.id}`} className="absolute rounded-full bg-white/40"
                        style={{ width: star.size, height: star.size, left: `${star.left}%`, top: `${star.top}%` }}
                    />
                ))}
            </div>

            {/* Layer 2: Middle (Medium Speed + Twinkle) */}
            <div className="absolute inset-0 animate-[stars-drift-slow_100s_linear_infinite] z-[2]">
                {starLayers.middle.map((star) => (
                    <div key={`mid-${star.id}`}
                        className="absolute rounded-full bg-indigo-200/60 animate-[twinkle_var(--duration)_ease-in-out_infinite]"
                        style={{
                            width: star.size,
                            height: star.size,
                            left: `${star.left}%`,
                            top: `${star.top}%`,
                            ['--duration' as any]: `${star.twinkleDuration}s`,
                            animationDelay: `${star.twinkleDelay}s`
                        } as any}
                    />
                ))}
            </div>

            {/* Layer 3: Foreground (Fastest + Glow) */}
            <div className="absolute inset-0 animate-[stars-drift-slow_60s_linear_infinite] z-[3]">
                {starLayers.foreground.map((star) => (
                    <div key={`fg-${star.id}`}
                        className="absolute rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.4)]"
                        style={{
                            width: star.size,
                            height: star.size,
                            left: `${star.left}%`,
                            top: `${star.top}%`,
                            opacity: star.opacity
                        }}
                    />
                ))}
            </div>

            {/* 💫 SHOOTING STARS (Rare random streaks) */}
            <div className="absolute inset-0 z-[4] pointer-events-none">
                <div className="shooting-star" style={{ top: '20%', left: '10%', animationDelay: '2s' }} />
                <div className="shooting-star" style={{ top: '50%', left: '60%', animationDelay: '12s' }} />
                <div className="shooting-star" style={{ top: '10%', left: '80%', animationDelay: '25s' }} />
            </div>

            {/* 🌘 Balanced Vignette */}
            <div className="absolute top-0 left-0 w-full h-[25vh] bg-gradient-to-b from-black/50 to-transparent pointer-events-none z-[6]" />
            <div className="absolute bottom-0 left-0 w-full h-[30vh] bg-gradient-to-t from-black/70 to-transparent pointer-events-none z-[6]" />

            <style>{`
                @keyframes stars-drift-slow {
                    from { transform: translateY(0); }
                    to { transform: translateY(-100%); }
                }
                @keyframes twinkle {
                    0%, 100% { opacity: 0.3; transform: scale(1); }
                    50% { opacity: 1; transform: scale(1.2); }
                }
                .shooting-star {
                    position: absolute;
                    width: 2px;
                    height: 2px;
                    background: linear-gradient(90deg, #fff, transparent);
                    border-radius: 50%;
                    opacity: 0;
                    animation: shooting 15s linear infinite;
                }
                @keyframes shooting {
                    0% { transform: translateX(0) translateY(0) rotate(-45deg) scale(0); opacity: 0; }
                    5% { opacity: 1; transform: translateX(0) translateY(0) rotate(-45deg) scale(1); }
                    15% { transform: translateX(300px) translateY(300px) rotate(-45deg) scale(0); opacity: 0; }
                    100% { opacity: 0; }
                }
            `}</style>
        </div>
    );
};
