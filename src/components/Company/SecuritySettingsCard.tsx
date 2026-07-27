import { ShieldCheck } from "lucide-react";
import { useFormContext } from "react-hook-form";
import { type CompanyInformation } from "../../models/CompanyInformation";

const SecuritySettingsCard = () => {
    const { watch, setValue } = useFormContext<CompanyInformation>();

    const twoFactorMandatory = watch("twoFactorMandatory");

    return (
        <div className="rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-sm">

            {/* Card Header */}
            <div className="border-b border-gray-200 dark:border-slate-700 px-4 py-3">
                <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-rose-100 dark:bg-rose-500/10">
                        <ShieldCheck className="h-5 w-5 text-rose-600 dark:text-rose-400" />
                    </div>
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-slate-100">
                        Security Settings
                    </h2>
                </div>
            </div>

            {/* Card Body */}
            <div className="p-6">
                <div className="flex items-center justify-between gap-3">
                    <div>
                        <p className="text-sm font-medium text-gray-700 dark:text-slate-300">
                            Require Two-Step Verification
                        </p>
                        <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5 max-w-md">
                            When enabled, every employee in your company must verify a code emailed to them each time they log in — they won't be able to turn this off individually.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => setValue("twoFactorMandatory", !twoFactorMandatory, { shouldDirty: true })}
                        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${twoFactorMandatory ? "bg-[#6C63FF]" : "bg-gray-300 dark:bg-slate-700"
                            }`}
                    >
                        <span
                            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${twoFactorMandatory ? "translate-x-6" : "translate-x-1"
                                }`}
                        />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default SecuritySettingsCard;
