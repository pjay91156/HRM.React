import { Phone } from "lucide-react";
import { useFormContext } from "react-hook-form";
import { type CompanyInformation } from "../../models/CompanyInformation";

const inputClass = (hasError?: boolean) =>
    `w-full rounded-lg border px-4 py-2.5 text-sm bg-white dark:bg-slate-950 text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-slate-500 outline-none transition-all duration-200 ${hasError
        ? "border-red-500 focus:ring-2 focus:ring-red-200"
        : "border-gray-200 dark:border-slate-700 focus:border-[#6C63FF] focus:ring-2 focus:ring-[#6C63FF]/20"
    }`;

const ContactInformationCard = () => {
    const {
        register,
        formState: { errors }
    } = useFormContext<CompanyInformation>();

    return (
        <div className="rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-sm">

            {/* Card Header */}
            <div className="border-b border-gray-200 dark:border-slate-700 px-4 py-3">
                <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-500/10">
                        <Phone className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                    </div>
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-slate-100">
                        Contact Information
                    </h2>
                </div>
            </div>

            {/* Card Body */}
            <div className="p-6">
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

                    {/* Official Email */}
                    <div>
                        <label htmlFor="email" className="block text-sm font-semibold text-gray-700 dark:text-slate-300 mb-2">
                            Official Email <span className="text-red-500">*</span>
                        </label>
                        <input
                            id="email"
                            {...register("email", {
                                required: "Official email is required.",
                                pattern: {
                                    value: /^\S+@\S+\.\S+$/,
                                    message: "Enter a valid email address."
                                }
                            })}
                            type="email"
                            placeholder="info@company.com"
                            className={inputClass(!!errors.email)}
                        />
                        {errors.email && (
                            <p className="mt-1 text-sm text-red-500">{errors.email.message}</p>
                        )}
                    </div>

                    {/* HR Email */}
                    <div>
                        <label htmlFor="hrEmail" className="block text-sm font-semibold text-gray-700 dark:text-slate-300 mb-2">
                            HR Email
                        </label>
                        <input
                            id="hrEmail"
                            {...register("hrEmail", {
                                pattern: {
                                    value: /^\S+@\S+\.\S+$/,
                                    message: "Enter a valid email address."
                                }
                            })}
                            type="email"
                            placeholder="hr@company.com"
                            className={inputClass(!!errors.hrEmail)}
                        />
                        {errors.hrEmail && (
                            <p className="mt-1 text-sm text-red-500">{errors.hrEmail.message}</p>
                        )}
                    </div>

                    {/* Phone Number */}
                    <div>
                        <label htmlFor="phoneNumber" className="block text-sm font-semibold text-gray-700 dark:text-slate-300 mb-2">
                            Phone Number
                        </label>
                        <input
                            id="phoneNumber"
                            {...register("phoneNumber")}
                            type="tel"
                            placeholder="98765 43210"
                            className={inputClass(!!errors.phoneNumber)}
                        />
                    </div>

                    {/* Website */}
                    <div>
                        <label htmlFor="website" className="block text-sm font-semibold text-gray-700 dark:text-slate-300 mb-2">
                            Website
                        </label>
                        <input
                            id="website"
                            {...register("website")}
                            type="text"
                            placeholder="www.company.com"
                            className={inputClass(!!errors.website)}
                        />
                    </div>

                </div>
            </div>
        </div>
    );
};

export default ContactInformationCard;
