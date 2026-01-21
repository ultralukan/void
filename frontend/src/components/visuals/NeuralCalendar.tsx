import React from 'react';
import { ChevronLeft, ChevronRight, Calendar } from 'lucide-react';
import { HeatmapEngine } from './HeatmapEngine';

interface NeuralCalendarProps {
    selectedDate: Date;
    setSelectedDate: (date: Date) => void;
    viewDate: Date;
    setViewDate: (date: Date) => void;
    data: any[];
    activeTab?: 'habits' | 'diary';
    accentColor?: 'indigo' | 'rose' | 'cyan';
    showLegend?: boolean;
}

export const NeuralCalendar: React.FC<NeuralCalendarProps> = ({
    selectedDate,
    setSelectedDate,
    viewDate,
    setViewDate,
    data,
    activeTab = 'habits',
    accentColor = 'indigo',
    showLegend = true
}) => {

    const isAtStart = viewDate.getFullYear() <= 2026 && viewDate.getMonth() <= 0;

    const handlePrevMonth = () => {
        if (isAtStart) return;
        const d = new Date(viewDate);
        d.setMonth(d.getMonth() - 1);
        setViewDate(d);
    };

    const handleNextMonth = () => {
        const d = new Date(viewDate);
        d.setMonth(d.getMonth() + 1);
        setViewDate(d);
    };

    return (
        <div className="v-card flex flex-col gap-4 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-48 h-48 bg-void-cyan/5 blur-[80px] -mr-24 -mt-24 group-hover:bg-void-cyan/10 transition-colors" />

            <div className="flex items-center justify-between relative z-10">
                <div className="flex items-center gap-3">
                    <Calendar size={14} className={activeTab === 'habits' ? 'text-void-indigo' : 'text-void-cyan'} />
                    <span className="text-[11px] font-black text-white uppercase tracking-[0.3em] font-space text-left">
                        {viewDate.toLocaleDateString(navigator.language, { month: 'long', year: 'numeric' }).toUpperCase()}
                    </span>
                </div>
                <div className="flex items-center gap-1 bg-white/5 rounded-xl p-0.5 border border-white/5">
                    <button
                        onClick={handlePrevMonth}
                        disabled={isAtStart}
                        className={`p-2 transition-all active:scale-90 ${isAtStart ? 'opacity-10 cursor-not-allowed' : 'text-white/60 hover:text-white'}`}
                    >
                        <ChevronLeft size={18} strokeWidth={3} />
                    </button>
                    <button onClick={handleNextMonth} className="p-2 text-white/60 hover:text-white transition-all active:scale-90">
                        <ChevronRight size={18} strokeWidth={3} />
                    </button>
                </div>
            </div>

            <div className="relative z-10">
                <HeatmapEngine
                    data={data}
                    daysToShow={new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 0).getDate()}
                    endDate={new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 0)}
                    variant={activeTab === 'habits' ? 'density' : 'binary'} // Explicit variants
                    showLegend={showLegend}
                    colorScale={(v) => {
                        if (v === 0) return 'rgba(255,255,255,0.04)';
                        const color = activeTab === 'habits' ? '129, 140, 248' : '34, 211, 238';
                        // For habits: gradient. For diary: fixed reasonable opacity.
                        const opacity = activeTab === 'habits' ? (0.12 + (v * 0.0088)) : 0.4;
                        return `rgba(${color}, ${opacity})`;
                    }}
                    onCellClick={setSelectedDate}
                    selectedDate={selectedDate}
                    allowFuture={false}
                    hideMonthHeader={true}
                    accentColor={accentColor}
                />
            </div>
        </div>
    );
};
