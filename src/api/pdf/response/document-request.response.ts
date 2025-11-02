import { StorageType } from '#app/modules/document/document.enum.js';
import { Static, Type } from '@sinclair/typebox';

export const DocumentRequestResponse = Type.Object({
    url: Type.String(),
    storageKey: Type.String(),
    storageType: Type.Union(Object.keys(StorageType).map(key => Type.Literal(key))),
    createdAt: Type.String({ format: 'date-time', default: null }),
    documentName: Type.String(),
});
export type DocumentRequestResponse = Static<typeof DocumentRequestResponse>;
