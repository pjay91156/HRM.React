import { FileText } from "lucide-react";
import { useFormContext } from "react-hook-form";
import { type CompanyInformation } from "../../models/CompanyInformation";
import { Card, FormField, Textarea } from "../ui";

const CompanyDescriptionCard = () => {
    const { register } = useFormContext<CompanyInformation>();

    return (
        <Card
            title={
                <span className="flex items-center gap-2">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-100 dark:bg-violet-500/10">
                        <FileText className="h-4 w-4 text-violet-600 dark:text-violet-400" />
                    </span>
                    Company Description
                </span>
            }
        >
            <FormField label="Description" htmlFor="description">
                <Textarea
                    id="description"
                    rows={4}
                    {...register("description")}
                    placeholder="Briefly describe your company, its mission, and what it does..."
                />
            </FormField>
        </Card>
    );
};

export default CompanyDescriptionCard;
