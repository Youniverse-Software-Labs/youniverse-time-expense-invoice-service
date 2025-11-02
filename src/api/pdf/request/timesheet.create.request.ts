import { type Static, Type } from '@sinclair/typebox';
import { DocumentType } from '#app/modules/document/document.enum.js';

const Customer = Type.Object({
    id: Type.Number(),
    customerNumber: Type.String(),
    name: Type.String(),
    address: Type.Object({
        street: Type.String(),
        zipCode: Type.String(),
        city: Type.String(),
        country: Type.String(),
    }),
    mail: Type.Optional(Type.String()),
    phone: Type.Optional(Type.String()),
    contactPerson: Type.String(),
});

export type TimeSheetTable = Static<typeof Table>;

const Table = Type.Object({
    details_sheets: Type.Array(Type.Object({
        id: Type.Number(),
        employee_name: Type.String(),
        headers: Type.Array(Type.String()),
        rows: Type.Array(Type.Object({
            project_member_day_time_expense_id: Type.Number(),
            rows: Type.Array(Type.String())
        }))
    }))
});

export const TimesheetCreateRequest = Type.Object({
    customer: Customer,
    subProject: Type.Number(),
    timeExpenses: Type.Optional(Type.Any()),
    document_type: Type.Literal(DocumentType.timesheet),
    include_total: Type.Boolean(),
    include_taxes: Type.Boolean(),
    include_subtotal: Type.Boolean(),
    hourly_rate: Type.Number(),
    services: Type.Array(Type.Any()),
    document_name: Type.String(),
    details: Type.Object({
        performance_period_start: Type.Optional(Type.String()),
        performance_period_end: Type.Optional(Type.String()),
        company_contact_person: Type.String(),
        suppress_rows_with_zero_hours: Type.Optional(Type.Boolean()),
        hide_employee_names: Type.Optional(Type.Boolean()),
        hide_project_name: Type.Optional(Type.Boolean()),
        type: Type.Literal(DocumentType.timesheet),
        introduction: Type.Optional(Type.String()),
        closing: Type.Optional(Type.String()),
        greetings: Type.Optional(Type.String()),
        title: Type.Optional(Type.String()),
        startDate: Type.Optional(Type.String()),
        hourlyRate: Type.Optional(Type.Number()),
        offer_id: Type.Optional(Type.String()),
        customClosingBlock: Type.Optional(Type.String()),
    }),
    table: Table,
    url: Type.Optional(Type.String({ format: 'uri' })),
    file_name: Type.Optional(Type.String()),
});
export type TimesheetCreateRequest = Static<typeof TimesheetCreateRequest>;
