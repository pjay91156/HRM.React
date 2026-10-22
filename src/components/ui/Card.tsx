import React from "react";
import { cn } from "../../utils/cn";

export interface CardProps {
    title?: React.ReactNode;
    description?: React.ReactNode;
    actions?: React.ReactNode;
    padding?: "none" | "sm" | "md";
    className?: string;
    bodyClassName?: string;
    children?: React.ReactNode;
}

const PADDING_CLASSES: Record<NonNullable<CardProps["padding"]>, string> = {
    none: "",
    sm: "p-4",
    md: "p-5",
};

const Card: React.FC<CardProps> = ({
    title,
    description,
    actions,
    padding = "md",
    className,
    bodyClassName,
    children,
}) => {
    const hasHeader = Boolean(title || description || actions);

    return (
        <div
            className={cn(
                "rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900",
                className
            )}
        >
            {hasHeader && (
                <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-5 py-4 dark:border-slate-800">
                    <div className="min-w-0">
                        {title && (
                            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">{title}</h3>
                        )}
                        {description && (
                            <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">{description}</p>
                        )}
                    </div>
                    {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
                </div>
            )}
            <div className={cn(PADDING_CLASSES[padding], bodyClassName)}>{children}</div>
        </div>
    );
};

export default Card;
