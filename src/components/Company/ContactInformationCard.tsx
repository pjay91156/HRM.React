import { Phone } from "lucide-react";
import { useFormContext } from "react-hook-form";
import { type CompanyInformation } from "../../models/CompanyInformation";
import { Card, FormField, Input } from "../ui";

const ContactInformationCard = () => {
    const {
        register,
        formState: { errors }
    } = useFormContext<CompanyInformation>();

    return (
        <Card
            title={
                <span className="flex items-center gap-2">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-500/10">
                        <Phone className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                    </span>
                    Contact Information
                </span>
            }
        >
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

                {/* Official Email */}
                <FormField label="Official Email" htmlFor="email" required error={errors.email?.message}>
                    <Input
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
                        error={!!errors.email}
                    />
                </FormField>

                {/* HR Email */}
                <FormField label="HR Email" htmlFor="hrEmail" error={errors.hrEmail?.message}>
                    <Input
                        id="hrEmail"
                        {...register("hrEmail", {
                            pattern: {
                                value: /^\S+@\S+\.\S+$/,
                                message: "Enter a valid email address."
                            }
                        })}
                        type="email"
                        placeholder="hr@company.com"
                        error={!!errors.hrEmail}
                    />
                </FormField>

                {/* Phone Number */}
                <FormField label="Phone Number" htmlFor="phoneNumber">
                    <Input
                        id="phoneNumber"
                        {...register("phoneNumber")}
                        type="tel"
                        placeholder="98765 43210"
                        error={!!errors.phoneNumber}
                    />
                </FormField>

                {/* Website */}
                <FormField label="Website" htmlFor="website">
                    <Input
                        id="website"
                        {...register("website")}
                        type="text"
                        placeholder="www.company.com"
                        error={!!errors.website}
                    />
                </FormField>

            </div>
        </Card>
    );
};

export default ContactInformationCard;
