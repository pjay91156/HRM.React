import React from "react";
import { Loader2 } from "lucide-react";
import { cn } from "../../utils/cn";

export type ButtonVariant = "primary" | "secondary" | "outline" | "danger" | "ghost";
export type ButtonSize = "sm" | "md";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: ButtonVariant;
    size?: ButtonSize;
    isLoading?: boolean;
    leftIcon?: React.ReactNode;
    rightIcon?: React.ReactNode;
    fullWidth?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
    primary:
        "bg-primary-600 text-white border border-transparent hover:bg-primary-700 focus-visible:ring-primary-500/40 shadow-sm",
    secondary:
        "bg-white text-slate-700 border border-slate-300 hover:bg-slate-50 focus-visible:ring-slate-400/30 dark:bg-slate-900 dark:text-slate-200 dark:border-slate-700 dark:hover:bg-slate-800",
    outline:
        "bg-transparent text-primary-700 border border-primary-200 hover:bg-primary-50 focus-visible:ring-primary-500/30 dark:text-primary-300 dark:border-primary-800 dark:hover:bg-primary-500/10",
    danger:
        "bg-rose-600 text-white border border-transparent hover:bg-rose-700 focus-visible:ring-rose-500/40 shadow-sm",
    ghost:
        "bg-transparent text-slate-500 border border-transparent hover:bg-slate-100 focus-visible:ring-slate-400/30 dark:text-slate-400 dark:hover:bg-slate-800",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
    sm: "h-8 px-3 text-xs gap-1.5",
    md: "h-10 px-4 text-sm gap-2",
};

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
    (
        {
            variant = "primary",
            size = "md",
            isLoading = false,
            leftIcon,
            rightIcon,
            fullWidth = false,
            disabled,
            className,
            children,
            ...rest
        },
        ref
    ) => {
        return (
            <button
                ref={ref}
                type={rest.type ?? "button"}
                disabled={disabled || isLoading}
                className={cn(
                    "inline-flex items-center justify-center rounded-lg font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 disabled:opacity-50 disabled:cursor-not-allowed",
                    VARIANT_CLASSES[variant],
                    SIZE_CLASSES[size],
                    fullWidth && "w-full",
                    className
                )}
                {...rest}
            >
                {isLoading ? (
                    <Loader2 size={size === "sm" ? 14 : 16} className="animate-spin" />
                ) : (
                    leftIcon
                )}
                {children}
                {!isLoading && rightIcon}
            </button>
        );
    }
);

Button.displayName = "Button";

export default Button;
