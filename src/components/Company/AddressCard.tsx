import { MapPin } from "lucide-react";
import { useFormContext } from "react-hook-form";
import { type CompanyInformation } from "../../models/CompanyInformation";
import { Card, FormField, Input } from "../ui";

const AddressCard = () => {
    const { register } = useFormContext<CompanyInformation>();

    return (
        <Card
            title={
                <span className="flex items-center gap-2">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-100 dark:bg-primary-500/10">
                        <MapPin className="h-4 w-4 text-primary-600 dark:text-primary-400" />
                    </span>
                    Address
                </span>
            }
        >
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

                {/* Address Line 1 */}
                <FormField label="Address Line 1" htmlFor="addressLine1">
                    <Input id="addressLine1" {...register("addressLine1")} type="text" placeholder="Unit No, Floor, Building" />
                </FormField>

                {/* Address Line 2 */}
                <FormField label="Address Line 2" htmlFor="addressLine2">
                    <Input id="addressLine2" {...register("addressLine2")} type="text" placeholder="Business Park, Road" />
                </FormField>

                {/* Country */}
                <FormField label="Country" htmlFor="country">
                    <Input id="country" {...register("country")} type="text" placeholder="India" />
                </FormField>

                {/* State */}
                <FormField label="State" htmlFor="state">
                    <Input id="state" {...register("state")} type="text" placeholder="Maharashtra" />
                </FormField>

                {/* City */}
                <FormField label="City" htmlFor="city">
                    <Input id="city" {...register("city")} type="text" placeholder="Mumbai" />
                </FormField>

                {/* Pincode */}
                <FormField label="Pincode" htmlFor="pincode">
                    <Input id="pincode" {...register("pincode")} type="text" placeholder="400001" />
                </FormField>

            </div>
        </Card>
    );
};

export default AddressCard;
