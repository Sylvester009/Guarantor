export interface DealExtraction {
    client: string;
    serviceProvider: string;
    projectTitle: string;
    projectDescription: string;

    budget: string;

    currency: string;

    timeline: string;

    deliverables: string[];

    clientResponsibilities: string[];

    providerResponsibilities: string[];

    paymentTerms: string;

    revisionPolicy: string;

    additionalTerms: string[];

    missingInformation: string[];
}