import { type Static, Type } from '@sinclair/typebox';
import { DocumentType } from '#app/modules/document/document.enum.js';

const ContactPerson = Type.Object({
    id: Type.Number(),
    firstName: Type.String(),
    lastName: Type.String(),
    position: Type.String(),
    startDate: Type.String(),
    totalHours: Type.Number(),
});

const Customer = Type.Object({
    id: Type.Number(),
    customerNumber: Type.String(),
    name: Type.String(),
    address: Type.Object({
        street: Type.String(),
        postalCode: Type.String(),
        city: Type.String(),
    }),
    email: Type.Optional(Type.String()),
    phone: Type.Optional(Type.String()),
    contactPerson: Type.String(),
});

const TimeExpenseRow = Type.Object({
    date: Type.Optional(Type.String({ format: 'date-time', default: null })),
    hours: Type.Number(),
});

const TimeExpenses = Type.Object({
    id: Type.Number(),
    employee_name: Type.String(),
    rows: Type.Array(TimeExpenseRow),
});

const TableRow = Type.Array(Type.Union([Type.String(), Type.Number()]));

const Table = Type.Object({
    rows: Type.Optional(Type.Array(TableRow)),
    employees: Type.Array(Type.String()),
    dates: Type.Array(Type.Optional(Type.String({ format: 'date-time', default: null }))),
    hours: Type.Array(Type.Number()),
});

export const LetterCreateRequest = Type.Object({
    contact_person: ContactPerson,
    customer: Customer,
    subProject: Type.Number(),
    timeExpenses: Type.Optional(Type.Array(TimeExpenses)),
    performance_period_start: Type.Optional(Type.String({ format: 'date-time', default: null })),
    performance_period_end: Type.Optional(Type.String({ format: 'date-time', default: null })),
    document_type: Type.Literal(DocumentType.letter),
    include_total: Type.Boolean(),
    include_taxes: Type.Boolean(),
    include_subtotal: Type.Boolean(),
    hourly_rate: Type.Number(),
    services: Type.Array(Type.Any()),
    document_name: Type.String(),
    details: Type.Object({
        suppress_rows_with_zero_hours: Type.Boolean(),
        hide_employee_names: Type.Boolean(),
        hide_project_name: Type.Boolean(),
        type: Type.Literal(DocumentType.letter),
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
export type LetterCreateRequest = Static<typeof LetterCreateRequest>;
