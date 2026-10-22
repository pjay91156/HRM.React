import { useEffect, useRef, useState } from "react";
import { Building2, Upload, Trash2 } from "lucide-react";
import { useFormContext } from "react-hook-form";
import { type CompanyInformation } from "../../models/CompanyInformation";
import { getMediaUrl } from "../../utils/media";
import { Button, Card, FormField, Input, Select } from "../ui";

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
        <Card
            title={
                <span className="flex items-center gap-2">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-500/10">
                        <Building2 className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                    </span>
                    General Information
                </span>
            }
        >
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-4">

                {/* Company Logo */}
                <div className="lg:col-span-1">

                    <div className="rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-5">

                        <div className="flex flex-col items-center">

                            <div className="flex h-40 w-40 items-center justify-center overflow-hidden rounded-xl bg-blue-50 dark:bg-blue-500/10 border border-slate-200 dark:border-slate-700">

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

                            <Button
                                type="button"
                                variant="primary"
                                className="mt-5"
                                leftIcon={<Upload className="h-4 w-4" />}
                                onClick={() => fileInputRef.current?.click()}
                            >
                                Upload Logo
                            </Button>
                            {selectedFile && (
                                <Button
                                    type="button"
                                    variant="secondary"
                                    size="sm"
                                    className="mt-3 text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10"
                                    leftIcon={<Trash2 className="h-4 w-4" />}
                                    onClick={removeLogo}
                                >
                                    Remove Logo
                                </Button>
                            )}
                            <input
                                ref={fileInputRef}
                                type="file"
                                className="hidden"
                                accept=".png,.jpg,.jpeg,.svg"
                                onChange={handleLogoUpload}
                            />

                            <p className="mt-3 text-center text-xs text-slate-400 dark:text-slate-500">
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
                        <FormField label="Company Name" htmlFor="companyName" required error={errors.companyName?.message}>
                            <Input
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
                                error={!!errors.companyName}
                            />
                        </FormField>

                        {/* Legal Company Name */}
                        <FormField label="Legal Company Name" htmlFor="legalCompanyName" required error={errors.legalCompanyName?.message}>
                            <Input
                                id="legalCompanyName"
                                {...register("legalCompanyName", {
                                    required: "Legal company name is required."
                                })}
                                type="text"
                                placeholder="e.g. ABC Technologies Private Limited"
                                error={!!errors.legalCompanyName}
                            />
                        </FormField>

                        {/* Company Type */}
                        <FormField label="Company Type" htmlFor="companyType" required error={errors.companyType?.message}>
                            <Select
                                id="companyType"
                                {...register("companyType", {
                                    validate: (value) => {

                                        if (!value)
                                            return "Company type is required.";

                                        return true;
                                    }
                                })}
                                error={!!errors.companyType}
                            >
                                <option value="">Select Company Type</option>

                                <option value="Private Limited">Private Limited</option>
                                <option value="Public Limited">Public Limited</option>
                                <option value="Partnership">Partnership</option>
                                <option value="LLP">LLP</option>
                                <option value="Proprietorship">Proprietorship</option>
                                <option value="Government">Government</option>
                                <option value="NGO">NGO</option>

                            </Select>
                        </FormField>

                        {/* Industry */}
                        <FormField label="Industry" htmlFor="industry" required error={errors.industry?.message}>
                            <Select
                                id="industry"
                                {...register("industry", {
                                    required: "Industry is required."
                                })}
                                error={!!errors.industry}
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
                            </Select>
                        </FormField>

                        {/* Year Established */}
                        <FormField label="Year Established" htmlFor="yearEstablished" error={errors.yearEstablished?.message}>
                            <Input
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
                                error={!!errors.yearEstablished}
                            />
                        </FormField>

                    </div>

                </div>

            </div>
        </Card>
    );
};

export default CompanyProfileCard;
