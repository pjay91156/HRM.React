import React from "react";
import { cn } from "../../utils/cn";

export interface FormFieldProps {
    label?: string;
    htmlFor?: string;
    required?: boolean;
    error?: string;
    hint?: string;
    className?: string;
    children: React.ReactNode;
}

const FormField: React.FC<FormFieldProps> = ({ label, htmlFor, required, error, hint, className, children }) => {
    return (
        <div className={cn("flex flex-col gap-1.5", className)}>
            {label && (
                <label htmlFor={htmlFor} className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    {label}
                    {required && <span className="ml-0.5 text-rose-500">*</span>}
                </label>
            )}
            {children}
            {error ? (
                <p className="text-xs text-rose-500">{error}</p>
            ) : hint ? (
                <p className="text-xs text-slate-400 dark:text-slate-500">{hint}</p>
            ) : null}
        </div>
    );
};

export default FormField;
