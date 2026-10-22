import { Settings, X } from "lucide-react";
import { useFormContext } from "react-hook-form";
import { type CompanyInformation } from "../../models/CompanyInformation";
import { Card, FormField, Input, Select } from "../ui";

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
        <Card
            title={
                <span className="flex items-center gap-2">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-100 dark:bg-sky-500/10">
                        <Settings className="h-4 w-4 text-sky-600 dark:text-sky-400" />
                    </span>
                    Business Settings
                </span>
            }
        >
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

                {/* Currency */}
                <FormField label="Currency" htmlFor="currency">
                    <Select id="currency" {...register("currency")}>
                        <option value="">Select Currency</option>
                        {CURRENCIES.map((c) => (
                            <option key={c.value} value={c.value}>{c.label}</option>
                        ))}
                    </Select>
                </FormField>

                {/* Time Zone */}
                <FormField label="Time Zone" htmlFor="timeZone">
                    <Select id="timeZone" {...register("timeZone")}>
                        <option value="">Select Time Zone</option>
                        {TIME_ZONES.map((tz) => (
                            <option key={tz} value={tz}>{tz}</option>
                        ))}
                    </Select>
                </FormField>

                {/* Financial Year Start */}
                <FormField label="Financial Year Start" htmlFor="financialYearStart">
                    <Input
                        id="financialYearStart"
                        {...register("financialYearStart")}
                        type="text"
                        placeholder="DD/MM e.g. 01/04"
                    />
                </FormField>

                {/* Financial Year End */}
                <FormField label="Financial Year End" htmlFor="financialYearEnd">
                    <Input
                        id="financialYearEnd"
                        {...register("financialYearEnd")}
                        type="text"
                        placeholder="DD/MM e.g. 31/03"
                    />
                </FormField>

                {/* Working Days */}
                <FormField label="Working Days" className="md:col-span-2">
                    <div className="flex flex-wrap gap-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 p-2.5">
                        {WEEK_DAYS.map((day) => {
                            const selected = workingDays.includes(day);
                            return (
                                <button
                                    key={day}
                                    type="button"
                                    onClick={() => toggleDay(day)}
                                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${selected
                                        ? "bg-primary-100 dark:bg-primary-500/20 text-primary-700 dark:text-primary-300"
                                        : "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700"
                                        }`}
                                >
                                    {day}
                                    {selected && <X size={12} />}
                                </button>
                            );
                        })}
                    </div>
                </FormField>

                {/* Office Start Time */}
                <FormField label="Office Start Time" htmlFor="officeStartTime">
                    <Input id="officeStartTime" {...register("officeStartTime")} type="time" />
                </FormField>

                {/* Office End Time */}
                <FormField label="Office End Time" htmlFor="officeEndTime">
                    <Input id="officeEndTime" {...register("officeEndTime")} type="time" />
                </FormField>

            </div>
        </Card>
    );
};

export default BusinessSettingsCard;
