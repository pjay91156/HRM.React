import React from "react";
import { cn } from "../../utils/cn";
import Loader from "../common/Loader";

export const TableContainer: React.FC<{ className?: string; children: React.ReactNode }> = ({
    className,
    children,
}) => (
    <div
        className={cn(
            "relative overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900",
            className
        )}
    >
        {children}
    </div>
);

export const Table: React.FC<React.TableHTMLAttributes<HTMLTableElement>> = ({ className, ...rest }) => (
    <table className={cn("w-full min-w-max text-left text-sm", className)} {...rest} />
);

export const THead: React.FC<React.HTMLAttributes<HTMLTableSectionElement>> = ({ className, ...rest }) => (
    <thead
        className={cn(
            "sticky top-0 z-10 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:bg-slate-950 dark:text-slate-400",
            className
        )}
        {...rest}
    />
);

export const TH: React.FC<React.ThHTMLAttributes<HTMLTableCellElement>> = ({ className, ...rest }) => (
    <th className={cn("border-b border-slate-200 px-4 py-3 font-semibold dark:border-slate-800", className)} {...rest} />
);

export const TBody: React.FC<React.HTMLAttributes<HTMLTableSectionElement>> = ({ className, ...rest }) => (
    <tbody className={cn("divide-y divide-slate-100 dark:divide-slate-800", className)} {...rest} />
);

export const TR: React.FC<React.HTMLAttributes<HTMLTableRowElement>> = ({ className, ...rest }) => (
    <tr className={cn("transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/60", className)} {...rest} />
);

export const TD: React.FC<React.TdHTMLAttributes<HTMLTableCellElement>> = ({ className, ...rest }) => (
    <td className={cn("px-4 py-3 text-slate-700 dark:text-slate-300", className)} {...rest} />
);

export const TableLoadingOverlay: React.FC<{ show: boolean }> = ({ show }) =>
    !show ? null : (
        <div className="absolute inset-x-0 bottom-0 top-[41px] z-20 flex items-center justify-center bg-white/60 backdrop-blur-[1px] dark:bg-slate-900/60">
            <Loader size="md" />
        </div>
    );
