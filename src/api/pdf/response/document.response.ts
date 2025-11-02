import { DocumentDao } from '#app/modules/document/document.dao.js';
import { Static, Type } from '@sinclair/typebox';
import { Value } from '@sinclair/typebox/value';

export const DocumentResponse = Type.Object({
    id: Type.Optional(Type.Number()),
    created_at: Type.Optional(Type.String({ format: 'date-time', default: null })),
    document_name: Type.Optional(Type.String()),
    url: Type.Optional(Type.String()),
    document_type: Type.Optional(Type.String()),
    name: Type.Optional(Type.String()),
    creator: Type.Optional(Type.String()),
    title: Type.Optional(Type.String()),
    hours: Type.Optional(Type.String()),
    cash: Type.Optional(Type.String()),
});
export type DocumentResponse = Static<typeof DocumentResponse>;

export const toDocumentResponse = (document: DocumentDao) =>
    Value.Convert(DocumentResponse, {
        id: document.id,
        created_at: document.createdAt,
        document_name: document.documentName,
        url: document.request.url,
        document_type: document.request.details.type,
        name: document.request.customer.name,
        creator: document.request.details.company_contact_person,
        title: document.request.details.document_id,
        hours: document.request.details.totalHoursBilled,
        cash: document.request.details.totalCash,
    }) as DocumentResponse;
