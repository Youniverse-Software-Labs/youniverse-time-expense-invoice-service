import { images } from '#app/images/index.js';
import { font } from './util.js';
import PDFDocument from 'pdfkit-table';

export function addHeaderFooter(doc: PDFDocument) {
    //Global Edits to All Pages (Header/Footer, etc)
    const pages = doc.bufferedPageRange();
    for (let i = 0; i < pages.count; i++) {
        doc.switchToPage(i);

        const oldTopMargin = doc.page.margins.top;
        doc.page.margins.top = 0; //Dumb: Have to remove top margin in order to write into it

        // document generation
        // Add an image, constrain it to a given size, and center it vertically and horizontally
        doc.y = 15;
        doc.image(images.logo_jpg, {
            fit: [175, 355] as [number, number] | undefined,
            align: 'right',
            valign: 'top' as 'center',
        });

        doc.page.margins.top = oldTopMargin; // ReProtect top margin

        //Footer: Add page number
        const oldBottomMargin = doc.page.margins.bottom;
        doc.page.margins.bottom = 0; //Dumb: Have to remove bottom margin in order to write into it
        doc.font(font)
            .fontSize(8)
            .text(
                `${i + 1} / ${pages.count}`,
                0,
                doc.page.height - oldBottomMargin, // Centered vertically in bottom margin
                { align: 'right' },
            );

        doc.moveUp(1);
        doc.font('Helvetica-Oblique')
            .text(
                `https://www.youniverse.com`,
                doc.page.margins.left,
                doc.page.height - oldBottomMargin, // Centered vertically in bottom margin
                { align: 'center' },
            );

        doc.moveUp(1);
        doc.font(font)
            .text(
                'Youniverse Software Labs GmbH',
                doc.page.margins.left,
                doc.page.height - oldBottomMargin, // Centered vertically in bottom margin
                { align: 'left' },
            );
           
        doc.page.margins.bottom = oldBottomMargin; // ReProtect bottom margin
    }
}
