import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAppStore } from '../store/useAppStore';
import { User, Habit, LeaderboardUser, Entry } from '../types';

const API_URL = (import.meta as any).env?.VITE_API_URL || 'http://localhost:3000';

export const useUser = () => {
    const { userId } = useAppStore();
    const tzOffset = new Date().getTimezoneOffset();
    const tzName = Intl.DateTimeFormat().resolvedOptions().timeZone;

    return useQuery<User>({
        queryKey: ['user', userId],
        queryFn: async () => {
            const res = await fetch(`${API_URL}/api/user/${userId}?tz=${tzOffset}&tzName=${encodeURIComponent(tzName)}`);
            if (!res.ok) throw new Error('Failed to fetch user');
            return res.json();
        },
        enabled: !!userId,
    });
};

export const useHabits = (date?: string, options?: { enabled?: boolean }) => {
    const { userId } = useAppStore();

    // Get timezone offset in minutes
    const tzOffset = new Date().getTimezoneOffset();
    const tzName = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const isEnabled = options?.enabled !== undefined ? options.enabled : true;

    return useQuery<Habit[]>({
        queryKey: ['habits', userId, date],
        queryFn: async () => {
            const params = new URLSearchParams();
            if (date) params.append('date', date);
            params.append('tz', String(tzOffset));
            params.append('tzName', tzName);

            const url = `${API_URL}/api/habits/${userId}?${params.toString()}`;
            const res = await fetch(url);
            if (!res.ok) throw new Error('Failed to fetch habits');
            return res.json();
        },
        enabled: !!userId && isEnabled,
    });
};

export const useLeaderboard = () => {
    return useQuery<LeaderboardUser[]>({
        queryKey: ['leaderboard'],
        queryFn: async () => {
            const res = await fetch(`${API_URL}/api/leaderboard`);
            if (!res.ok) throw new Error('Failed to fetch leaderboard');
            return res.json();
        },
    });
};

export const useEntries = ({ from, to, all, enabled = true }: { from?: string; to?: string; all?: boolean; enabled?: boolean } = {}) => {
    const { userId } = useAppStore();

    // Get timezone offset in minutes (e.g. -180 for Moscow UTC+3)
    const tzOffset = new Date().getTimezoneOffset();
    const tzName = Intl.DateTimeFormat().resolvedOptions().timeZone;

    return useQuery<Entry[]>({
        queryKey: ['entries', userId, all, from, to],
        queryFn: async () => {
            const params = new URLSearchParams();
            if (all) params.append('all', 'true');
            if (from) params.append('from', from);
            if (to) params.append('to', to);
            params.append('tz', String(tzOffset));
            params.append('tzName', tzName);

            const url = `${API_URL}/api/entries/${userId}?${params.toString()}`;
            const res = await fetch(url);
            if (!res.ok) throw new Error('Failed to fetch history');
            return res.json();
        },
        enabled: !!userId && enabled,
    });
};

export const useHeatmap = (from?: string, to?: string) => {
    const { userId } = useAppStore();
    const tzOffset = new Date().getTimezoneOffset();
    const tzName = Intl.DateTimeFormat().resolvedOptions().timeZone;

    return useQuery<{ date: string; value: number; hasEntry: boolean }[]>({
        queryKey: ['heatmap', userId, from, to],
        queryFn: async () => {
            const params = new URLSearchParams();
            if (from) params.append('from', from);
            if (to) params.append('to', to);
            params.append('tz', String(tzOffset));
            params.append('tzName', tzName);

            const res = await fetch(`${API_URL}/api/entries/heatmap/${userId}?${params.toString()}`);
            if (!res.ok) throw new Error('Failed to fetch heatmap');
            return res.json();
        },
        enabled: !!userId,
    });
};

export const useSummaries = () => {
    const { userId } = useAppStore();
    return useQuery<any[]>({
        queryKey: ['summaries', userId],
        queryFn: async () => {
            const res = await fetch(`${API_URL}/api/user/summaries/${userId}`);
            if (!res.ok) throw new Error('Failed to fetch summaries');
            return res.json();
        },
        enabled: !!userId,
    });
};

export const useHabitLogs = (from?: string, to?: string, options?: { enabled?: boolean }) => {
    const { userId } = useAppStore();
    const tzOffset = new Date().getTimezoneOffset();
    const tzName = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const isEnabled = options?.enabled !== undefined ? options.enabled : true;

    return useQuery<any[]>({
        queryKey: ['habit-logs', userId, from, to],
        queryFn: async () => {
            const params = new URLSearchParams();
            if (from) params.append('from', from);
            if (to) params.append('to', to);
            params.append('tz', String(tzOffset));
            params.append('tzName', tzName);

            const res = await fetch(`${API_URL}/api/habits/logs/${userId}?${params.toString()}`);
            if (!res.ok) throw new Error('Failed to fetch habit logs');
            return res.json();
        },
        enabled: !!userId && isEnabled,
    });
};

