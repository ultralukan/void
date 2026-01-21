import React from 'react';

import { LucideIcon } from 'lucide-react';

interface TabOption {
    id: string;
    label: string;
    icon?: LucideIcon;
    activeColor?: 'indigo' | 'rose' | 'cyan' | 'amber' | 'white';
}

interface VTabsProps {
    options: TabOption[];
    activeId: string;
    onChange: (id: string) => void;
    activeColor?: 'indigo' | 'rose' | 'cyan' | 'amber' | 'white';
    size?: 'md' | 'sm';
}

export const VTabs: React.FC<VTabsProps> = ({
    options,
    activeId,
    onChange,
    activeColor: defaultActiveColor = 'white',
    size = 'md'
}) => {
    const colorClasses = {
        indigo: 'bg-void-indigo text-white shadow-[0_0_20px_rgba(129,140,248,0.3)]',
        rose: 'bg-void-rose text-white shadow-[0_0_20px_rgba(244,114,182,0.3)]',
        cyan: 'bg-void-cyan text-black shadow-[0_0_20px_rgba(34,211,238,0.3)]',
        amber: 'bg-void-amber text-black shadow-[0_0_20px_rgba(245,158,11,0.3)]',
        white: 'bg-white text-black shadow-[0_0_20px_rgba(255,255,255,0.2)]'
    };

    return (
        <div className={`flex gap-2 glass-liquid rounded-[2rem] border-white/5 bg-white/[0.02] backdrop-blur-3xl shadow-2xl ${size === 'sm' ? 'p-1' : 'p-1.5'}`}>
            {options.map((option) => {
                const isActive = activeId === option.id;
                const tabActiveColor = option.activeColor || defaultActiveColor;

                return (
                    <button
                        key={option.id}
                        onClick={() => onChange(option.id)}
                        className={`
                            relative flex-1 rounded-[1.8rem] flex items-center justify-center gap-2
                            transition-all duration-300 font-space uppercase
                            ${size === 'sm' ? 'py-1.5 px-2' : 'py-3.5'}
                            ${isActive
                                ? colorClasses[tabActiveColor]
                                : 'text-white/40 hover:text-white/60 hover:bg-white/5'
                            }
                        `}
                    >
                        {option.icon && (
                            <option.icon
                                size={size === 'sm' ? 12 : 16}
                                strokeWidth={isActive ? 3 : 2.5}
                                className="transition-all"
                            />
                        )}
                        <span className={`${size === 'sm' ? 'text-[8px]' : 'text-[10px]'} font-black tracking-[0.2em]`}>
                            {option.label}
                        </span>
                    </button>
                );
            })}
        </div>
    );
};
