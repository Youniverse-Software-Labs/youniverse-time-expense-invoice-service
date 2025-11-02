import PDFDocument from 'pdfkit-table';
import { drawTimeSheetTable } from './timesheet.js';
import { substitutePlaceHolders } from './template_engine.js';
import { addHeaderFooter } from './header_footer.js';
import { drawServicesTable } from './invoice_offers.js';
import { drawParagraphs } from './letter.js';
import { fontSize } from './util.js';
import { font } from './util.js';
import { attachDateTimeToFileName } from './util.js';
import { font_bold } from './util.js';
import { getAwsS3Client } from '../shared/aws-s3/aws-s3.client.js';
import { PassThrough } from 'node:stream';
import { images } from '#app/images/index.js';
import { TCustomer, TDetails, TTable } from '#app/modules/document/document.type.js';

export function getNextDocumentID() {
    const currentDate = new Date();
    const year = currentDate.getFullYear();
    const month = String(currentDate.getMonth() + 1).padStart(2, '0');
    const day = String(currentDate.getDate()).padStart(2, '0');
    const hours = String(currentDate.getHours()).padStart(2, '0');
    const minutes = String(currentDate.getMinutes()).padStart(2, '0');

    const formattedDate = `${year}-${month}-${day}-${hours}-${minutes}`;
    return formattedDate;
}

function formatDate(date: Date) {
    // Extract day, month, and year components
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0'); // Months are 0-indexed
    const year = date.getFullYear();

// Format as DD.MM.YYYY
    return `${day}.${month}.${year}`;
}

function addDocumentDetails(
    details: TDetails,
    doc: PDFDocument,
    is_offer: boolean,
    customer: TCustomer,
) {
    const documentDate = details.offerDate
        ? details.offerDate
        : new Date().toLocaleDateString('de-De', {
              day: '2-digit',
              month: '2-digit',
              year: 'numeric',
          });

    let company_contact_person = 'John Doe';

    if (details.company_contact_person) company_contact_person = details.company_contact_person;

    doc.moveUp(3);
    doc.text('Datum: ' + documentDate, { align: 'right' }).text(
        'Ansprechpartner: ' + company_contact_person,
        { align: 'right' },
    );

    const isOffer = details.type === 'offer';
    const isInvoice = details.type === 'invoice';
    const isTimeSheet = details.type === 'timesheet';

    if (details.document_id) {
        let description = 'Vorgangsnr.: ';
        if (isOffer) description = 'Angebotsnr.: ';
        else if (isInvoice) description = 'Rechnungsnr.: ';

        doc.text(description + details.document_id, { align: 'right' });
    }

    doc.text('Kundennr.: ' + customer.customerNumber, { align: 'right' });

    if (
        details.performance_period_start &&
        details.performance_period_end &&
        (isInvoice || isTimeSheet)
    ) {
        const startDate = new Date(details.performance_period_start);
        const endDate = new Date(details.performance_period_end);

        doc.text(
            'Leistungszeitraum: ' +
            formatDate(startDate) +
                '\nbis ' +
            formatDate(endDate),
            { align: 'right' },
        );
    }

    doc.moveDown(2);

    if (!details.taxRate) details.taxRate = 0.19;

    if (!details.taxLabel) details.taxLabel = 'Umsatzsteuer';

    if (!details.service_description) details.service_description = 'unsere Leistungen';
}

function addAddress(doc: PDFDocument, customer: TCustomer, details: TDetails) {
    const letterboxY = 30; // Y-coordinate of the letterbox area

    doc.moveDown(letterboxY / doc.currentLineHeight());
    doc.fontSize(8).text('Youniverse Software Labs GmbH');

    doc.moveDown(2);
    doc.fontSize(11);

    const address = customer.address;
    doc.text(customer.name);
    if (details.recipient) {
        doc.text(details.recipient);
    }
    doc.text(address.street);
    doc.text(address.zipCode + ' ' + address.city);
}

export async function generateDocument(
    document_name: string,
    customer: TCustomer,
    details: TDetails,
    table: any,
    attach_timestampe_to_name: boolean,
    introduction: string,
    closing: string,
    greetings: string,
) {
    const doc = new PDFDocument({ bufferPages: true, size: 'A4' });

    const is_offer = details.type === 'offer';
    const document_file = attach_timestampe_to_name
        ? attachDateTimeToFileName(document_name)
        : document_name;

    const passThroughStream = new PassThrough();

    const s3Client = getAwsS3Client();

    const uploadPromise = s3Client.upload(passThroughStream, 'application/pdf', 'utf-8');

    doc.pipe(passThroughStream);

    addAddress(doc, customer, details);
    addDocumentDetails(details, doc, is_offer, customer);

    if (details.title) {
        doc.moveDown(1)
            .fontSize(fontSize)
            .font(font_bold)
            .text(substitutePlaceHolders(details.title, details, customer));
    }

    doc.moveDown(1)
        .fontSize(fontSize)
        .font(font)
        .text(substitutePlaceHolders(introduction, details, customer));

    doc.moveDown(1);

    if (details.type === 'timesheet') {
        drawTimeSheetTable(table, details, doc);
    } else if (details.type === 'offer' || details.type === 'invoice') {
        drawServicesTable(table, details, doc);
    }
    doc.fontSize(fontSize);
    if (details.letter != null) {
        drawParagraphs(doc, details.letter.paragraphs);
    }

    doc.moveDown(1);

    let customClosingBlock = '';
    if (details.customClosingBlock) customClosingBlock = details.customClosingBlock;

    const lines = customClosingBlock.length > 0 ? 1 : 0;

    doc.fontSize(fontSize)
        .font(font)
        .text(substitutePlaceHolders(closing, details, customer), doc.x, doc.y)
        .moveDown(lines)
        .text(substitutePlaceHolders(customClosingBlock, details, customer), doc.x, doc.y)
        .moveDown(2)
        .text(greetings)

        .text('Youniverse Software Labs GmbH')
        .moveDown(1)
        .text(details.company_contact_person || '')
        .moveUp(1);

    let signature = images.signature_sample;
    let size = [75, 100];

    if (signature) {
        doc.moveDown(1);
        doc.image(signature, {
            fit: size,
        });
        doc.moveUp(7);
    }

    if (is_offer) {
        doc.moveDown(4);
        doc.text('Angebot angenommen', { align: 'right' }).text(customer.name, { align: 'right' });
    }
    addHeaderFooter(doc);

    // Finalize PDF file
    doc.end();

    const storage = await uploadPromise;

    return {
        name: document_file,
        storageKey: storage.storageKey,
        storageType: storage.storageType,
    };
}
