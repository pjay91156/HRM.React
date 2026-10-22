import React from "react";

interface SkeletonCardProps {
    className?: string;
    lines?: number;
}

const SkeletonCard: React.FC<SkeletonCardProps> = ({ className = "", lines = 3 }) => (
    <div
        className={`bg-white dark:bg-slate-900 rounded-xl p-6 shadow-sm border border-slate-200 dark:border-slate-800 animate-pulse ${className}`}
    >
        <div className="h-4 w-1/3 bg-slate-200 dark:bg-slate-800 rounded mb-3" />
        <div className="h-3 w-1/2 bg-slate-100 dark:bg-slate-800/70 rounded mb-6" />
        <div className="space-y-3">
            {Array.from({ length: lines }).map((_, i) => (
                <div key={i} className="h-3 w-full bg-slate-100 dark:bg-slate-800/70 rounded" />
            ))}
        </div>
    </div>
);

export default SkeletonCard;
