import React from "react";
import { cn } from "../../utils/cn";

export type IconButtonTone = "default" | "primary" | "danger";

export interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    tone?: IconButtonTone;
    label: string;
}

const TONE_CLASSES: Record<IconButtonTone, string> = {
    default:
        "text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:text-slate-500 dark:hover:text-slate-100 dark:hover:bg-slate-800",
    primary:
        "text-slate-400 hover:text-primary-600 hover:bg-primary-50 dark:text-slate-500 dark:hover:text-primary-400 dark:hover:bg-primary-500/10",
    danger:
        "text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:text-slate-500 dark:hover:text-rose-400 dark:hover:bg-rose-500/10",
};

const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(
    ({ tone = "default", label, className, children, ...rest }, ref) => {
        return (
            <button
                ref={ref}
                type={rest.type ?? "button"}
                title={label}
                aria-label={label}
                className={cn(
                    "inline-flex h-8 w-8 items-center justify-center rounded-lg transition-colors duration-150 disabled:opacity-40 disabled:cursor-not-allowed",
                    TONE_CLASSES[tone],
                    className
                )}
                {...rest}
            >
                {children}
            </button>
        );
    }
);

IconButton.displayName = "IconButton";

export default IconButton;
