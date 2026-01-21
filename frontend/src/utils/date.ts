import i18next from 'i18next';

/**
 * Format a Date object to YYYY-MM-DD string using LOCAL timezone
 * This is important for consistent date handling across timezones
 */
export const formatLocalDate = (date: Date): string => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

/**
 * Check if two dates are the same day (local timezone)
 */
export const isSameDay = (d1: Date, d2: Date): boolean => {
    return d1.getFullYear() === d2.getFullYear() &&
        d1.getMonth() === d2.getMonth() &&
        d1.getDate() === d2.getDate();
};

export const formatShortDate = (date: Date): string => {
    const locale = i18next.language || 'ru-RU';
    return date.toLocaleDateString(locale, { month: 'short', day: 'numeric' });
};
