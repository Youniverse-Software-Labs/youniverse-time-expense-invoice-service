import { EntityManager, Table } from 'typeorm';
import { AbstractService } from '#app/shared/abstract.service.js';
import { DocumentRepository } from '#app/modules/document/document.repository.js';
import { MessageTemplateRepository } from '#app/modules/message-template/message-template.repository.js';
import { getLogger } from '#app/shared/logging/index.js';
import { generateDocument, getNextDocumentID } from '#app/pdfgenerator/entry.js';
import { StorageType } from '#app/modules/document/document.enum.js';
import { TDetails, TRequest, TCustomer } from '#app/modules/document/document.type.js';
import { DocumentType } from '#app/modules/document/document.enum.js';
import { TimeSheetTable } from '#app/api/pdf/request/index.js';

export class DocumentGenerateService extends AbstractService<
    TRequest,
    {
        url: string;
        storageKey: string;
        storageType: StorageType;
        createdAt: string;
        documentName: string;
        file_name?: string;
    }
> {
    constructor(
        private readonly type: DocumentType,
        protected manager?: EntityManager,
    ) {
        super(manager);
    }

    protected async runInTransaction(request: TRequest): Promise<{
        url: string;
        storageKey: string;
        storageType: StorageType;
        createdAt: string;
        documentName: string;
        file_name?: string;
    }> {
        this.l.child({ fn: 'create', ctx: { request } }).info('receive');
        let document_name = request.document_name;
        const dont_attach_timestamp_to_name = request.dont_attach_timestamp_to_name;
        const details = request.details;
        const customer = request.customer;
        const table = request.table;
        if (!details.type) details.type = this.type;
        if (!request.document_type) request.document_type = this.type;

        document_name = details.type + '_' + document_name.replace(' ', '_');
        if (!document_name) document_name = `document.pdf_${new Date().toLocaleString('de-De')}`;

        const task = `generating ${details.type} : ${document_name}`;
        console.log(task);

        const documentFile = await this.generateDocument(
            document_name,
            customer,
            details,
            table,
            !dont_attach_timestamp_to_name,
        );

        this.l.child({ fn: 'create', ctx: documentFile }).info('file generated');

        const result = {
            url: `download/${documentFile!.name}`,
            storageKey: documentFile!.storageKey,
            storageType: documentFile!.storageType,
            createdAt: details.offerDate ?? new Date().toString(),
            documentName: document_name,
            file_name: documentFile!.name,
        };

        const entry = this.documentRepository.create({
            documentName: result.documentName,
            storageKey: result.storageKey,
            storageType: result.storageType,
            request: {
                ...request,
                url: result.url,
            },
            createdAt: result.createdAt,
            documentType: details.type,
            fileName: request.file_name || result.file_name,
        });

        const document = await this.documentRepository.save(entry);
        this.l.child({ fn: 'create', ctx: document }).info('document saved');
        this.l.info('success');
        return result;
    }

    private async generateDocument(
        document_name: string,
        customer: TCustomer,
        details: TDetails,
        table: TimeSheetTable,
        attachTimestampToName: boolean,
    ) {
        const introduction =
            details.introduction ||
            ((await this.messageTemplateRepository.getMessageTemplate(
                details.type,
                'introduction',
            )) as string);
        const closing =
            details.closing ||
            ((await this.messageTemplateRepository.getMessageTemplate(
                details.type,
                'closing',
            )) as string);
        const greetings =
            details.greetings ||
            ((await this.messageTemplateRepository.getMessageTemplate(
                'generic',
                'greetings',
            )) as string);
        details.document_id = details.document_id || getNextDocumentID();

        return generateDocument(
            document_name,
            customer,
            details,
            table,
            attachTimestampToName,
            introduction,
            closing,
            greetings,
        );
    }

    private get documentRepository(): typeof DocumentRepository {
        return this.manager!.withRepository(DocumentRepository);
    }

    private get messageTemplateRepository(): typeof MessageTemplateRepository {
        return this.manager!.withRepository(MessageTemplateRepository);
    }

    private get l() {
        return getLogger().child({
            cls: 'DocumentGenerateService',
        });
    }
}
