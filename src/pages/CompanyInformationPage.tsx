import { useEffect, useState } from "react";
import CompanyProfileCard from "../components/Company/CompanyProfileCard";
import RegistrationDetailsCard from "../components/Company/RegistrationDetailsCard";
import ContactInformationCard from "../components/Company/ContactInformationCard";
import AddressCard from "../components/Company/AddressCard";
import BusinessSettingsCard from "../components/Company/BusinessSettingsCard";
import CompanyDescriptionCard from "../components/Company/CompanyDescriptionCard";
import SecuritySettingsCard from "../components/Company/SecuritySettingsCard";
import { FormProvider, useForm } from "react-hook-form";
import { type CompanyInformation } from "../models/CompanyInformation";
import companyInformationService from "../services/companyInformationService";
import Loader from "../components/common/Loader";
import { Button, PageHeader } from "../components/ui";

const emptyValues: CompanyInformation = {
    logo: null,
    logoUrl: null,
    companyName: "",
    legalCompanyName: "",
    companyType: "",
    industry: "",
    yearEstablished: null,
    gstNumber: "",
    panNumber: "",
    tanNumber: "",
    cinNumber: "",
    registrationNumber: "",
    email: "",
    hrEmail: "",
    phoneNumber: "",
    website: "",
    addressLine1: "",
    addressLine2: "",
    country: "",
    state: "",
    city: "",
    pincode: "",
    currency: "",
    timeZone: "",
    financialYearStart: "",
    financialYearEnd: "",
    workingDays: [],
    officeStartTime: "",
    officeEndTime: "",
    description: "",
    twoFactorMandatory: false
};

const CompanyInformationPage = () => {
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [loadError, setLoadError] = useState("");
    const [saveError, setSaveError] = useState("");
    const [saveSuccess, setSaveSuccess] = useState(false);

    const methods = useForm<CompanyInformation>({
        defaultValues: emptyValues
    });

    const { reset, handleSubmit, getValues } = methods;

    const loadCompanyInformation = async () => {
        setLoading(true);
        setLoadError("");

        try {
            const response = await companyInformationService.getCompanyInformation();

            if (response.success) {
                const data = response.data;

                reset({
                    logo: null,
                    logoUrl: data.logoUrl ?? null,
                    companyName: data.companyName ?? "",
                    legalCompanyName: data.legalCompanyName ?? "",
                    companyType: data.companyType ?? "",
                    industry: data.industry ?? "",
                    yearEstablished: data.yearEstablished ?? null,
                    gstNumber: data.gstNumber ?? "",
                    panNumber: data.panNumber ?? "",
                    tanNumber: data.tanNumber ?? "",
                    cinNumber: data.cinNumber ?? "",
                    registrationNumber: data.registrationNumber ?? "",
                    email: data.email ?? "",
                    hrEmail: data.hrEmail ?? "",
                    phoneNumber: data.phoneNumber ?? "",
                    website: data.website ?? "",
                    addressLine1: data.addressLine1 ?? "",
                    addressLine2: data.addressLine2 ?? "",
                    country: data.country ?? "",
                    state: data.state ?? "",
                    city: data.city ?? "",
                    pincode: data.pincode ?? "",
                    currency: data.currency ?? "",
                    timeZone: data.timeZone ?? "",
                    financialYearStart: data.financialYearStart ?? "",
                    financialYearEnd: data.financialYearEnd ?? "",
                    workingDays: data.workingDays ?? [],
                    officeStartTime: data.officeStartTime ?? "",
                    officeEndTime: data.officeEndTime ?? "",
                    description: data.description ?? "",
                    twoFactorMandatory: data.twoFactorMandatory ?? false
                });
            } else {
                setLoadError(response.message || "Unable to load company information.");
            }
        } catch (error: any) {
            console.error(error);
            setLoadError(error?.response?.data?.message || "Unable to load company information.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadCompanyInformation();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const onSubmit = async (data: CompanyInformation) => {
        setSaving(true);
        setSaveError("");
        setSaveSuccess(false);

        try {
            const { logo, logoUrl, ...payload } = data;

            const response = await companyInformationService.updateCompanyInformation(payload);

            if (!response.success) {
                setSaveError(response.message || "Unable to save company information.");
                return;
            }

            if (logo) {
                const logoResponse = await companyInformationService.uploadCompanyLogo(logo);

                if (!logoResponse.success) {
                    setSaveError(logoResponse.message || "Unable to upload company logo.");
                    return;
                }
            }

            setSaveSuccess(true);
            await loadCompanyInformation();
        } catch (error: any) {
            console.error(error);
            setSaveError(error?.response?.data?.message || "Unable to save company information.");
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="flex min-h-[300px] items-center justify-center">
                <Loader />
            </div>
        );
    }

    return (
        <FormProvider {...methods}>

            <form onSubmit={handleSubmit(onSubmit)}>
                <div className="space-y-6">

                    <PageHeader
                        title="Company Information"
                        description="Manage your organization's profile and business information."
                        actions={
                            <>
                                <Button
                                    type="button"
                                    variant="secondary"
                                    onClick={() => reset(getValues())}
                                    disabled={saving}
                                >
                                    Cancel
                                </Button>
                                <Button type="submit" variant="primary" isLoading={saving}>
                                    {saving ? "Saving..." : "Save Changes"}
                                </Button>
                            </>
                        }
                    />

                    {loadError && (
                        <div className="rounded-xl border border-rose-200 dark:border-rose-500/30 bg-rose-50 dark:bg-rose-500/10 px-4 py-3 text-sm text-rose-600 dark:text-rose-400">
                            {loadError}
                        </div>
                    )}

                    {saveError && (
                        <div className="rounded-xl border border-rose-200 dark:border-rose-500/30 bg-rose-50 dark:bg-rose-500/10 px-4 py-3 text-sm text-rose-600 dark:text-rose-400">
                            {saveError}
                        </div>
                    )}

                    {saveSuccess && (
                        <div className="rounded-xl border border-emerald-200 dark:border-emerald-500/30 bg-emerald-50 dark:bg-emerald-500/10 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-400">
                            Company information saved successfully.
                        </div>
                    )}

                    <CompanyProfileCard />
                    <RegistrationDetailsCard />
                    <ContactInformationCard />
                    <AddressCard />
                    <BusinessSettingsCard />
                    <CompanyDescriptionCard />
                    { <SecuritySettingsCard /> }
                </div>
            </form>

        </FormProvider>
    );

};

export default CompanyInformationPage;
