import { TDetails, TTable, TTableRow } from '#app/modules/document/document.type.js';
import { drawTable, asCurrency } from './util.js';
import PDFDocument from 'pdfkit-table';

function computeServicePrices(tableData: TTable, offerDetails: any) {
    let total = 0;
    let hours = 0;
    const lineAfterRowIDs = [];
    tableData.rows?.forEach((row: any, rowIndex: number) => {
        row.forEach((cell: any, cellIndex: number) => {
            if (cellIndex === 4) {
                const hourlyPrice = typeof row[2] === 'number';
                const amount = hourlyPrice ? row[2] : 1;
                row[cellIndex] = amount * row[3];
                total += row[cellIndex];
                if (hourlyPrice) hours += row[2];
            }
        });
    });

    lineAfterRowIDs.push(tableData.rows?.length);

    if (!offerDetails.suppressSumRow) {
        tableData.rows?.push([' ', 'Zwischensumme', hours > 0 ? hours : '', '', asCurrency(total)]);
    }

    let taxes = 0;
    if (!offerDetails.suppressTaxesRow) {
        const taxLabel = 'zzgl. ' + offerDetails.taxRate * 100 + '% Umsatzsteuer';
        taxes = total * offerDetails.taxRate;
        tableData.rows?.push([' ', taxLabel, ' ', ' ', asCurrency(taxes)]);
    }

    if (!offerDetails.suppressTotalRow && tableData.rows) {
        tableData.rows.push([' ', 'Gesamt', ' ', ' ', asCurrency(total + taxes)]);
        lineAfterRowIDs.push(tableData.rows.length - 1);
    }

    total += taxes;

    return { tableData, total, hours, lineAfterRowIDs, taxes };
}

function generateServiceTable(table: TTable, offerDetails: TDetails) {
    const table_result = {
        headers: [] as any[],
        datas: [] as any[],
        rows: [] as TTableRow[],
    };

    table_result.headers = [
        {
            label: '#',
            property: 'id',
            width: 25,
            renderer: (
                value: any,
                indexColumn: any,
                indexRow: any,
                row: any,
                rectRow: any,
                rectCell: any,
            ) => {
                return indexRow + 1;
            },
        },
        { label: 'Bezeichnung', property: 'description', width: 190, renderer: null },
        {
            label: 'Leistung',
            property: 'amount',
            align: 'right',
            width: 80,
            renderer: (
                value: any,
                indexColumn: any,
                indexRow: any,
                row: any,
                rectRow: any,
                rectCell: any,
            ) => {
                return typeof value === 'number' ? value + ' h' : value;
            },
        },
        {
            label: 'Einzel',
            property: 'single',
            align: 'right',
            width: 80,
            renderer: (
                value: any,
                indexColumn: any,
                indexRow: any,
                row: any,
                rectRow: any,
                rectCell: any,
            ) => {
                return asCurrency(value);
            },
        },
        {
            label: 'Gesamt',
            property: 'total',
            align: 'right',
            width: 80,
            renderer: (
                value: any,
                indexColumn: any,
                indexRow: any,
                row: any,
                rectRow: any,
                rectCell: any,
            ) => {
                return asCurrency(value);
            },
        },
    ] as any;

    table.rows?.forEach((rowData: TTableRow, rowIndex: any) => {
        const row = [];

        row.push(rowIndex);
        row.push(rowData[0]);
        row.push(rowData[1]);
        // single item price is passed
        if (rowData.length === 3) row.push(rowData[2]);
        else row.push(offerDetails.hourlyRate);

        row.push('');
        table_result.rows.push(row);
    });

    return table_result;
}

export function drawServicesTable(table: TTable, details: TDetails, doc: PDFDocument) {
    const values = computeServicePrices(generateServiceTable(table, details), details);

    console.log('generated document with: ' + JSON.stringify(values));
    details.totalHoursBilled = values.hours;
    details.totalCash = values.total;
    details.taxes = values.taxes;

    drawTable(doc, values);
}
