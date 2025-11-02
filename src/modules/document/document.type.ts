import { DocumentType } from './document.enum.js';

export type TCustomer = {
    id?: number;
    name: string;
    customerNumber: string;
    address: {
        street: string;
        city: string;
        zipCode?: string;
        country?: string;
    };
    phone?: string;
    mail?: string;
    contactPerson: string;
    customerSince?: string;
};

export type TContactPerson = {
    id: number;
    firstName: string;
    lastName: string;
    position?: string;
    startDate?: string;
    totalHours?: number;
    archived?: boolean;
    daysLogged?: number;
    dailyMinutesToWork?: number | string | null;
    dailyHoursToWork?: string | null;
};

export type TLetterParagraph = {
    text?: string;
    style?: string;
    moveDown?: number;
};

export type TLetter = {
    paragraphs: Array<TLetterParagraph>;
};

export type TTableRow = Array<string | number>;

export type TTable = {
    rows?: Array<TTableRow>;
    employees?: Array<string>;
    dates?: Array<string | null>;
    hours?: Array<number>;
};

export type TTimeExpense = {
    id: number;
    employee_name: string;
    rows: Array<{
        date?: string | null;
        hours: number;
    }>;
};

export type TService =
    | {
          service_name?: string;
          service_amount?: number;
      }
    | unknown;

export type TDetails = {
    performance_period_start?: string;
    performance_period_end?: string;
    company_contact_person?: string;
    document_id?: string | number;
    recipient?: string;
    due_days?: number;
    letter?: TLetter;
    type: DocumentType;
    taxRate?: string | number;
    taxLabel?: string;
    service_description?: string;
    totalHoursBilled?: string | number;
    totalCash?: string | number;
    taxes?: string | number;
    suppressSumRow?: boolean;
    suppressTotalRow?: boolean;
    suppressTaxesRow?: boolean;
    hide_employee_names?: boolean;
    hide_project_name?: boolean;
    offerDate?: string;
    introduction?: string;
    closing?: string;
    greetings?: string;
    title?: string;
    startDate?: string;
    hourlyRate?: number;
    offer_id?: string;
    customClosingBlock?: string;
};

export type TRequest = {
    document_name: string;
    document_type: DocumentType;
    url?: string;
    file_name?: string;
    customer: TCustomer;
    contact_person?: TContactPerson;
    details: TDetails;
    table: any;
    subProject?: number | string;
    timeExpenses?: Array<TTimeExpense>;
    performance_period_start?: string;
    performance_period_end?: string;
    include_total?: boolean;
    include_taxes?: boolean;
    include_subtotal?: boolean;
    hourly_rate?: number;
    services?: Array<TService>;
    dont_attach_timestamp_to_name?: boolean;
    suppress_rows_with_zero_hours?: boolean;
};
