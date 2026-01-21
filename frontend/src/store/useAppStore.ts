import { create } from 'zustand';

export interface Habit {
    id: string;
    title: string;
    completed: boolean;
    reward: number;
    category: 'mind' | 'body' | 'focus' | 'growth';
}

interface AppState {
    userId: string | null;
    isInitialized: boolean;
    isNavHidden: boolean;
    initialize: () => void;
    setNavHidden: (hidden: boolean) => void;
}

export const useAppStore = create<AppState>((set) => ({
    userId: null,
    isInitialized: false,
    isNavHidden: false,

    initialize: () => {
        const tg = (window as any).Telegram?.WebApp;
        const userId = tg?.initDataUnsafe?.user?.id?.toString() || '12345678';
        set({ userId, isInitialized: true });
    },

    setNavHidden: (isNavHidden: boolean) => set({ isNavHidden }),
}));