export const useSaveEntryMutation = () => {
    const queryClient = useQueryClient();
    const { userId } = useAppStore();
    const tg = (window as any).Telegram?.WebApp;

    const tzOffset = new Date().getTimezoneOffset();
    const tzName = Intl.DateTimeFormat().resolvedOptions().timeZone;

    return useMutation({
        mutationFn: async (text: string) => {
            const res = await fetch(`${API_URL}/api/entries`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId, text, tz: tzOffset, tzName }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Failed to save record');
            return data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['user', userId] });
            queryClient.invalidateQueries({ queryKey: ['entries', userId] });
            queryClient.invalidateQueries({ queryKey: ['heatmap', userId] });
            tg?.HapticFeedback?.notificationOccurred('success');
        },
    });
};

export const useDeleteEntryMutation = () => {
    const queryClient = useQueryClient();
    const { userId } = useAppStore();
    const tg = (window as any).Telegram?.WebApp;

    return useMutation({
        mutationFn: async (entryId: string) => {
            const res = await fetch(`${API_URL}/api/entries/${entryId}?userId=${userId}`, {
                method: 'DELETE',
            });
            if (!res.ok) throw new Error('Delete failed');
            return res.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['user', userId] });
            queryClient.invalidateQueries({ queryKey: ['entries', userId] });
            tg?.HapticFeedback?.impactOccurred('medium');
        },
    });
};

export const useSyncMutation = () => {
    const queryClient = useQueryClient();
    const { userId } = useAppStore();
    const tg = (window as any).Telegram?.WebApp;

    const tzOffset = new Date().getTimezoneOffset();
    const tzName = Intl.DateTimeFormat().resolvedOptions().timeZone;

    return useMutation({
        mutationFn: async () => {
            const res = await fetch(`${API_URL}/api/user/sync`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId, tz: tzOffset, tzName }),
            });
            if (!res.ok) throw new Error('Sync failed');
            return res.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['user', userId] });
            tg?.HapticFeedback?.notificationOccurred('success');
        },
    });
};

export const useToggleHabitMutation = () => {
    const queryClient = useQueryClient();
    const { userId } = useAppStore();
    const tg = (window as any).Telegram?.WebApp;

    const tzOffset = new Date().getTimezoneOffset();
    const tzName = Intl.DateTimeFormat().resolvedOptions().timeZone;

    return useMutation({
        mutationFn: async ({ habitId, date, status }: { habitId: string, date?: string, status?: 'COMPLETED' | 'SKIPPED' }) => {
            const res = await fetch(`${API_URL}/api/habits/toggle`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId, habitId, date, status, tz: tzOffset, tzName }),
            });
            if (!res.ok) throw new Error('Toggle failed');
            return res.json();
        },
        onSuccess: async (data) => {
            await Promise.all([
                queryClient.invalidateQueries({ queryKey: ['user', userId] }),
                queryClient.invalidateQueries({ queryKey: ['habits', userId] }),
                queryClient.invalidateQueries({ queryKey: ['habit-logs', userId] })
            ]);

            if (data.completed) {
                tg?.HapticFeedback?.notificationOccurred('success');
            } else {
                tg?.HapticFeedback?.impactOccurred('light');
            }
        },
    });
};

export const useCreateHabitMutation = () => {
    const queryClient = useQueryClient();
    const { userId } = useAppStore();
    const tg = (window as any).Telegram?.WebApp;

    return useMutation({
        mutationFn: async (data: { title: string, category: string }) => {
            const res = await fetch(`${API_URL}/api/habits`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId, ...data }),
            });
            const result = await res.json();
            if (!res.ok) throw new Error(result.error || 'Failed to create habit');
            return result;
        },
        onSuccess: async () => {
            await Promise.all([
                queryClient.invalidateQueries({ queryKey: ['user', userId] }),
                queryClient.invalidateQueries({ queryKey: ['habits', userId] })
            ]);
            tg?.HapticFeedback?.notificationOccurred('success');
        },
    });
};

export const useDeleteHabitMutation = () => {
    const queryClient = useQueryClient();
    const { userId } = useAppStore();
    const tg = (window as any).Telegram?.WebApp;

    return useMutation({
        mutationFn: async (habitId: string) => {
            const res = await fetch(`${API_URL}/api/habits/${habitId}`, {
                method: 'DELETE',
            });
            if (!res.ok) throw new Error('Failed to delete habit');
            return res.json();
        },
        onSuccess: async () => {
            await Promise.all([
                queryClient.invalidateQueries({ queryKey: ['user', userId] }),
                queryClient.invalidateQueries({ queryKey: ['habits', userId] })
            ]);
            tg?.HapticFeedback?.impactOccurred('medium');
        },
    });
};

export const useReorderHabitsMutation = () => {
    const queryClient = useQueryClient();
    const { userId } = useAppStore();
    const tg = (window as any).Telegram?.WebApp;

    return useMutation({
        mutationFn: async (habitIds: string[]) => {
            const res = await fetch(`${API_URL}/api/habits/reorder`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId, habitIds }),
            });
            if (!res.ok) throw new Error('Reordering failed');
            return res.json();
        },
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: ['habits', userId] });
            tg?.HapticFeedback?.impactOccurred('light');
        },
    });
};
