import PDFDocument from 'pdfkit-table';

export const fontSize = 11;
export const font = 'Helvetica';
export const font_bold = 'Helvetica-Bold';
const font_italic = 'Helvetica-Oblique';
export const tableFontSize = fontSize - 3;

const fontStyleMap = new Map();
fontStyleMap.set('bold', font_bold);
fontStyleMap.set('italic', font_italic);
fontStyleMap.set('default', font);

export function getFontForStyle(style: string) {
    if (!style) return font;
    return fontStyleMap.get(style) || font;
}

export function drawTable(doc: PDFDocument, values: any) {
    const tableData = values.tableData;
    const lineAfterRowIDs = values.lineAfterRowIDs;

    doc.table(tableData, {
        prepareHeader: () => doc.font(font_bold).fontSize(tableFontSize),
        prepareRow: (row: any, indexColumn: any, indexRow: any, rectRow: any) => {
            if (lineAfterRowIDs && lineAfterRowIDs.includes(indexRow)) {
                doc.underline(rectRow.x, rectRow.y, rectRow.width, 1);
            }

            if (indexRow === tableData.rows.length - 1) {
                doc.font(font_bold).fontSize(tableFontSize);

                doc.underline(rectRow.x, rectRow.y + rectRow.height, rectRow.width, 2);
            } else {
                doc.font(font).fontSize(tableFontSize);
            }
            return doc;
        },
    });
}

export function asCurrency(amount: number | string) {
    if (!amount) return '';
    const castedAmount = Number(amount);
    return isFinite(castedAmount)
        ? amount.toLocaleString('de-DE', {
              style: 'currency',
              currency: 'EUR',
          })
        : amount.toString();
}

export function attachDateTimeToFileName(fileName: string) {
    const currentDate = new Date();
    const formattedDate = currentDate.toISOString().slice(0, 10);
    const formattedTime = currentDate.toTimeString().slice(0, 8).replace(/:/g, '-');
    const fileExtension = fileName.split('.').pop();
    const fileNameWithoutExtension = fileName.replace(`.${fileExtension}`, '');

    const newFileName = `${fileNameWithoutExtension}_${formattedDate}_${formattedTime}.${fileExtension}`;
    return newFileName;
}
