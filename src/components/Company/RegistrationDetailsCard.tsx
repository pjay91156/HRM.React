import { FileBadge2 } from "lucide-react";
import { useFormContext } from "react-hook-form";
import { type CompanyInformation } from "../../models/CompanyInformation";

const inputClass =
    "w-full rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-4 py-2.5 text-sm text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-slate-500 focus:border-[#6C63FF] focus:ring-2 focus:ring-[#6C63FF]/20 focus:outline-none transition-all duration-200";

const RegistrationDetailsCard = () => {
    const { register } = useFormContext<CompanyInformation>();

    return (
        <div className="rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-sm">

            {/* Card Header */}
            <div className="border-b border-gray-200 dark:border-slate-700 px-4 py-3">
                <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-100 dark:bg-green-500/10">
                        <FileBadge2 className="h-5 w-5 text-green-600 dark:text-green-400" />
                    </div>
                    <div>
                        <h2 className="text-lg font-semibold text-gray-900 dark:text-slate-100">
                            Registration Details
                        </h2>
                        <p className="mt-0.5 text-sm text-gray-500 dark:text-slate-400">
                            Enter your company's statutory and registration information.
                        </p>
                    </div>
                </div>
            </div>

            {/* Card Body */}
            <div className="p-6">
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

                    {/* GST Number */}
                    <div>
                        <label htmlFor="gstNumber" className="block text-sm font-semibold text-gray-700 dark:text-slate-300 mb-2">
                            GST Number
                        </label>
                        <input
                            id="gstNumber"
                            {...register("gstNumber")}
                            type="text"
                            placeholder="e.g. 24ABCDE1234F1Z5"
                            className={inputClass}
                        />
                    </div>

                    {/* PAN Number */}
                    <div>
                        <label htmlFor="panNumber" className="block text-sm font-semibold text-gray-700 dark:text-slate-300 mb-2">
                            PAN Number
                        </label>
                        <input
                            id="panNumber"
                            {...register("panNumber")}
                            type="text"
                            placeholder="e.g. ABCDE1234F"
                            className={inputClass}
                        />
                    </div>

                    {/* TAN Number */}
                    <div>
                        <label htmlFor="tanNumber" className="block text-sm font-semibold text-gray-700 dark:text-slate-300 mb-2">
                            TAN Number
                        </label>
                        <input
                            id="tanNumber"
                            {...register("tanNumber")}
                            type="text"
                            placeholder="e.g. AHMD12345B"
                            className={inputClass}
                        />
                    </div>

                    {/* CIN Number */}
                    <div>
                        <label htmlFor="cinNumber" className="block text-sm font-semibold text-gray-700 dark:text-slate-300 mb-2">
                            CIN Number
                        </label>
                        <input
                            id="cinNumber"
                            {...register("cinNumber")}
                            type="text"
                            placeholder="e.g. U72900GJ2025PTC123456"
                            className={inputClass}
                        />
                    </div>

                    {/* Registration Number */}
                    <div className="md:col-span-2">
                        <label htmlFor="registrationNumber" className="block text-sm font-semibold text-gray-700 dark:text-slate-300 mb-2">
                            Registration Number
                        </label>
                        <input
                            id="registrationNumber"
                            {...register("registrationNumber")}
                            type="text"
                            placeholder="Enter registration number"
                            className={inputClass}
                        />
                    </div>

                </div>
            </div>
        </div>
    );
};

export default RegistrationDetailsCard;
