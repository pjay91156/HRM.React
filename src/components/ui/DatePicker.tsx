import React, { useRef } from "react";
import { CalendarDays, X } from "lucide-react";
import { cn } from "../../utils/cn";

export interface DatePickerProps {
    /** Selected date as yyyy-mm-dd ("" when empty) */
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    /** Turns a yyyy-mm-dd value into the text shown on the button */
    formatValue?: (value: string) => string;
    min?: string;
    max?: string;
    error?: boolean;
    clearable?: boolean;
}

const defaultFormat = (value: string) =>
    new Date(`${value}T00:00:00`).toLocaleDateString("en-US", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });

// Button-styled date field that opens the native date picker (same look as the Apply Leave page)
const DatePicker: React.FC<DatePickerProps> = ({
    value,
    onChange,
    placeholder = "Select date",
    formatValue = defaultFormat,
    min,
    max,
    error,
    clearable
}) => {
    const inputRef = useRef<HTMLInputElement | null>(null);

    const openPicker = () => {
        inputRef.current?.showPicker?.();
        inputRef.current?.focus();
    };

    return (
        <div className="relative">
            <button
                type="button"
                onClick={openPicker}
                className={cn(
                    "w-full flex items-center gap-2 h-10 rounded-lg border bg-white px-3.5 text-sm text-left transition-colors focus:outline-none focus:ring-2 dark:bg-slate-900",
                    error
                        ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/20 dark:border-rose-500/60"
                        : "border-slate-300 focus:border-primary-500 focus:ring-primary-500/20 dark:border-slate-700"
                )}
            >
                <CalendarDays size={16} className="text-primary-600 shrink-0" />
                <span className={value ? "text-slate-800 dark:text-slate-200" : "text-slate-400 dark:text-slate-500"}>
                    {value ? formatValue(value) : placeholder}
                </span>
            </button>

            {clearable && value && (
                <button
                    type="button"
                    onClick={() => onChange("")}
                    aria-label="Clear date"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                >
                    <X size={14} />
                </button>
            )}

            <input
                ref={inputRef}
                type="date"
                value={value}
                min={min}
                max={max}
                onChange={(e) => onChange(e.target.value)}
                tabIndex={-1}
                className="absolute inset-0 opacity-0 pointer-events-none"
            />
        </div>
    );
};

export default DatePicker;
