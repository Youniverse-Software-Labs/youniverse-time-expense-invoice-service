import { type Static, Type } from '@sinclair/typebox';
import { DocumentType } from '#app/modules/document/document.enum.js';

const Address = Type.Object({
    street: Type.String(),
    city: Type.String(),
    zipCode: Type.String(),
    country: Type.String(),
});

const Customer = Type.Object({
    id: Type.Optional(Type.Number()),
    name: Type.String(),
    customerNumber: Type.String(),
    address: Address,
    mail: Type.String(),
    phone: Type.String(),
    contactPerson: Type.String(),
});

const ContactPerson = Type.Object({
    id: Type.Number(),
    firstName: Type.String(),
    lastName: Type.String(),
    position: Type.Optional(Type.String()),
    startDate: Type.Optional(Type.String()),
    totalHours: Type.Optional(Type.Number()),
    archived: Type.Optional(Type.Boolean()),
    daysLogged: Type.Optional(Type.Number()),
    dailyMinutesToWork: Type.Optional(Type.Union([Type.Number(), Type.String(), Type.Null()])),
    dailyHoursToWork: Type.Optional(Type.String()),
});

const Paragraph = Type.Object({
    text: Type.Optional(Type.String()),
    style: Type.Optional(Type.String()),
    moveDown: Type.Optional(Type.Number()),
});

const Letter = Type.Object({
    paragraphs: Type.Array(Paragraph),
});

const Details = Type.Object({
    performance_period_start: Type.String(),
    performance_period_end: Type.String(),
    company_contact_person: Type.String(),
    document_id: Type.Optional(Type.Union([Type.String(), Type.Number()])),
    recipient: Type.Optional(Type.String()),
    document_name: Type.String(),
    due_days: Type.Number(),
    letter: Type.Optional(Letter),
    type: Type.Literal(DocumentType.invoice),
    taxRate: Type.Optional(Type.Union([Type.String(), Type.Number()])),
    taxLabel: Type.Optional(Type.String()),
    service_description: Type.Optional(Type.String()),
    totalHoursBilled: Type.Optional(Type.Union([Type.String(), Type.Number()])),
    totalCash: Type.Optional(Type.Union([Type.String(), Type.Number()])),
    taxes: Type.Optional(Type.Union([Type.String(), Type.Number()])),
    introduction: Type.Optional(Type.String()),
    closing: Type.Optional(Type.String()),
    greetings: Type.Optional(Type.String()),
    title: Type.Optional(Type.String()),
    startDate: Type.Optional(Type.String()),
    hourlyRate: Type.Optional(Type.Number()),
    offer_id: Type.Optional(Type.String()),
    customClosingBlock: Type.Optional(Type.String()),
});

const TableRow = Type.Array(Type.Union([Type.String(), Type.Number()]));

const Table = Type.Object({
    rows: Type.Array(TableRow),
});

export const InvoiceCreateRequest = Type.Object({
    document_name: Type.String(),
    document_type: Type.Literal(DocumentType.invoice),
    dont_attach_timestamp_to_name: Type.Optional(Type.Boolean({ default: false })),
    customer: Customer,
    contact_person: Type.Optional(ContactPerson),
    details: Details,
    table: Table,
    url: Type.Optional(Type.String()),
    file_name: Type.Optional(Type.String()),
});

export type InvoiceCreateRequest = Static<typeof InvoiceCreateRequest>;
