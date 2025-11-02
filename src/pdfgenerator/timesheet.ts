import { drawTable } from './util.js';
import PDFDocument from 'pdfkit-table';

function calcHours(rows: any[]) {
    let total = 0;
    rows.forEach(row => {
        total += Number(row.rows[1]);
    });

    return total;
}

function extractTotalRows(detail_sheets: any[]) {
    const result = [];
    let total = 0;
    detail_sheets.forEach(detailsSheet => {
        const hours = calcHours(detailsSheet.rows);
        detailsSheet.subtitle = detailsSheet.employee_name + ' (' + hours + ' h)';
        result.push([detailsSheet.employee_name, hours + ' h']);
        total += hours;
    });

    result.push(['Gesamt: ', total + ' h']);
    return { result, total };
}

function addNewPage(doc: PDFDocument) {
    doc.addPage();
    doc.moveDown(2);
}

// Function to transform the JSON data to a 4-column structure
function transform2To4Columns(originalData: any) {
    const transformedData = [];

    for (let i = 0; i < originalData.length; i += 2) {
        let row1 = originalData[i];
        let row2 = originalData[i + 1] || []; // In case there's an odd number of rows, use an empty object for the last row
        const newRow = [];

        if (row1 && row1.rows) {
            row1 = row1.rows;
            for (let j = 0; j < row1.length; j++) {
                newRow.push(row1[j]);
            }
        }

        if (row2 && row2.rows) {
            row2 = row2.rows;
            for (let j = 0; j < row1.length; j++) {
                newRow.push(row2[j]);
            }
        }

        transformedData.push(newRow);
    }

    return transformedData;
}

export function drawTimeSheetTable(table: any, details: any, doc: any) {
    const PAGE_HEIGHT = doc.page.height - doc.page.margins.top - doc.page.margins.bottom;

    const result = extractTotalRows(table.details_sheets);
    const rows = result.result;
    const summaryTable = {
        headers: ['Mitarbeiter', 'Stunden'],
        rows: rows,
        title: 'Arbeitszeitnachweise (' + result.total + 'h)',
    };

    if (doc.y + calculateTableHeight(summaryTable) > PAGE_HEIGHT) {
        addNewPage(doc);
    } else {
        doc.moveDown(2);
    }

    const values = { tableData: summaryTable, lineAfterRowIDs: [rows.length - 1] };
    drawTable(doc, values);

    table.details_sheets.forEach((detailsSheet: any) => {
        detailsSheet.subtitle =
            detailsSheet.employee_name + ' (' + (calcHours(detailsSheet.rows) + ' h)');
        if (detailsSheet.headers.length <= 2) {
            detailsSheet.headers = detailsSheet.headers.concat(detailsSheet.headers);
            detailsSheet.rows = transform2To4Columns(detailsSheet.rows);
        }
        if (doc.y + calculateTableHeight(summaryTable) > PAGE_HEIGHT) {
            addNewPage(doc);
        } else {
            doc.moveDown(2);
        }
        doc.table(detailsSheet);
    });
}

function calculateTableHeight(table: any) {
    const ROW_HEIGHT = 20;
    const HEADER_HEIGHT = 40;
    const TOTAL_ROWS = table.rows.length;
    return HEADER_HEIGHT + TOTAL_ROWS * ROW_HEIGHT;
}
