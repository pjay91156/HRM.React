export interface CompanyInformation {

    logo: File | null;

    logoUrl?: string | null;

    companyName: string;

    legalCompanyName: string;

    companyType: string;

    industry: string;

    yearEstablished: number | null;

    gstNumber: string;

    panNumber: string;

    tanNumber: string;

    cinNumber: string;

    registrationNumber: string;

    email: string;

    hrEmail: string;

    phoneNumber: string;

    website: string;

    addressLine1: string;

    addressLine2: string;

    country: string;

    state: string;

    city: string;

    pincode: string;

    currency: string;

    timeZone: string;

    financialYearStart: string;

    financialYearEnd: string;

    workingDays: string[];

    officeStartTime: string;

    officeEndTime: string;

    description: string;

    twoFactorMandatory: boolean;

}

export interface CompanyInformationResponse extends Omit<CompanyInformation, "logo"> {
    id: string;
}
