import { FileBadge2 } from "lucide-react";
import { useFormContext } from "react-hook-form";
import { type CompanyInformation } from "../../models/CompanyInformation";
import { Card, FormField, Input } from "../ui";

const RegistrationDetailsCard = () => {
    const { register } = useFormContext<CompanyInformation>();

    return (
        <Card
            title={
                <span className="flex items-center gap-2">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100 dark:bg-emerald-500/10">
                        <FileBadge2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                    </span>
                    Registration Details
                </span>
            }
            description="Enter your company's statutory and registration information."
        >
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

                {/* GST Number */}
                <FormField label="GST Number" htmlFor="gstNumber">
                    <Input id="gstNumber" {...register("gstNumber")} type="text" placeholder="e.g. 24ABCDE1234F1Z5" />
                </FormField>

                {/* PAN Number */}
                <FormField label="PAN Number" htmlFor="panNumber">
                    <Input id="panNumber" {...register("panNumber")} type="text" placeholder="e.g. ABCDE1234F" />
                </FormField>

                {/* TAN Number */}
                <FormField label="TAN Number" htmlFor="tanNumber">
                    <Input id="tanNumber" {...register("tanNumber")} type="text" placeholder="e.g. AHMD12345B" />
                </FormField>

                {/* CIN Number */}
                <FormField label="CIN Number" htmlFor="cinNumber">
                    <Input id="cinNumber" {...register("cinNumber")} type="text" placeholder="e.g. U72900GJ2025PTC123456" />
                </FormField>

                {/* Registration Number */}
                <FormField label="Registration Number" htmlFor="registrationNumber" className="md:col-span-2">
                    <Input id="registrationNumber" {...register("registrationNumber")} type="text" placeholder="Enter registration number" />
                </FormField>

            </div>
        </Card>
    );
};

export default RegistrationDetailsCard;
