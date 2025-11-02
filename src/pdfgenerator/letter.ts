import { getFontForStyle } from './util.js';
import PDFDocument from 'pdfkit-table';

export function drawParagraphs(doc: PDFDocument, paragraphs: any[]) {
    paragraphs.forEach(paragraph => {
        doc.fillColor(paragraph.color || 'black');
        doc.font(getFontForStyle(paragraph.style));
        doc.text(paragraph.text || '');
        doc.moveDown(paragraph.moveDown || 0);
        if (paragraph.items) {
            drawBulletedList(paragraph.items, doc);
        }
        doc.moveDown(paragraph.moveDownPost || 0);
    });
    doc.fillColor('black');
    doc.font(getFontForStyle('default'));
}

export function drawBulletedList(items: Array<string | unknown>, doc: PDFDocument) {
    doc.font(getFontForStyle('default'))
        .list(items, doc.x + 15, doc.y, { bulletRadius: 2, bulletIndent: 10 })
        .moveDown(0.5);
    doc.x -= 15;
    doc.moveDown(1);
}
