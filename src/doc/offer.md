# Generate Offer Route

Generates the pdf as output to the folder ./generated_docs.

## Input Data

The following input data can be used to generate a pdf for an offer.

```json
{
    "document_name": "test.pdf", // the timestamp is attached to the document name
    "address": {
        // customer adress as inserted into output
        "name": "Data Service Paretz",
        "street": "Musterstraße 3",
        "zipCode": "12153",
        "city": "Berlin"
    },
    "offer_details": {
        // details of the offer
        "offerDate": "31.1.2023", // optional - if omitted current date is inserted
        "name": "Kostenvoranschlag für Test iOS Sample App", // title
        "hourlyRate": 105.0, // hourlyrate is used for multiplication of hours
        "taxRate": 0.19, // tax rate
        "taxLabel": "Umsatzsteuer", // tax name
        "offersValidDays": 31, // days the offer is valid
        "startDate": "12.06.2023", // when will the work start
        "customer_contact_person": "John Doe", // contact person on customer side
        "suppressSumRow": false, //optional, can be used to suppress the sum row
        "suppressTaxesRow": false, //optional, can be used to suppress the taxes row
        "suppressTotalRow": false //optional, can be used to suppress the total row
    },
    "table": {
        "type": "offer", // type needs to be hours, this create a layout with typical hours and amount table
        "rows": [
            [
                "Test Row 1", // description of the row
                2 // hours spent
            ],
            ["Test Row2", 2],
            ["Testing", 4]
        ]
    }
}
```
