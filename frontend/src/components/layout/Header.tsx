import { Bell } from 'lucide-react';

export const Header: React.FC = () => {
    return (
        <header className="fixed top-0 left-0 w-full h-16 px-5 flex items-center justify-between z-[110] backdrop-blur-sm">
            <div className="flex flex-col items-start translate-y-1">
                <span className="text-[12px] font-black tracking-[0.8em] text-white/70 uppercase mr-[-0.8em]">
                    VOID
                </span>
            </div>

            <button className="w-10 h-10 -mr-2 flex items-center justify-center text-white/70 active:text-white transition-all hover:bg-white/5 rounded-full relative">
                <Bell size={20} strokeWidth={1.5} />
                <div className="absolute top-2.5 right-2.5 w-1.5 h-1.5 bg-void-rose rounded-full shadow-[0_0_8px_rgba(244,114,182,0.5)] border border-black" />
            </button>
        </header>
    );
};
