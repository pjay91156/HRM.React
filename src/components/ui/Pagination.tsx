import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import IconButton from "./IconButton";

export interface PaginationProps {
    page: number;
    pageSize: number;
    totalItems: number;
    onPageChange: (page: number) => void;
    className?: string;
}

const Pagination: React.FC<PaginationProps> = ({ page, pageSize, totalItems, onPageChange, className }) => {
    const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
    const startItem = totalItems === 0 ? 0 : (page - 1) * pageSize + 1;
    const endItem = Math.min(page * pageSize, totalItems);

    if (totalItems === 0) return null;

    return (
        <div
            className={`flex flex-col gap-3 border-t border-slate-100 px-4 py-3 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 ${className ?? ""}`}
        >
            <p className="text-xs text-slate-500 dark:text-slate-400">
                Showing <span className="font-medium text-slate-700 dark:text-slate-300">{startItem}</span>–
                <span className="font-medium text-slate-700 dark:text-slate-300">{endItem}</span> of{" "}
                <span className="font-medium text-slate-700 dark:text-slate-300">{totalItems}</span>
            </p>
            <div className="flex items-center gap-1">
                <IconButton
                    label="Previous page"
                    disabled={page <= 1}
                    onClick={() => onPageChange(page - 1)}
                >
                    <ChevronLeft size={16} />
                </IconButton>
                <span className="px-2 text-xs font-medium text-slate-600 dark:text-slate-300">
                    Page {page} of {totalPages}
                </span>
                <IconButton
                    label="Next page"
                    disabled={page >= totalPages}
                    onClick={() => onPageChange(page + 1)}
                >
                    <ChevronRight size={16} />
                </IconButton>
            </div>
        </div>
    );
};

export default Pagination;
