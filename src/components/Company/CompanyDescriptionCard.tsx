import { FileText } from "lucide-react";
import { useFormContext } from "react-hook-form";
import { type CompanyInformation } from "../../models/CompanyInformation";

const CompanyDescriptionCard = () => {
    const { register } = useFormContext<CompanyInformation>();

    return (
        <div className="rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-sm">

            {/* Card Header */}
            <div className="border-b border-gray-200 dark:border-slate-700 px-4 py-3">
                <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-violet-100 dark:bg-violet-500/10">
                        <FileText className="h-5 w-5 text-violet-600 dark:text-violet-400" />
                    </div>
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-slate-100">
                        Company Description
                    </h2>
                </div>
            </div>

            {/* Card Body */}
            <div className="p-6">
                <label htmlFor="description" className="block text-sm font-semibold text-gray-700 dark:text-slate-300 mb-2">
                    Description
                </label>
                <textarea
                    id="description"
                    rows={4}
                    {...register("description")}
                    placeholder="Briefly describe your company, its mission, and what it does..."
                    className="w-full rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-4 py-2.5 text-sm text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-slate-500 focus:border-[#6C63FF] focus:ring-2 focus:ring-[#6C63FF]/20 focus:outline-none transition-all duration-200 resize-none"
                />
            </div>
        </div>
    );
};

export default CompanyDescriptionCard;
