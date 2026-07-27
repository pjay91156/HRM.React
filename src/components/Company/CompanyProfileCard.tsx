import { useEffect, useRef, useState } from "react";
import { Building2, Upload, Trash2, ChevronDown } from "lucide-react";
import { useFormContext } from "react-hook-form";
import { type CompanyInformation } from "../../models/CompanyInformation";
import { getMediaUrl } from "../../utils/media";

const inputClass = (hasError?: boolean) =>
    `w-full rounded-lg border px-4 py-2.5 text-sm bg-white dark:bg-slate-950 text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-slate-500 outline-none transition-all duration-200 ${hasError
        ? "border-red-500 focus:ring-2 focus:ring-red-200"
        : "border-gray-200 dark:border-slate-700 focus:border-[#6C63FF] focus:ring-2 focus:ring-[#6C63FF]/20"
    }`;

const selectClass =
    "w-full rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-950 pl-3 pr-4 py-2.5 text-sm text-gray-900 dark:text-white focus:border-[#6C63FF] focus:ring-2 focus:ring-[#6C63FF]/20 focus:outline-none transition-all duration-200 appearance-none";

const CompanyProfileCard = () => {
    const [selectedFile, setSelectedFile] = useState<File | null>(null);

    const fileInputRef = useRef<HTMLInputElement>(null);

    const {
        register,
        watch,
        setValue,
        formState: { errors }
    } = useFormContext<CompanyInformation>();

    const existingLogoUrl = watch("logoUrl");

    const [previewSrc, setPreviewSrc] = useState<string | null>(null);

    useEffect(() => {
        if (selectedFile) {
            const objectUrl = URL.createObjectURL(selectedFile);
            setPreviewSrc(objectUrl);
            return () => URL.revokeObjectURL(objectUrl);
        }

        setPreviewSrc(getMediaUrl(existingLogoUrl));
    }, [selectedFile, existingLogoUrl]);

    const handleLogoUpload = (
        event: React.ChangeEvent<HTMLInputElement>
    ) => {

        const file = event.target.files?.[0];

        if (!file)
            return;

        const allowedTypes = [
            "image/png",
            "image/jpeg",
            "image/jpg",
            "image/svg+xml"
        ];

        if (!allowedTypes.includes(file.type)) {
            alert("Only PNG, JPG and SVG images are allowed.");
            return;
        }

        if (file.size > 2 * 1024 * 1024) {
            alert("Maximum file size is 2 MB.");
            return;
        }

        setSelectedFile(file);
        setValue("logo", file, { shouldDirty: true });
    };
    const removeLogo = () => {

        setSelectedFile(null);
        setValue("logo", null, { shouldDirty: true });

        if (fileInputRef.current)
            fileInputRef.current.value = "";

    };
    return (
        <div className="rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-sm">

            {/* Card Header */}
            <div className="border-b border-gray-200 dark:border-slate-700 px-4 py-3">

                <div className="flex items-center gap-3">

                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-500/10">

                        <Building2 className="h-5 w-5 text-blue-600 dark:text-blue-400" />

                    </div>

                    <h2 className="text-lg font-semibold text-gray-900 dark:text-slate-100">
                        General Information
                    </h2>

                </div>

            </div>

            {/* Card Body */}


            <div className="p-6">

                <div className="grid grid-cols-1 gap-8 lg:grid-cols-4">

                    {/* Company Logo */}

                    <div className="lg:col-span-1">



                        <div className="rounded-xl border-2 border-dashed border-gray-300 dark:border-slate-700 bg-gray-50 dark:bg-slate-950 p-5">

                            <div className="flex flex-col items-center">

                                <div className="flex h-40 w-40 items-center justify-center overflow-hidden rounded-xl bg-blue-50 dark:bg-blue-500/10 border border-gray-200 dark:border-slate-700">

                                    {previewSrc ? (

                                        <img
                                            src={previewSrc}
                                            alt="Company Logo"
                                            className="h-full w-full object-contain"
                                        />

                                    ) : (

                                        <Building2 className="h-20 w-20 text-blue-500 dark:text-blue-400" />

                                    )}

                                </div>

                                <button
                                    type="button"
                                    onClick={() => fileInputRef.current?.click()}
                                    className="mt-5 flex items-center gap-2 rounded-lg bg-[#6C63FF] hover:bg-[#5B52F5] px-4 py-2 text-sm font-medium text-white transition"
                                >
                                    <Upload className="h-4 w-4" />

                                    Upload Logo
                                </button>
                                {selectedFile && (

                                    <button
                                        type="button"
                                        onClick={removeLogo}
                                        className="mt-3 flex items-center gap-2 rounded-lg border border-red-300 dark:border-red-500/40 px-4 py-2 text-sm font-medium text-red-600 dark:text-red-400 transition hover:bg-red-50 dark:hover:bg-red-500/10"
                                    >
                                        <Trash2 className="h-4 w-4" />

                                        Remove Logo

                                    </button>

                                )}
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    className="hidden"
                                    accept=".png,.jpg,.jpeg,.svg"
                                    onChange={handleLogoUpload}
                                />

                                <p className="mt-3 text-center text-xs text-gray-500 dark:text-slate-400">
                                    PNG, JPG or SVG
                                    <br />
                                    Maximum file size 2 MB
                                </p>

                            </div>

                        </div>

                    </div>

                    {/* Company Information */}

                    <div className="lg:col-span-3">

                        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

                            {/* Company Name */}

                            <div>

                                <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-slate-300">
                                    Company Name
                                    <span className="ml-1 text-red-500">*</span>
                                </label>

                                <input
                                    id="companyName"
                                    {...register("companyName", {
                                        validate: (value) => {
                                            const trimmed = value.trim();

                                            if (!trimmed)
                                                return "Company name is required and cannot contain only spaces.";

                                            if (trimmed.length < 3)
                                                return "Company name must be at least 3 characters.";

                                            if (trimmed.length > 100)
                                                return "Company name cannot exceed 100 characters.";

                                            return true;
                                        }
                                    })}
                                    type="text"
                                    placeholder="e.g. ABC Technologies Pvt. Ltd."
                                    className={inputClass(!!errors.companyName)}
                                />

                                {errors.companyName?.message && (
                                    <p className="mt-1 text-sm text-red-500">
                                        {String(errors.companyName?.message)}
                                    </p>
                                )}

                            </div>

                            {/* Legal Company Name */}

                            <div>

                                <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-slate-300">
                                    Legal Company Name
                                    <span className="ml-1 text-red-500">*</span>
                                </label>

                                <input
                                    id="legalCompanyName"
                                    {...register("legalCompanyName", {
                                        required: "Legal company name is required."
                                    })}
                                    type="text"
                                    placeholder="e.g. ABC Technologies Private Limited"
                                    className={inputClass(!!errors.legalCompanyName)}
                                />

                                {errors.legalCompanyName?.message && (
                                    <p className="mt-1 text-sm text-red-500">
                                        {String(errors.legalCompanyName?.message)}
                                    </p>
                                )}

                            </div>

                            {/* Company Type */}
                            <div>
                                <label
                                    htmlFor="companyType"
                                    className="block text-sm font-semibold text-gray-700 dark:text-slate-300 mb-2"
                                >
                                    Company Type <span className="text-red-500">*</span>
                                </label>

                                <div className="relative">



                                    <select
                                        id="companyType"
                                        {...register("companyType", {
                                            validate: (value) => {

                                                if (!value)
                                                    return "Company type is required.";

                                                return true;
                                            }
                                        })}
                                        className={selectClass}
                                    >
                                        <option value="">Select Company Type</option>

                                        <option value="Private Limited">Private Limited</option>
                                        <option value="Public Limited">Public Limited</option>
                                        <option value="Partnership">Partnership</option>
                                        <option value="LLP">LLP</option>
                                        <option value="Proprietorship">Proprietorship</option>
                                        <option value="Government">Government</option>
                                        <option value="NGO">NGO</option>

                                    </select>
                                    <ChevronDown
                                        size={18}
                                        className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-slate-500"
                                    />
                                </div>

                                {errors.companyType && (
                                    <p className="mt-1 text-sm text-red-500">
                                        {errors.companyType.message}
                                    </p>
                                )}

                            </div>

                            {/* Industry */}

                            <div>
                                <label
                                    htmlFor="industry"
                                    className="block text-sm font-semibold text-gray-700 dark:text-slate-300 mb-2"
                                >
                                    Industry <span className="text-red-500">*</span>
                                </label>

                                <div className="relative">


                                    <select
                                        id="industry"
                                        {...register("industry", {
                                            required: "Industry is required."
                                        })}
                                        className={selectClass}
                                    >
                                        <option value="">Select Industry</option>
                                        <option value="Information Technology">Information Technology</option>
                                        <option value="Healthcare">Healthcare</option>
                                        <option value="Finance & Banking">Finance & Banking</option>
                                        <option value="Manufacturing">Manufacturing</option>
                                        <option value="Education">Education</option>
                                        <option value="Retail & E-Commerce">Retail & E-Commerce</option>
                                        <option value="Construction">Construction</option>
                                        <option value="Consulting">Consulting</option>
                                        <option value="Telecommunications">Telecommunications</option>
                                        <option value="Pharmaceuticals">Pharmaceuticals</option>
                                        <option value="Hospitality">Hospitality</option>
                                        <option value="Logistics & Supply Chain">Logistics & Supply Chain</option>
                                        <option value="Real Estate">Real Estate</option>
                                        <option value="Media & Entertainment">Media & Entertainment</option>
                                        <option value="Energy & Utilities">Energy & Utilities</option>
                                        <option value="Agriculture">Agriculture</option>
                                        <option value="Automotive">Automotive</option>
                                        <option value="Government">Government</option>
                                        <option value="Non-Profit">Non-Profit</option>
                                        <option value="Other">Other</option>
                                    </select>

                                    <ChevronDown
                                        size={18}
                                        className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-slate-500"
                                    />

                                </div>

                                {errors.industry && (
                                    <p className="mt-1 text-sm text-red-500">
                                        {errors.industry.message}
                                    </p>
                                )}
                            </div>

                            {/* Year Established */}

                            <div>

                                <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-slate-300">
                                    Year Established
                                </label>

                                <input
                                    id="yearEstablished"
                                    {...register("yearEstablished", {
                                        valueAsNumber: true,
                                        min: { value: 1900, message: "Enter a valid year." },
                                        max: { value: new Date().getFullYear(), message: "Year cannot be in the future." }
                                    })}
                                    type="number"
                                    placeholder="2024"
                                    min="1900"
                                    max={new Date().getFullYear()}
                                    className={inputClass(!!errors.yearEstablished)}
                                />

                                {errors.yearEstablished && (
                                    <p className="mt-1 text-sm text-red-500">
                                        {errors.yearEstablished.message}
                                    </p>
                                )}

                            </div>

                        </div>

                    </div>

                </div>

            </div>

        </div>
    );
};

export default CompanyProfileCard;
