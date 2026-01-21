import React from 'react';

interface VInputProps extends React.InputHTMLAttributes<HTMLInputElement | HTMLTextAreaElement> {
    label?: string;
    error?: string;
    multiline?: boolean;
    rows?: number;
}

export const VInput = React.forwardRef<HTMLInputElement | HTMLTextAreaElement, VInputProps>(
    ({ label, error, multiline, rows = 4, ...props }, ref) => {
        const Component = multiline ? 'textarea' : 'input';

        return (
            <div className="flex flex-col gap-2 w-full">
                {label && (
                    <label className="text-[10px] font-black text-white/60 uppercase tracking-[0.2em] ml-1">
                        {label}
                    </label>
                )}
                <div className="relative group">
                    <Component
                        {...(props as any)}
                        ref={ref as any}
                        rows={multiline ? rows : undefined}
                        className={`
                            w-full ${multiline ? 'py-4 min-h-[120px]' : 'h-14'} bg-white/5 border border-white/20 rounded-xl px-5
                            text-[15px] font-bold text-white placeholder:text-white/30
                            focus:outline-none focus:border-white/40 focus:bg-white/[0.08]
                            transition-all duration-300 shadow-lg resize-none
                            ${error ? 'border-void-rose/60' : ''}
                            ${props.className || ''}
                        `}
                    />
                </div>
                {error && (
                    <span className="text-[9px] font-bold text-void-rose uppercase tracking-widest ml-1 mt-0.5">
                        {error}
                    </span>
                )}
            </div>
        );
    }
);
