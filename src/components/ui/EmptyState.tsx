import React from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "../../utils/cn";

export interface EmptyStateProps {
    icon?: LucideIcon;
    title: string;
    description?: string;
    action?: React.ReactNode;
    className?: string;
}

const EmptyState: React.FC<EmptyStateProps> = ({ icon: Icon, title, description, action, className }) => {
    return (
        <div className={cn("flex flex-col items-center justify-center gap-3 px-6 py-16 text-center", className)}>
            {Icon && (
                <span className="inline-flex rounded-full bg-slate-50 p-3 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
                    <Icon size={22} />
                </span>
            )}
            <div>
                <p className="text-sm font-medium text-slate-700 dark:text-slate-300">{title}</p>
                {description && (
                    <p className="mt-1 text-sm text-slate-400 dark:text-slate-500">{description}</p>
                )}
            </div>
            {action}
        </div>
    );
};

export default EmptyState;
