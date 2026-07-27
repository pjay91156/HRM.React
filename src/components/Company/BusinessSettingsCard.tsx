import { Settings, ChevronDown, X } from "lucide-react";
import { useFormContext } from "react-hook-form";
import { type CompanyInformation } from "../../models/CompanyInformation";

const inputClass =
    "w-full rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-4 py-2.5 text-sm text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-slate-500 focus:border-[#6C63FF] focus:ring-2 focus:ring-[#6C63FF]/20 focus:outline-none transition-all duration-200";

const selectClass =
    "w-full appearance-none rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-950 pl-3 pr-10 py-2.5 text-sm text-gray-900 dark:text-white focus:border-[#6C63FF] focus:ring-2 focus:ring-[#6C63FF]/20 focus:outline-none transition-all duration-200";

const CURRENCIES = [
    { value: "INR", label: "INR (₹) - Indian Rupee" },
    { value: "USD", label: "USD ($) - US Dollar" },
    { value: "EUR", label: "EUR (€) - Euro" },
    { value: "GBP", label: "GBP (£) - British Pound" },
    { value: "AUD", label: "AUD ($) - Australian Dollar" },
    { value: "CAD", label: "CAD ($) - Canadian Dollar" }
];

const TIME_ZONES = [
    "(GMT+05:30) Asia/Kolkata",
    "(GMT+00:00) UTC",
    "(GMT-05:00) America/New_York",
    "(GMT-08:00) America/Los_Angeles",
    "(GMT+01:00) Europe/London",
    "(GMT+04:00) Asia/Dubai",
    "(GMT+08:00) Asia/Singapore"
];

const WEEK_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const BusinessSettingsCard = () => {
    const {
        register,
        watch,
        setValue
    } = useFormContext<CompanyInformation>();

    const workingDays = watch("workingDays") ?? [];

    const toggleDay = (day: string) => {
        if (workingDays.includes(day)) {
            setValue(
                "workingDays",
                workingDays.filter((d) => d !== day),
                { shouldDirty: true }
            );
        } else {
            setValue(
                "workingDays",
                [...workingDays, day],
                { shouldDirty: true }
            );
        }
    };

    return (
        <div className="rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-sm">

            {/* Card Header */}
            <div className="border-b border-gray-200 dark:border-slate-700 px-4 py-3">
                <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-sky-100 dark:bg-sky-500/10">
                        <Settings className="h-5 w-5 text-sky-600 dark:text-sky-400" />
                    </div>
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-slate-100">
                        Business Settings
                    </h2>
                </div>
            </div>

            {/* Card Body */}
            <div className="p-6 space-y-5">
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

                    {/* Currency */}
                    <div>
                        <label htmlFor="currency" className="block text-sm font-semibold text-gray-700 dark:text-slate-300 mb-2">
                            Currency
                        </label>
                        <div className="relative">
                            <select id="currency" {...register("currency")} className={selectClass}>
                                <option value="">Select Currency</option>
                                {CURRENCIES.map((c) => (
                                    <option key={c.value} value={c.value}>{c.label}</option>
                                ))}
                            </select>
                            <ChevronDown size={18} className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-slate-500" />
                        </div>
                    </div>

                    {/* Time Zone */}
                    <div>
                        <label htmlFor="timeZone" className="block text-sm font-semibold text-gray-700 dark:text-slate-300 mb-2">
                            Time Zone
                        </label>
                        <div className="relative">
                            <select id="timeZone" {...register("timeZone")} className={selectClass}>
                                <option value="">Select Time Zone</option>
                                {TIME_ZONES.map((tz) => (
                                    <option key={tz} value={tz}>{tz}</option>
                                ))}
                            </select>
                            <ChevronDown size={18} className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-slate-500" />
                        </div>
                    </div>

                    {/* Financial Year Start */}
                    <div>
                        <label htmlFor="financialYearStart" className="block text-sm font-semibold text-gray-700 dark:text-slate-300 mb-2">
                            Financial Year Start
                        </label>
                        <input
                            id="financialYearStart"
                            {...register("financialYearStart")}
                            type="text"
                            placeholder="DD/MM e.g. 01/04"
                            className={inputClass}
                        />
                    </div>

                    {/* Financial Year End */}
                    <div>
                        <label htmlFor="financialYearEnd" className="block text-sm font-semibold text-gray-700 dark:text-slate-300 mb-2">
                            Financial Year End
                        </label>
                        <input
                            id="financialYearEnd"
                            {...register("financialYearEnd")}
                            type="text"
                            placeholder="DD/MM e.g. 31/03"
                            className={inputClass}
                        />
                    </div>

                    {/* Working Days */}
                    <div className="md:col-span-2">
                        <label className="block text-sm font-semibold text-gray-700 dark:text-slate-300 mb-2">
                            Working Days
                        </label>
                        <div className="flex flex-wrap gap-2 rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-950 p-2.5">
                            {WEEK_DAYS.map((day) => {
                                const selected = workingDays.includes(day);
                                return (
                                    <button
                                        key={day}
                                        type="button"
                                        onClick={() => toggleDay(day)}
                                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${selected
                                            ? "bg-blue-100 dark:bg-blue-500/20 text-blue-700 dark:text-blue-300"
                                            : "bg-gray-100 dark:bg-slate-800 text-gray-500 dark:text-slate-400 hover:bg-gray-200 dark:hover:bg-slate-700"
                                            }`}
                                    >
                                        {day}
                                        {selected && <X size={12} />}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Office Start Time */}
                    <div>
                        <label htmlFor="officeStartTime" className="block text-sm font-semibold text-gray-700 dark:text-slate-300 mb-2">
                            Office Start Time
                        </label>
                        <input
                            id="officeStartTime"
                            {...register("officeStartTime")}
                            type="time"
                            className={inputClass}
                        />
                    </div>

                    {/* Office End Time */}
                    <div>
                        <label htmlFor="officeEndTime" className="block text-sm font-semibold text-gray-700 dark:text-slate-300 mb-2">
                            Office End Time
                        </label>
                        <input
                            id="officeEndTime"
                            {...register("officeEndTime")}
                            type="time"
                            className={inputClass}
                        />
                    </div>

                </div>
            </div>
        </div>
    );
};

export default BusinessSettingsCard;
