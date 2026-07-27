import { MapPin } from "lucide-react";
import { useFormContext } from "react-hook-form";
import { type CompanyInformation } from "../../models/CompanyInformation";

const inputClass =
    "w-full rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-4 py-2.5 text-sm text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-slate-500 focus:border-[#6C63FF] focus:ring-2 focus:ring-[#6C63FF]/20 focus:outline-none transition-all duration-200";

const AddressCard = () => {
    const { register } = useFormContext<CompanyInformation>();

    return (
        <div className="rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-sm">

            {/* Card Header */}
            <div className="border-b border-gray-200 dark:border-slate-700 px-4 py-3">
                <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-100 dark:bg-indigo-500/10">
                        <MapPin className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                    </div>
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-slate-100">
                        Address
                    </h2>
                </div>
            </div>

            {/* Card Body */}
            <div className="p-6">
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

                    {/* Address Line 1 */}
                    <div>
                        <label htmlFor="addressLine1" className="block text-sm font-semibold text-gray-700 dark:text-slate-300 mb-2">
                            Address Line 1
                        </label>
                        <input
                            id="addressLine1"
                            {...register("addressLine1")}
                            type="text"
                            placeholder="Unit No, Floor, Building"
                            className={inputClass}
                        />
                    </div>

                    {/* Address Line 2 */}
                    <div>
                        <label htmlFor="addressLine2" className="block text-sm font-semibold text-gray-700 dark:text-slate-300 mb-2">
                            Address Line 2
                        </label>
                        <input
                            id="addressLine2"
                            {...register("addressLine2")}
                            type="text"
                            placeholder="Business Park, Road"
                            className={inputClass}
                        />
                    </div>

                    {/* Country */}
                    <div>
                        <label htmlFor="country" className="block text-sm font-semibold text-gray-700 dark:text-slate-300 mb-2">
                            Country
                        </label>
                        <input
                            id="country"
                            {...register("country")}
                            type="text"
                            placeholder="India"
                            className={inputClass}
                        />
                    </div>

                    {/* State */}
                    <div>
                        <label htmlFor="state" className="block text-sm font-semibold text-gray-700 dark:text-slate-300 mb-2">
                            State
                        </label>
                        <input
                            id="state"
                            {...register("state")}
                            type="text"
                            placeholder="Maharashtra"
                            className={inputClass}
                        />
                    </div>

                    {/* City */}
                    <div>
                        <label htmlFor="city" className="block text-sm font-semibold text-gray-700 dark:text-slate-300 mb-2">
                            City
                        </label>
                        <input
                            id="city"
                            {...register("city")}
                            type="text"
                            placeholder="Mumbai"
                            className={inputClass}
                        />
                    </div>

                    {/* Pincode */}
                    <div>
                        <label htmlFor="pincode" className="block text-sm font-semibold text-gray-700 dark:text-slate-300 mb-2">
                            Pincode
                        </label>
                        <input
                            id="pincode"
                            {...register("pincode")}
                            type="text"
                            placeholder="400001"
                            className={inputClass}
                        />
                    </div>

                </div>
            </div>
        </div>
    );
};

export default AddressCard;
