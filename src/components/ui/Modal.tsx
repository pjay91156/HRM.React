import React from "react";
import { X } from "lucide-react";
import { cn } from "../../utils/cn";

export type ModalSize = "sm" | "md" | "lg" | "xl";

const SIZE_CLASSES: Record<ModalSize, string> = {
    sm: "max-w-sm",
    md: "max-w-lg",
    lg: "max-w-2xl",
    xl: "max-w-4xl",
};

export interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    title?: React.ReactNode;
    size?: ModalSize;
    footer?: React.ReactNode;
    closeOnOverlayClick?: boolean;
    bodyClassName?: string;
    children: React.ReactNode;
}

const Modal: React.FC<ModalProps> = ({
    isOpen,
    onClose,
    title,
    size = "md",
    footer,
    closeOnOverlayClick = true,
    bodyClassName,
    children,
}) => {
    if (!isOpen) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-[1px]"
            onMouseDown={(e) => {
                if (closeOnOverlayClick && e.target === e.currentTarget) onClose();
            }}
        >
            <div
                className={cn(
                    "flex max-h-[90vh] w-full flex-col rounded-xl border border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-900",
                    SIZE_CLASSES[size]
                )}
            >
                {title && (
                    <div className="flex shrink-0 items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800">
                        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">{title}</h2>
                        <button
                            type="button"
                            onClick={onClose}
                            aria-label="Close"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                        >
                            <X size={16} />
                        </button>
                    </div>
                )}

                <div className={cn("min-h-0 flex-1 overflow-y-auto px-5 py-4", bodyClassName)}>{children}</div>

                {footer && (
                    <div className="flex shrink-0 items-center justify-end gap-2 border-t border-slate-100 px-5 py-4 dark:border-slate-800">
                        {footer}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Modal;
