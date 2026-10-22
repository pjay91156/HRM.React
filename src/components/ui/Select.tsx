import React from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "../../utils/cn";

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
    error?: boolean;
}

const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
    ({ error, className, children, ...rest }, ref) => {
        return (
            <div className="relative">
                <select
                    ref={ref}
                    className={cn(
                        "h-10 w-full appearance-none rounded-lg border bg-white px-3.5 pr-10 text-sm text-slate-900 transition-colors focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 dark:bg-slate-900 dark:text-slate-100 dark:disabled:bg-slate-800",
                        error
                            ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/20 dark:border-rose-500/60"
                            : "border-slate-300 focus:border-primary-500 focus:ring-primary-500/20 dark:border-slate-700",
                        className
                    )}
                    {...rest}
                >
                    {children}
                </select>
                <ChevronDown
                    size={16}
                    className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500"
                />
            </div>
        );
    }
);

Select.displayName = "Select";

export default Select;
