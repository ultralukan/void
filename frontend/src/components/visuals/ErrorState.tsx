import React from 'react';
import { AlertCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { VPage } from '../layout/VPage';

interface ErrorStateProps {
    title?: string;
    onRetry?: () => void;
    retryLabel?: string;
}

export const ErrorState: React.FC<ErrorStateProps> = ({ title, onRetry, retryLabel }) => {
    const { t } = useTranslation();

    return (
        <VPage className="items-center justify-center min-h-[60vh] text-center">
            <AlertCircle size={40} className="text-void-rose opacity-50 mb-4" />
            <h2 className="text-xl font-bold uppercase tracking-tight text-white mb-6">
                {title || t('common.error_title')}
            </h2>
            {onRetry && (
                <button
                    onClick={onRetry}
                    className="v-card text-[10px] font-black tracking-[0.3em] uppercase py-4 px-10 hover:bg-white/5 transition-colors"
                >
                    {retryLabel || t('common.retry')}
                </button>
            )}
        </VPage>
    );
};
