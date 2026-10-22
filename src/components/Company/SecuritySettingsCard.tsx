import { ShieldCheck } from "lucide-react";
import { useFormContext } from "react-hook-form";
import { type CompanyInformation } from "../../models/CompanyInformation";
import { Card } from "../ui";

const SecuritySettingsCard = () => {
    const { watch, setValue } = useFormContext<CompanyInformation>();

    const twoFactorMandatory = watch("twoFactorMandatory");

    return (
        <Card
            title={
                <span className="flex items-center gap-2">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-100 dark:bg-rose-500/10">
                        <ShieldCheck className="h-4 w-4 text-rose-600 dark:text-rose-400" />
                    </span>
                    Security Settings
                </span>
            }
        >
            <div className="flex items-center justify-between gap-3">
                <div>
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                        Require Two-Step Verification
                    </p>
                    <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5 max-w-md">
                        When enabled, every employee in your company must verify a code emailed to them each time they log in — they won't be able to turn this off individually.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => setValue("twoFactorMandatory", !twoFactorMandatory, { shouldDirty: true })}
                    className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${twoFactorMandatory ? "bg-primary-600" : "bg-slate-300 dark:bg-slate-700"
                        }`}
                >
                    <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${twoFactorMandatory ? "translate-x-6" : "translate-x-1"
                            }`}
                    />
                </button>
            </div>
        </Card>
    );
};

export default SecuritySettingsCard;
