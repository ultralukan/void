import React from 'react';
import { useTranslation } from 'react-i18next';

interface HeatmapData {
    date: Date;
    value: number;
    hasEntry?: boolean;
}

interface HeatmapEngineProps {
    data: HeatmapData[];
    daysToShow: number;
    colorScale: (value: number) => string;
    onCellClick?: (date: Date) => void;
    selectedDate?: Date;
    loading?: boolean;
    rows?: number;
    showLegend?: boolean;
    endDate?: Date;
    allowFuture?: boolean;
    hideMonthHeader?: boolean;
    accentColor?: 'indigo' | 'rose' | 'cyan';
    variant?: 'density' | 'binary';
    showDots?: boolean;
}

const isSameDay = (d1: Date, d2: Date) =>
    d1.getFullYear() === d2.getFullYear() &&
    d1.getMonth() === d2.getMonth() &&
    d1.getDate() === d2.getDate();

export const HeatmapEngine: React.FC<HeatmapEngineProps> = ({
    data,
    daysToShow,
    colorScale,
    onCellClick,
    selectedDate,
    loading,
    endDate,
    allowFuture,
    hideMonthHeader,
    showLegend,
    accentColor = 'indigo',
    variant = 'density',
    showDots = false
}) => {
    const { t } = useTranslation();
    const containerRef = React.useRef<HTMLDivElement>(null);

    const cells = React.useMemo(() => {
        const anchorDate = endDate ? new Date(endDate) : new Date();
        anchorDate.setHours(0, 0, 0, 0);

        return Array.from({ length: daysToShow }, (_, i) => {
            const date = new Date(anchorDate);
            date.setDate(anchorDate.getDate() - (daysToShow - 1 - i));
            const dataEntry = data.find(d => isSameDay(new Date(d.date), date));
            return {
                date,
                value: dataEntry ? dataEntry.value : 0,
                hasEntry: dataEntry ? dataEntry.hasEntry : false
            };
        });
    }, [data, daysToShow, endDate]);

    const groupedByMonth = React.useMemo(() => {
        const groups: { month: string, items: typeof cells }[] = [];
        cells.forEach(cell => {
            const monthName = cell.date.toLocaleDateString('ru-RU', { month: 'long', year: 'numeric' }).toUpperCase();
            if (groups.length === 0 || groups[groups.length - 1].month !== monthName) {
                groups.push({ month: monthName, items: [cell] });
            } else {
                groups[groups.length - 1].items.push(cell);
            }
        });
        return groups;
    }, [cells]);

    if (loading) {
        return (
            <div className="w-full h-48 flex items-center justify-center">
                <div className="w-8 h-8 border-2 border-white/5 border-t-void-indigo animate-spin rounded-full shadow-[0_0_15px_rgba(129,140,248,0.3)]" />
            </div>
        );
    }

    const dayNames = ['ПН', 'ВТ', 'СР', 'ЧТ', 'ПТ', 'СБ', 'ВС'];

    return (
        <div className="flex flex-col gap-1.5 w-full select-none">
            <div className="grid grid-cols-7 gap-1.5">
                {dayNames.map(d => (
                    <span key={d} className="text-[9px] font-black text-white/70 text-center tracking-tighter uppercase">
                        {d}
                    </span>
                ))}
            </div>

            <div
                ref={containerRef}
                className={`grid grid-cols-1 gap-6 ${daysToShow > 30 ? 'max-h-[380px] overflow-y-auto pr-2 no-scrollbar scroll-smooth' : ''}`}
            >
                {groupedByMonth.map((group, gIdx) => (
                    <div key={group.month} className="flex flex-col gap-1.5">
                        {daysToShow > 14 && !hideMonthHeader && (
                            <div className="flex items-center gap-3">
                                <span className="text-[9px] font-black text-white/50 whitespace-nowrap tracking-widest">
                                    {group.month}
                                </span>
                                <div className="h-[0.5px] w-full bg-gradient-to-r from-white/10 to-transparent" />
                            </div>
                        )}

                        <div className="grid grid-cols-7 gap-1.5">
                            {gIdx === 0 && Array.from({ length: (group.items[0].date.getDay() + 6) % 7 }).map((_, i) => (
                                <div key={`spacer-${i}`} className="aspect-square opacity-0" />
                            ))}

                            {group.items.map((day) => {
                                const now = new Date();
                                now.setHours(0, 0, 0, 0);
                                const isFuture = !allowFuture && day.date.getTime() > now.getTime();
                                const isSelected = selectedDate && isSameDay(day.date, selectedDate);
                                const isToday = isSameDay(day.date, now);

                                return (
                                    <button
                                        key={day.date.getTime()}
                                        onClick={() => (!isFuture || allowFuture) && onCellClick?.(day.date)}
                                        className={`
                                            relative aspect-square rounded-xl transition-all duration-300 border
                                            flex items-center justify-center group
                                            ${(isFuture && !allowFuture) ? 'opacity-30 pointer-events-none border-white/5' :
                                                isSelected ? 'z-10 border-white bg-white/10 shadow-[0_0_20px_rgba(255,255,255,0.2)]' :
                                                    isToday ? 'border-white z-10' :
                                                        (isFuture ? 'border-white/5 opacity-40 hover:opacity-100 hover:border-white/20' : 'border-white/5 hover:border-white/20')}
                                        `}
                                        style={{
                                            backgroundColor: (isFuture && !allowFuture) ? 'transparent' : colorScale(day.value),
                                        }}
                                    >
                                        <span className={`text-[11px] font-black font-space transition-colors ${isSelected || isToday ? 'text-white opacity-100' : 'text-white/80 group-hover:text-white'}`}>
                                            {day.date.getDate()}
                                        </span>

                                        {/* Dots only if explicitly requested and in density mode */}
                                        {variant === 'density' && showDots && day.hasEntry && (
                                            <div className="absolute top-[3px] right-[3px] w-1.5 h-1.5 rounded-full bg-white shadow-[0_0_6px_rgba(255,255,255,0.8)] z-10" />
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </div>

            {showLegend && (
                <div className="flex justify-between items-center px-4 py-2.5 bg-white/[0.03] rounded-2xl border border-white/[0.05] backdrop-blur-sm overflow-hidden">
                    {variant === 'density' ? (
                        <div className="flex items-center gap-2">
                            <span className="text-[8px] font-black uppercase text-white/60 tracking-widest">{t('common.less')}</span>
                            <div className="flex gap-[1.5px]">
                                {[0, 25, 50, 75, 100].map(v => (
                                    <div key={v} className="w-2.5 h-2.5 rounded-[2px]" style={{ backgroundColor: colorScale(v) }} />
                                ))}
                            </div>
                            <span className="text-[8px] font-black uppercase text-white/60 tracking-widest">{t('common.more')}</span>
                        </div>
                    ) : (
                        <div className="flex items-center gap-2">
                            <div className="flex items-center gap-1.5">
                                <div className="w-2.5 h-2.5 rounded-[2px]" style={{ backgroundColor: colorScale(0) }} />
                                <span className="text-[8px] font-black uppercase text-white/40 tracking-widest">{t('stats.heatmap_none')}</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                                <div className="w-2.5 h-2.5 rounded-[2px]" style={{ backgroundColor: colorScale(100) }} />
                                <span className="text-[8px] font-black uppercase text-white/90 tracking-widest">{t('stats.heatmap_record')}</span>
                            </div>
                        </div>
                    )}

                    <div className="flex items-center gap-2">
                        <div className={`w-1.5 h-1.5 rounded-full animate-pulse transition-all duration-700 ${accentColor === 'rose'
                            ? 'bg-void-rose shadow-[0_0_8px_rgba(244,114,182,0.5)]'
                            : accentColor === 'cyan'
                                ? 'bg-void-cyan shadow-[0_0_8px_rgba(34,211,238,0.5)]'
                                : 'bg-void-indigo shadow-[0_0_8px_rgba(129,140,248,0.5)]'
                            }`} />
                        <span className="text-[8px] font-black text-white/60 uppercase tracking-[0.2em] whitespace-nowrap">
                            {t('stats.neural_matrix')}
                        </span>
                    </div>
                </div>
            )}
        </div>
    );
};
