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

                    {/* Header */}

                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                        <div>

                            <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                                Company Information
                            </h1>

                            <p className="text-gray-500 dark:text-slate-400 mt-1">
                                Manage your organization's profile and business information.
                            </p>

                        </div>

                        <div className="flex gap-3">

                            <button
                                type="button"
                                onClick={() => reset(getValues())}
                                disabled={saving}
                                className="inline-flex items-center gap-2 border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 px-4 py-2.5 rounded-xl text-sm font-medium transition-all disabled:opacity-60"
                            >
                                Cancel
                            </button>

                            <button type="submit"
                                disabled={saving}
                                className="inline-flex items-center justify-center gap-2 bg-[#6C63FF] hover:bg-[#5B52F5] text-white text-sm font-medium px-4 py-2.5 rounded-xl transition-colors duration-150 shadow-sm disabled:opacity-60"

                            >
                                {saving && <Loader size="sm" />}
                                {saving ? "Saving..." : "Save Changes"}
                            </button>

                        </div>

                    </div>

                    {loadError && (
                        <div className="rounded-xl border border-red-200 dark:border-red-500/30 bg-red-50 dark:bg-red-500/10 px-4 py-3 text-sm text-red-600 dark:text-red-400">
                            {loadError}
                        </div>
                    )}

                    {saveError && (
                        <div className="rounded-xl border border-red-200 dark:border-red-500/30 bg-red-50 dark:bg-red-500/10 px-4 py-3 text-sm text-red-600 dark:text-red-400">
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
                    {/* <SecuritySettingsCard /> */}
                </div>
            </form>

        </FormProvider>
    );

};

export default CompanyInformationPage;
