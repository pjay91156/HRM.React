import React from "react";
import { cn } from "../../utils/cn";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    error?: boolean;
    leftIcon?: React.ReactNode;
}

const baseClasses =
    "h-10 w-full rounded-lg border bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:disabled:bg-slate-800";

const stateClasses = (error?: boolean) =>
    error
        ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/20 dark:border-rose-500/60"
        : "border-slate-300 focus:border-primary-500 focus:ring-primary-500/20 dark:border-slate-700";

const Input = React.forwardRef<HTMLInputElement, InputProps>(
    ({ error, leftIcon, className, ...rest }, ref) => {
        if (leftIcon) {
            return (
                <div className="relative">
                    <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500">
                        {leftIcon}
                    </span>
                    <input
                        ref={ref}
                        className={cn(baseClasses, stateClasses(error), "pl-10", className)}
                        {...rest}
                    />
                </div>
            );
        }

        return <input ref={ref} className={cn(baseClasses, stateClasses(error), className)} {...rest} />;
    }
);

Input.displayName = "Input";

export default Input;
