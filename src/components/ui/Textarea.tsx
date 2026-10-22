import React from "react";
import { cn } from "../../utils/cn";

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
    error?: boolean;
}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
    ({ error, className, rows = 4, ...rest }, ref) => {
        return (
            <textarea
                ref={ref}
                rows={rows}
                className={cn(
                    "w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:disabled:bg-slate-800",
                    error
                        ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/20 dark:border-rose-500/60"
                        : "border-slate-300 focus:border-primary-500 focus:ring-primary-500/20 dark:border-slate-700",
                    className
                )}
                {...rest}
            />
        );
    }
);

Textarea.displayName = "Textarea";

export default Textarea;
