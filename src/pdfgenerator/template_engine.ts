import { TCustomer, TDetails } from '#app/modules/document/document.type.js';
import { asCurrency } from './util.js';

function getDateAfterDays(days: number) {
    var currentDate = new Date();
    currentDate.setDate(currentDate.getDate() + days);

    var year = currentDate.getFullYear();
    var month = currentDate.getMonth() + 1; // Months are zero-based, so we add 1
    var day = currentDate.getDate();

    var formattedDate =
        (day < 10 ? '0' : '') + day + '-' + (month < 10 ? '0' : '') + month + '-' + year;
    return formattedDate;
}

export function substitutePlaceHolders(
    text: string | null | undefined,
    details: TDetails,
    customer: TCustomer,
) {
    if (text === null || text === undefined || text.length === 0) return '';
    return text
        .replace('{_due_days}', (details.due_days || 31).toString())
        .replace('{_startDate}', details.startDate || getDateAfterDays(14))
        .replace('{_hourlyRate}', asCurrency(details.hourlyRate!))
        .replace('{_total}', asCurrency(details.totalCash!))
        .replace('{_taxes}', asCurrency(details.taxes!))
        .replace('{_hours}', details.totalHoursBilled + ' h')
        .replace('{_offer_id}', details.offer_id!)
        .replace('{_services}', details.service_description!)
        .replace('{_customer_contact_person}', customer.contactPerson);
}
