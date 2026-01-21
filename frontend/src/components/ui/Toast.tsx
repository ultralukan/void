import React, { createContext, useContext, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, AlertCircle, CheckCircle2, Info } from 'lucide-react';

type ToastType = 'error' | 'success' | 'info';

interface Toast {
    id: string;
    message: string;
    type: ToastType;
}

interface ToastContextType {
    showToast: (message: string, type?: ToastType) => void;
}

const ToastContext = createContext<ToastContextType | null>(null);

export const useToast = () => {
    const context = useContext(ToastContext);
    if (!context) throw new Error('useToast must be used within ToastProvider');
    return context;
};

const ToastItem: React.FC<{ toast: Toast; onDismiss: (id: string) => void }> = ({ toast, onDismiss }) => {
    const icons = {
        error: <AlertCircle size={18} className="text-void-rose" />,
        success: <CheckCircle2 size={18} className="text-void-cyan" />,
        info: <Info size={18} className="text-void-indigo" />
    };

    const colors = {
        error: 'border-void-rose/30 bg-void-rose/10',
        success: 'border-void-cyan/30 bg-void-cyan/10',
        info: 'border-void-indigo/30 bg-void-indigo/10'
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className={`flex items-center gap-3 px-4 py-3 rounded-2xl border backdrop-blur-xl shadow-2xl pointer-events-auto ${colors[toast.type]}`}
        >
            {icons[toast.type]}
            <span className="text-[13px] font-semibold text-white flex-1 leading-tight">
                {toast.message}
            </span>
            <button
                onClick={() => onDismiss(toast.id)}
                className="w-6 h-6 flex items-center justify-center text-white/50 hover:text-white transition-colors"
            >
                <X size={14} />
            </button>
        </motion.div>
    );
};

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [toasts, setToasts] = useState<Toast[]>([]);

    const showToast = useCallback((message: string, type: ToastType = 'error') => {
        const id = Date.now().toString();
        setToasts(prev => [...prev, { id, message, type }]);

        // Auto-dismiss after 4 seconds
        setTimeout(() => {
            setToasts(prev => prev.filter(t => t.id !== id));
        }, 4000);
    }, []);

    const dismissToast = useCallback((id: string) => {
        setToasts(prev => prev.filter(t => t.id !== id));
    }, []);

    return (
        <ToastContext.Provider value={{ showToast }}>
            {children}
            <div className="fixed top-20 left-1/2 -translate-x-1/2 z-[10001] flex flex-col gap-2 w-[calc(100%-40px)] max-w-[400px] pointer-events-none">
                <AnimatePresence mode="sync">
                    {toasts.map(toast => (
                        <ToastItem key={toast.id} toast={toast} onDismiss={dismissToast} />
                    ))}
                </AnimatePresence>
            </div>
        </ToastContext.Provider>
    );
};
